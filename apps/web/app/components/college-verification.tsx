'use client';

import { useEffect, useState } from 'react';

const api = process.env.NEXT_PUBLIC_API_BASE_URL ?? '/api/v1';

export type College = {
  id: string;
  officialName: string;
  shortName: string | null;
  type: string;
  city: string;
  state: string;
};

export type VerificationState = {
  status: 'UNVERIFIED' | 'PENDING' | 'VERIFIED' | 'REJECTED' | 'EXPIRED' | 'REVERIFY_REQUIRED';
  expiresAt: string | null;
  verifiedAt: string | null;
  college: {
    id: string;
    officialName: string;
    shortName: string | null;
    city: string;
    state: string;
  } | null;
} | null;

interface CollegeVerificationProps {
  initialVerified?: boolean;
  initialCollegeName?: string | null;
  onVerificationComplete?: () => void;
}

function extractErrorMessage(body: unknown, fallback: string): string {
  if (typeof body === 'object' && body && 'message' in body) {
    const msg = (body as { message?: unknown }).message;
    return Array.isArray(msg) ? msg[0] : typeof msg === 'string' ? msg : fallback;
  }
  return fallback;
}

export function CollegeVerification({
  initialVerified = false,
  initialCollegeName = null,
  onVerificationComplete,
}: CollegeVerificationProps) {
  const [colleges, setColleges] = useState<College[]>([]);
  const [collegesLoading, setCollegesLoading] = useState(true);
  const [collegesError, setCollegesError] = useState('');

  const [verification, setVerification] = useState<VerificationState>(null);
  const [stage, setStage] = useState<'SELECT' | 'EMAIL' | 'CODE' | 'VERIFIED'>(
    initialVerified ? 'VERIFIED' : 'SELECT',
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCollegeId, setSelectedCollegeId] = useState<string>('');
  const [selectedCollege, setSelectedCollege] = useState<College | null>(null);

  const [institutionalEmail, setInstitutionalEmail] = useState('');
  const [code, setCode] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');

  useEffect(() => {
    void loadInitialState();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchColleges(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  async function fetchColleges(query: string) {
    setCollegesLoading(true);
    setCollegesError('');
    try {
      const qs = query ? `?search=${encodeURIComponent(query)}` : '';
      const collegesRes = await fetch(`${api}/colleges${qs}`, { credentials: 'include' });
      if (collegesRes.ok) {
        const colData = await collegesRes.json();
        setColleges(colData.data ?? []);
      } else {
        setCollegesError('Unable to load colleges list. Please try again.');
      }
    } catch {
      setCollegesError('Network error while loading college data.');
    } finally {
      setCollegesLoading(false);
    }
  }

  async function loadInitialState() {
    try {
      const verificationRes = await fetch(`${api}/verification/me`, { credentials: 'include' });
      if (verificationRes.ok) {
        const verData = await verificationRes.json();
        const ver: VerificationState = verData.data;
        setVerification(ver);

        if (ver?.status === 'VERIFIED') {
          setStage('VERIFIED');
        } else if (ver?.college) {
          setSelectedCollegeId(ver.college.id);
          setSelectedCollege({
            id: ver.college.id,
            officialName: ver.college.officialName,
            shortName: ver.college.shortName,
            type: 'COLLEGE',
            city: ver.college.city,
            state: ver.college.state,
          });
          if (ver.status === 'PENDING') {
            setStage('CODE');
          } else {
            setStage('EMAIL');
          }
        }
      }
    } catch {
      // Ignored for verification state
    }
  }

  async function handleSelectCollege(college: College) {
    setError('');
    setInfoMessage('');
    setSubmitting(true);
    try {
      const response = await fetch(`${api}/verification/college`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ collegeId: college.id }),
      });

      if (!response.ok) {
        const body: unknown = await response.json().catch(() => null);
        throw new Error(extractErrorMessage(body, 'Unable to select college.'));
      }

      const result = await response.json();
      setSelectedCollegeId(college.id);
      setSelectedCollege(college);
      setVerification(result.data);
      setStage('EMAIL');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to select college.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSendEmailCode(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setInfoMessage('');

    const trimmedEmail = institutionalEmail.trim();
    if (!trimmedEmail) {
      setError('Please enter your institutional email address.');
      return;
    }
    if (!trimmedEmail.includes('@') || !trimmedEmail.includes('.')) {
      setError('Please enter a valid email address format.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`${api}/verification/email/start`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ institutionalEmail: trimmedEmail }),
      });

      if (!response.ok) {
        const body: unknown = await response.json().catch(() => null);
        if (response.status === 503 || response.status === 500) {
          throw new Error(
            'Email delivery service is currently not configured for this environment.',
          );
        }
        throw new Error(extractErrorMessage(body, 'Unable to send verification code.'));
      }

      setInfoMessage(`A 6-digit verification code was sent to ${trimmedEmail}.`);
      setCode('');
      setStage('CODE');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send verification code.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleConfirmCode(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setInfoMessage('');

    const trimmedCode = code.trim();
    if (trimmedCode.length !== 6 || !/^\d{6}$/.test(trimmedCode)) {
      setError('Please enter a valid 6-digit verification code.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`${api}/verification/email/confirm`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: trimmedCode }),
      });

      if (!response.ok) {
        const body: unknown = await response.json().catch(() => null);
        throw new Error(extractErrorMessage(body, 'Invalid or expired verification code.'));
      }

      setStage('VERIFIED');
      setInfoMessage('Your college affiliation has been verified!');
      if (onVerificationComplete) {
        onVerificationComplete();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResendCode() {
    if (!institutionalEmail) {
      setStage('EMAIL');
      return;
    }
    setError('');
    setInfoMessage('');
    setSubmitting(true);
    try {
      const response = await fetch(`${api}/verification/email/start`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ institutionalEmail: institutionalEmail.trim() }),
      });

      if (!response.ok) {
        const body: unknown = await response.json().catch(() => null);
        throw new Error(extractErrorMessage(body, 'Unable to resend code.'));
      }

      setCode('');
      setInfoMessage(
        `A new code was sent to ${institutionalEmail.trim()}. Any previous codes are now invalidated.`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to resend verification code.');
    } finally {
      setSubmitting(false);
    }
  }

  function handleResetSelection() {
    setStage('SELECT');
    setError('');
    setInfoMessage('');
    setCode('');
  }

  const filteredColleges = colleges; // Already filtered server-side

  const verifiedCollegeName =
    verification?.college?.officialName ?? selectedCollege?.officialName ?? initialCollegeName;

  if (stage === 'VERIFIED' || initialVerified) {
    return (
      <div className="verification-box verified-box">
        <div className="verified-badge-large">
          <span className="badge-icon">✓</span>
          <div>
            <h3>College Verified</h3>
            <p className="verified-name">
              {verifiedCollegeName || 'Affiliated Indian Institution'}
            </p>
            <small className="verified-note">
              Verified campus member · You will be discoverable to peers from this campus.
            </small>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="verification-box">
      <div className="verification-header">
        <h3>Campus Affiliation</h3>
        <p>
          Verify your college with your student institutional email to connect with campus peers.
        </p>
      </div>

      {stage === 'SELECT' && (
        <div className="verification-step">
          <label htmlFor="college-search" className="section-label">
            Select your college or institute *
          </label>
          <input
            id="college-search"
            type="text"
            className="verification-search"
            placeholder="Search by college name, short name, city, district, or state..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />

          {collegesLoading ? (
            <p className="status-message">Loading college directory...</p>
          ) : collegesError ? (
            <div className="alert-error">
              <p>{collegesError}</p>
              <button type="button" className="btn-link" onClick={() => void loadInitialState()}>
                Retry
              </button>
            </div>
          ) : colleges.length === 0 ? (
            <div className="empty-directory">
              <p>No colleges are currently active in the directory.</p>
              <small>You can continue onboarding and verify your college affiliation later.</small>
            </div>
          ) : (
            <div className="college-list" role="listbox" aria-label="Available Colleges">
              {filteredColleges.length === 0 ? (
                <p className="empty-results">No colleges match &ldquo;{searchQuery}&rdquo;</p>
              ) : (
                filteredColleges.slice(0, 10).map((college) => (
                  <button
                    type="button"
                    key={college.id}
                    className={`college-option ${selectedCollegeId === college.id ? 'active' : ''}`}
                    onClick={() => void handleSelectCollege(college)}
                    disabled={submitting}
                  >
                    <div className="college-info">
                      <span className="college-title">{college.officialName}</span>
                      {college.shortName && (
                        <span className="college-short">({college.shortName})</span>
                      )}
                    </div>
                    <span className="college-location">
                      {college.city}, {college.state}
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      )}

      {stage === 'EMAIL' && selectedCollege && (
        <form onSubmit={(e) => void handleSendEmailCode(e)} className="verification-step">
          <div className="selected-college-pill">
            <div>
              <span className="pill-label">Selected Institution</span>
              <strong>{selectedCollege.officialName}</strong>
              <small>
                {selectedCollege.city}, {selectedCollege.state}
              </small>
            </div>
            <button
              type="button"
              className="btn-change"
              onClick={handleResetSelection}
              disabled={submitting}
            >
              Change
            </button>
          </div>

          <label htmlFor="inst-email" className="section-label">
            Verify your college email *
          </label>
          <p className="field-hint">
            Use your institutional email to verify that you belong to this college. We never share
            this address.
          </p>
          <div className="input-group">
            <input
              id="inst-email"
              type="email"
              placeholder="e.g. yourname@institute.ac.in"
              value={institutionalEmail}
              onChange={(e) => setInstitutionalEmail(e.target.value)}
              disabled={submitting}
              required
            />
            <button type="submit" className="btn-primary-action" disabled={submitting}>
              {submitting ? 'Sending code...' : 'Send verification code'}
            </button>
          </div>
        </form>
      )}

      {stage === 'CODE' && (
        <form onSubmit={(e) => void handleConfirmCode(e)} className="verification-step">
          <div className="selected-college-pill">
            <div>
              <span className="pill-label">Selected Institution</span>
              <strong>{selectedCollege?.officialName || 'Selected College'}</strong>
            </div>
            <button
              type="button"
              className="btn-change"
              onClick={handleResetSelection}
              disabled={submitting}
            >
              Change college
            </button>
          </div>

          <label htmlFor="verification-code" className="section-label">
            Enter 6-digit verification code *
          </label>
          <p className="field-hint">
            Enter the 6-digit code sent to your institutional email. It expires in 10 minutes.
          </p>
          <div className="code-input-row">
            <input
              id="verification-code"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={6}
              className="otp-input"
              placeholder="123456"
              value={code}
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, '');
                setCode(val);
              }}
              disabled={submitting}
              autoFocus
              required
            />
            <button
              type="submit"
              className="btn-primary-action"
              disabled={submitting || code.length !== 6}
            >
              {submitting ? 'Verifying...' : 'Verify code'}
            </button>
          </div>

          <div className="resend-row">
            <button
              type="button"
              className="btn-link"
              onClick={() => void handleResendCode()}
              disabled={submitting}
            >
              Resend code
            </button>
            <span className="resend-warning">
              Requesting a new code will invalidate the previous one.
            </span>
          </div>
        </form>
      )}

      {error && (
        <div className="alert-error" role="alert">
          <p>{error}</p>
        </div>
      )}

      {infoMessage && (
        <div className="alert-info" role="status">
          <p>{infoMessage}</p>
        </div>
      )}
    </div>
  );
}
