'use client';

import Link from 'next/link';
import { FormEvent, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';

const api = process.env.NEXT_PUBLIC_API_BASE_URL ?? '/api/v1';

function errorMessage(body: unknown, fallback: string) {
  if (typeof body === 'object' && body && 'message' in body) {
    const message = (body as { message?: unknown }).message;
    return Array.isArray(message) ? message[0] : typeof message === 'string' ? message : fallback;
  }
  return fallback;
}

type Step = 'request' | 'reset' | 'done';

export function ForgotPasswordForm() {
  const searchParams = useSearchParams();
  const initialEmail = searchParams.get('email') ?? '';

  const [step, setStep] = useState<Step>('request');
  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  async function requestOtp(event?: FormEvent<HTMLFormElement>) {
    if (event) event.preventDefault();
    setError('');
    setMessage('');

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) {
      setError('Please enter your registered email address.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`${api}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: normalizedEmail }),
      });
      const body: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(errorMessage(body, 'Unable to send a reset code. Please try again.'));
      }
      const dataMessage =
        typeof body === 'object' &&
        body &&
        'data' in body &&
        typeof (body as { data?: { message?: unknown } }).data?.message === 'string'
          ? (body as { data: { message: string } }).data.message
          : 'If an account exists with this email, a reset code has been sent.';
      setEmail(normalizedEmail);
      setMessage(dataMessage);
      setStep('reset');
      setResendCooldown(30);
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : 'Something went wrong. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function submitReset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setMessage('');

    const cleanedCode = code.trim();
    if (!/^\d{6}$/.test(cleanedCode)) {
      setError('Enter the 6-digit code sent to your email.');
      return;
    }
    if (newPassword.length < 12) {
      setError('Use a password with at least 12 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`${api}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          code: cleanedCode,
          newPassword,
        }),
      });
      const body: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(errorMessage(body, 'Unable to reset your password. Please try again.'));
      }
      setMessage('Password reset successfully. You can now log in with your new password.');
      setStep('done');
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : 'Something went wrong. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <Link className="brand" href="/">
        unfold<span>•</span>
      </Link>
      <section className="auth-card" aria-labelledby="reset-title">
        <p className="eyebrow">Account recovery</p>
        <h1 id="reset-title">Reset your password.</h1>
        <p>
          {step === 'request' &&
            'Enter your registered email address and we will send you a 6-digit OTP code.'}
          {step === 'reset' &&
            `Enter the 6-digit code sent to ${email} and choose a new password.`}
          {step === 'done' && 'Your password has been updated.'}
        </p>

        {step === 'request' && (
          <form onSubmit={requestOtp} noValidate>
            <label>
              Registered email address *
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </label>
            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
            <button type="submit" disabled={submitting}>
              {submitting ? 'Sending code…' : 'Send reset OTP'}
            </button>
          </form>
        )}

        {step === 'reset' && (
          <form onSubmit={submitReset} noValidate>
            {message && (
              <p className="form-success" role="status">
                {message}
              </p>
            )}
            <label>
              6-digit OTP code *
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                placeholder="123456"
                value={code}
                onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
                required
              />
            </label>
            <label>
              New password * (min 12 characters)
              <div className="password-input-group">
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  minLength={12}
                  maxLength={128}
                  required
                />
                <button
                  type="button"
                  className="toggle-password"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </label>
            <label>
              Confirm new password *
              <input
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                minLength={12}
                maxLength={128}
                required
              />
            </label>
            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
            <button type="submit" disabled={submitting}>
              {submitting ? 'Resetting password…' : 'Reset password'}
            </button>
            <div className="auth-inline-actions">
              <button
                type="button"
                className="text-link-button"
                disabled={submitting || resendCooldown > 0}
                onClick={() => void requestOtp()}
              >
                {resendCooldown > 0 ? `Resend code in ${resendCooldown}s` : 'Resend OTP'}
              </button>
              <button
                type="button"
                className="text-link-button"
                disabled={submitting}
                onClick={() => {
                  setStep('request');
                  setCode('');
                  setMessage('');
                  setError('');
                }}
              >
                Change email
              </button>
            </div>
          </form>
        )}

        {step === 'done' && (
          <div className="reset-done-box">
            <p className="form-success" role="status">
              {message}
            </p>
            <Link className="auth-primary-link" href="/login">
              Back to log in
            </Link>
          </div>
        )}

        {step !== 'done' && (
          <p className="auth-switch">
            Remembered your password? <Link href="/login">Log in</Link>
          </p>
        )}
      </section>
    </main>
  );
}

