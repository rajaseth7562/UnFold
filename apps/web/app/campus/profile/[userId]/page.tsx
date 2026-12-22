'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { CampuslyAvatar } from '../../../components/campusly-avatar';
import { PhotoPreview } from '../../../components/photo-preview';

const api = process.env.NEXT_PUBLIC_API_BASE_URL ?? '/api/v1';

export default function PublicProfilePage() {
  const params = useParams();
  const router = useRouter();
  const userId = params.userId as string;

  const [profile, setProfile] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const fetchProfile = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`${api}/profiles/${userId}`, { credentials: 'include' });

        if (res.status === 404) {
          throw new Error('Profile not found or not discoverable.');
        }

        if (!res.ok) {
          throw new Error('Failed to load profile.');
        }

        const data = await res.json();
        if (active) {
          setProfile(data.data);
          setConnectionStatus(data.data.connectionStatus);
        }
      } catch (err: unknown) {
        if (active) setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchProfile();
    return () => {
      active = false;
    };
  }, [userId]);

  const [connectionStatus, setConnectionStatus] = useState<
    'NONE' | 'PENDING_SENT' | 'PENDING_RECEIVED' | 'CONNECTED' | null
  >(null);
  const [actionLoading, setActionLoading] = useState(false);

  if (loading)
    return (
      <div className="home-dashboard">
        <p>Loading profile...</p>
      </div>
    );

  if (error || !profile) {
    return (
      <div
        className="home-dashboard"
        style={{ textAlign: 'center', padding: '64px 0', color: 'var(--muted)' }}
      >
        <h2 style={{ marginBottom: '16px' }}>Profile not found</h2>
        <p>This user may not exist or has chosen not to be discoverable.</p>
        <button onClick={() => router.back()} className="btn-small" style={{ marginTop: '24px' }}>
          Go Back
        </button>
      </div>
    );
  }

  const initial = (profile.displayName as string)?.slice(0, 1).toUpperCase() ?? 'U';

  return (
    <div className="home-dashboard">
      <div className="section-header">
        <button
          type="button"
          onClick={() => router.back()}
          className="btn-small"
          style={{ background: 'none', border: 'none', color: 'var(--brand)', padding: 0 }}
        >
          ← Back
        </button>
      </div>

      <section className="ui-card">
        <div className="profile-heading">
          {profile.avatarConfig ? (
            <CampuslyAvatar config={profile.avatarConfig as Record<string, unknown>} size={74} />
          ) : (profile.profilePhotoId as string) &&
            !(profile.profilePhotoId as string).startsWith('AVATAR_') ? (
            <PhotoPreview
              src={profile.profilePhotoId as string}
              alt="Profile"
              className="profile-avatar-img large"
            />
          ) : (
            <span className="profile-avatar large">{initial}</span>
          )}
          <div>
            <h1 style={{ margin: 0, fontSize: '28px' }}>
              {(profile.displayName as string) || 'User'}
            </h1>
            <p className="college-status-line">
              {profile.isCampusVerified ? (
                <span className="verified-tag">
                  ✓ {(profile.collegeName as string) || 'Verified campus member'}
                </span>
              ) : (
                <span className="unverified-tag">Unverified college</span>
              )}
            </p>
          </div>
        </div>

        {Boolean(profile.bio) && (
          <p className="profile-bio" style={{ marginTop: '20px' }}>
            {profile.bio as string}
          </p>
        )}

        <div style={{ marginTop: '24px', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
          {connectionStatus === 'NONE' && (
            <button
              className="btn-small btn-primary"
              disabled={actionLoading}
              onClick={async () => {
                setActionLoading(true);
                try {
                  const res = await fetch(`${api}/connections/request`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ userId }),
                    credentials: 'include',
                  });
                  if (res.ok) setConnectionStatus('PENDING_SENT');
                } finally {
                  setActionLoading(false);
                }
              }}
            >
              Connect
            </button>
          )}
          {connectionStatus === 'PENDING_SENT' && (
            <button
              className="btn-small"
              disabled={actionLoading}
              onClick={async () => {
                setActionLoading(true);
                try {
                  const res = await fetch(`${api}/connections/request/${userId}`, {
                    method: 'DELETE',
                    credentials: 'include',
                  });
                  if (res.ok) setConnectionStatus('NONE');
                } finally {
                  setActionLoading(false);
                }
              }}
            >
              Cancel Request
            </button>
          )}
          {connectionStatus === 'PENDING_RECEIVED' && (
            <button
              className="btn-small btn-primary"
              onClick={() => router.push('/campus/connections')}
            >
              Respond to Request
            </button>
          )}
          {connectionStatus === 'CONNECTED' && (
            <>
              <button
                className="btn-small btn-primary"
                onClick={() => router.push(`/campus/messages/${userId}`)}
              >
                Message
              </button>
              <button
                className="btn-small"
                disabled={actionLoading}
                onClick={async () => {
                  setActionLoading(true);
                  try {
                    const res = await fetch(`${api}/connections/${userId}`, {
                      method: 'DELETE',
                      credentials: 'include',
                    });
                    if (res.ok) setConnectionStatus('NONE');
                  } finally {
                    setActionLoading(false);
                  }
                }}
              >
                Remove Connection
              </button>
            </>
          )}
        </div>

        <dl className="profile-details" style={{ marginTop: '32px' }}>
          <div>
            <dt>Academic information</dt>
            <dd>
              {(profile.courseProgram as string) || 'Not added'}
              {profile.academicYear ? ` · Year ${profile.academicYear}` : ''}
            </dd>
          </div>
          <div>
            <dt>Interests</dt>
            <dd>
              {Array.isArray(profile.interests) && profile.interests.length > 0
                ? profile.interests.join(', ')
                : 'Not added'}
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
