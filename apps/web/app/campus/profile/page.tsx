'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CampuslyAvatar, AvatarConfig } from '../../components/campusly-avatar';
import { PhotoPreview } from '../../components/photo-preview';

const api = process.env.NEXT_PUBLIC_API_BASE_URL ?? '/api/v1';

const FIELD_LABELS: Record<string, string> = {
  displayName: 'Display name',
  profilePhoto: 'Profile avatar',
  verifiedCollege: 'College verification',
  courseProgram: 'Course / program',
  academicYear: 'Academic year',
  interests: 'Interests',
  connectionIntents: 'Connection purpose',
  discoveryPreference: 'Discovery preference',
};

type Profile = {
  displayName: string | null;
  profilePhotoId: string | null;
  avatarConfig: AvatarConfig | null;
  bio: string | null;
  courseProgram: string | null;
  academicYear: number | null;
  interests: string[];
  connectionIntents: string[];
  college: { name: string | null; isVerified: boolean };
  discoveryPreference: string;
  completion: { percentage: number; missing: string[] };
};

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void (async () => {
      try {
        const session = await fetch(`${api}/auth/me`, { credentials: 'include' });
        if (session.status === 401) {
          router.replace('/login');
          return;
        }
        if (!session.ok) throw new Error('Unable to verify your session.');

        const response = await fetch(`${api}/profile`, { credentials: 'include' });
        if (response.status === 401) {
          router.replace('/login');
          return;
        }
        if (!response.ok) throw new Error('Unable to load your profile.');
        setProfile((await response.json()).data);
      } finally {
        setLoading(false);
      }
    })();
  }, [router]);

  async function logout() {
    await fetch(`${api}/auth/logout`, { method: 'POST', credentials: 'include' });
    router.replace('/');
    router.refresh();
  }

  if (loading) return <p>Loading your profile…</p>;
  if (!profile) return <p>Redirecting to login…</p>;

  const initial = profile.displayName?.slice(0, 1).toUpperCase() ?? 'U';

  return (
    <div className="home-dashboard">
      <div className="section-header">
        <h2>Your Profile</h2>
        <button type="button" onClick={() => void logout()} className="btn-small">
          Log out
        </button>
      </div>

      <section className="ui-card">
        <div className="profile-heading">
          {profile.avatarConfig ? (
            <CampuslyAvatar config={profile.avatarConfig} size={74} />
          ) : profile.profilePhotoId && !profile.profilePhotoId.startsWith('AVATAR_') ? (
            <PhotoPreview
              src={profile.profilePhotoId}
              alt="Profile"
              className="profile-avatar-img large"
            />
          ) : (
            <span className="profile-avatar large">{initial}</span>
          )}
          <div>
            <h1 style={{ margin: 0, fontSize: '28px' }}>{profile.displayName || 'Your profile'}</h1>
            <p className="college-status-line">
              {profile.college.isVerified ? (
                <span className="verified-tag">
                  ✓ {profile.college.name} · Verified campus member
                </span>
              ) : (
                <span className="unverified-tag">
                  Unverified college ·{' '}
                  <Link href="/onboarding" className="verify-link">
                    Verify now
                  </Link>
                </span>
              )}
            </p>
          </div>
        </div>
        {profile.bio && (
          <p className="profile-bio" style={{ marginTop: '20px' }}>
            {profile.bio}
          </p>
        )}

        <dl className="profile-details" style={{ marginTop: '24px' }}>
          <div>
            <dt>Academic information</dt>
            <dd>
              {profile.courseProgram || 'Not added'}
              {profile.academicYear ? ` · Year ${profile.academicYear}` : ''}
            </dd>
          </div>
          <div>
            <dt>Interests</dt>
            <dd>{profile.interests.join(', ') || 'Not added'}</dd>
          </div>
          <div>
            <dt>Connection preferences</dt>
            <dd>{profile.connectionIntents.join(', ') || 'Not added'}</dd>
          </div>
          <div>
            <dt>Discovery preference</dt>
            <dd>{profile.discoveryPreference}</dd>
          </div>
          <div>
            <dt>Profile completion</dt>
            <dd>
              <strong>{profile.completion.percentage}% complete</strong>
              {profile.completion.missing.length ? (
                <span className="missing-fields-text">
                  {' '}
                  · Still needed:{' '}
                  {profile.completion.missing.map((f) => FIELD_LABELS[f] || f).join(', ')}
                </span>
              ) : null}
            </dd>
          </div>
        </dl>

        <div style={{ marginTop: '24px' }}>
          <Link className="edit-profile" href="/onboarding">
            Edit profile settings
          </Link>
        </div>
      </section>
    </div>
  );
}
