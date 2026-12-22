'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CollegeVerification } from '../components/college-verification';
import { CampuslyAvatar, AvatarConfig } from '../components/campusly-avatar';
import { AvatarCreator } from '../components/avatar-creator';
import { PhotoPreview } from '../components/photo-preview';
import { ProfileCropper } from '../components/profile-cropper';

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
const interests = [
  'Technology',
  'Music',
  'Movies & Anime',
  'Gaming',
  'Sports',
  'Fitness',
  'Photography',
  'Travel',
  'Books',
  'Art & Design',
  'Food',
  'Entrepreneurship',
  'Dance',
  'Fashion',
  'Volunteering',
];
const intents = [
  { value: 'FRIENDSHIP', label: 'Make new friends' },
  { value: 'DATING', label: 'Find a romantic connection' },
  { value: 'NEW_CONNECTIONS', label: 'Meet new people' },
  { value: 'OPEN_TO_SEEING_WHERE_IT_GOES', label: 'See where the connection goes' },
];

const steps = [
  'Welcome',
  'Profile',
  'Academics',
  'Interests',
  'Purpose',
  'Visibility',
  'Privacy',
  'Complete',
];

type Profile = {
  displayName?: string;
  profilePhotoId?: string | null;
  avatarConfig?: AvatarConfig | null;
  bio?: string;
  courseProgram?: string;
  academicYear?: number;
  interests?: string[];
  connectionIntents?: string[];
  college?: { name: string | null; isVerified: boolean };
  discoveryPreference?: 'CAMPUS' | 'INDIA' | 'PAUSED';
  completion?: { percentage: number; isComplete: boolean; missing: string[] };
};

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState<Profile>({
    interests: [],
    connectionIntents: [],
    discoveryPreference: 'CAMPUS',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showAvatarCreator, setShowAvatarCreator] = useState(false);
  const [imageFileToCrop, setImageFileToCrop] = useState<File | null>(null);
  const [error, setError] = useState('');

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('File size must be less than 5MB');
      return;
    }
    setImageFileToCrop(file);
    setError('');
    // Clear the input value so the same file can be selected again if needed
    e.target.value = '';
  };

  const uploadPhotoBlob = async (blob: Blob) => {
    setUploading(true);
    setError('');
    setImageFileToCrop(null);
    try {
      const formData = new FormData();
      formData.append('file', blob, 'profile.jpg');
      const r = await fetch(`${api}/profile/photo`, {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });
      if (!r.ok) {
        const body = await r.json().catch(() => null);
        throw new Error(body?.message ?? 'Failed to upload photo');
      }
      const data = await r.json();
      setProfile({ ...profile, profilePhotoId: data.data.photoUrl });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const load = useCallback(async () => {
    try {
      const r = await fetch(`${api}/profile`, { credentials: 'include' });
      if (r.status === 401) {
        router.replace('/login');
        return;
      }
      if (!r.ok) throw new Error('We could not load your profile.');
      const body = await r.json();
      setProfile(body.data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to load profile.');
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    void load();
  }, [load]);
  function toggle(field: 'interests' | 'connectionIntents', value: string) {
    const values = profile[field] ?? [];
    setProfile({
      ...profile,
      [field]: values.includes(value)
        ? values.filter((item) => item !== value)
        : [...values, value],
    });
  }
  async function next() {
    setError('');
    const validations = [
      true,
      Boolean(profile.displayName?.trim() && (profile.profilePhotoId || profile.avatarConfig)),
      Boolean(profile.courseProgram?.trim() && profile.academicYear),
      (profile.interests?.length ?? 0) >= 3 && (profile.interests?.length ?? 0) <= 8,
      (profile.connectionIntents?.length ?? 0) >= 1,
      Boolean(profile.discoveryPreference),
      true,
      true,
    ];
    if (!validations[step]) {
      setError('Please complete the required fields before continuing.');
      return;
    }
    if ([1, 2, 3, 4].includes(step)) {
      setSaving(true);
      try {
        const payload =
          step === 1
            ? {
                displayName: profile.displayName,
                profilePhotoId: profile.profilePhotoId,
                avatarConfig: profile.avatarConfig,
                bio: profile.bio,
              }
            : step === 2
              ? { courseProgram: profile.courseProgram, academicYear: Number(profile.academicYear) }
              : step === 3
                ? { interests: profile.interests }
                : { connectionIntents: profile.connectionIntents };
        const r = await fetch(`${api}/profile`, {
          method: 'PATCH',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!r.ok) throw new Error('Your changes could not be saved.');
        setProfile((await r.json()).data);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Unable to save profile.');
        return;
      } finally {
        setSaving(false);
      }
    }
    if (step === 5) {
      setSaving(true);
      try {
        const r = await fetch(`${api}/privacy`, {
          method: 'PATCH',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ discoveryPreference: profile.discoveryPreference }),
        });
        if (!r.ok) throw new Error('Your visibility preference could not be saved.');
        await load();
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Unable to save preference.');
        return;
      } finally {
        setSaving(false);
      }
    }
    setStep(Math.min(7, step + 1));
  }
  if (loading)
    return (
      <main className="onboarding">
        <p>Loading your Unfold profile…</p>
      </main>
    );
  if (error && !profile.college)
    return (
      <main className="onboarding">
        <h1>Welcome to Unfold.</h1>
        <p role="alert">{error}</p>
        <Link href="/login">Log in</Link>
      </main>
    );
  return (
    <main className="onboarding">
      <header>
        <Link className="brand" href="/">
          unfold<span>•</span>
        </Link>
        <p>
          Step {step + 1} of {steps.length}: {steps[step]}
        </p>
      </header>
      <div className="progress">
        <i style={{ width: `${((step + 1) / steps.length) * 100}%` }} />
      </div>
      <section className="onboarding-card">
        {step === 0 && (
          <>
            <p className="eyebrow">Your campus. Your people.</p>
            <h1>Welcome to Unfold.</h1>
            <p>
              Meet people from your campus. Make new friends. Find your people. And maybe find
              something more.
            </p>
            <p>Let’s get your profile ready.</p>
          </>
        )}
        {step === 1 && (
          <>
            <h1>Tell us a little about you</h1>
            <label>
              Display name *
              <input
                value={profile.displayName ?? ''}
                onChange={(e) => setProfile({ ...profile, displayName: e.target.value })}
                maxLength={80}
              />
            </label>
            <fieldset>
              <legend>Profile Representation *</legend>
              <div className="avatar-display-wrapper">
                {profile.avatarConfig ? (
                  <CampuslyAvatar config={profile.avatarConfig} size={80} />
                ) : profile.profilePhotoId && !profile.profilePhotoId.startsWith('AVATAR_') ? (
                  <PhotoPreview
                    src={profile.profilePhotoId}
                    alt="Profile preview"
                    className="profile-photo-img"
                    style={{ width: 80, height: 80 }}
                  />
                ) : (
                  <div
                    className="profile-avatar large"
                    style={{
                      width: 80,
                      height: 80,
                      background: '#eee',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '32px',
                    }}
                  >
                    {profile.profilePhotoId
                      ? profile.profilePhotoId.replace('AVATAR_', '').slice(0, 1)
                      : '?'}
                  </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label className="upload-btn" style={{ textAlign: 'center' }}>
                    {uploading ? 'Uploading...' : 'Upload a real photo'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileSelect}
                      disabled={uploading}
                      style={{ display: 'none' }}
                    />
                  </label>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setShowAvatarCreator(true)}
                  >
                    Create Unfold Avatar
                  </button>
                  {(profile.profilePhotoId || profile.avatarConfig) && (
                    <button
                      type="button"
                      style={{
                        color: 'var(--muted)',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '12px',
                      }}
                      onClick={() =>
                        setProfile({ ...profile, profilePhotoId: null, avatarConfig: null })
                      }
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>

              {showAvatarCreator && (
                <div
                  style={{
                    position: 'fixed',
                    inset: 0,
                    background: 'rgba(0,0,0,0.5)',
                    zIndex: 100,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '20px',
                  }}
                >
                  <div style={{ maxWidth: '400px', width: '100%' }}>
                    <AvatarCreator
                      initialConfig={profile.avatarConfig}
                      onSave={(config) => {
                        setProfile({ ...profile, avatarConfig: config, profilePhotoId: null });
                        setShowAvatarCreator(false);
                      }}
                      onCancel={() => setShowAvatarCreator(false)}
                    />
                  </div>
                </div>
              )}
              {imageFileToCrop && (
                <ProfileCropper
                  imageFile={imageFileToCrop}
                  onCropSave={uploadPhotoBlob}
                  onCancel={() => setImageFileToCrop(null)}
                />
              )}
            </fieldset>
            <label>
              Short bio{' '}
              <textarea
                value={profile.bio ?? ''}
                onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                maxLength={500}
              />
            </label>
          </>
        )}
        {step === 2 && (
          <>
            <h1>Your campus details</h1>
            <CollegeVerification
              initialVerified={profile.college?.isVerified}
              initialCollegeName={profile.college?.name}
              onVerificationComplete={() => void load()}
            />
            <label>
              Course / Program *
              <input
                value={profile.courseProgram ?? ''}
                onChange={(e) => setProfile({ ...profile, courseProgram: e.target.value })}
                placeholder="e.g. B.Tech Computer Science, B.Com, MBA"
                maxLength={120}
              />
            </label>
            <label>
              Academic year *
              <input
                type="number"
                min="1"
                max="10"
                value={profile.academicYear ?? ''}
                onChange={(e) => setProfile({ ...profile, academicYear: Number(e.target.value) })}
                placeholder="e.g. 1, 2, 3, 4"
              />
            </label>
          </>
        )}
        {step === 3 && (
          <>
            <h1>What are you into?</h1>
            <p>Choose 3–8 interests.</p>
            <div className="choices">
              {interests.map((item) => (
                <button
                  type="button"
                  key={item}
                  className={profile.interests?.includes(item) ? 'chosen' : ''}
                  onClick={() => toggle('interests', item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </>
        )}
        {step === 4 && (
          <>
            <h1>What brings you to Unfold?</h1>
            <div className="choices">
              {intents.map((item) => (
                <button
                  type="button"
                  key={item.value}
                  className={profile.connectionIntents?.includes(item.value) ? 'chosen' : ''}
                  onClick={() => toggle('connectionIntents', item.value)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </>
        )}
        {step === 5 && (
          <>
            <h1>Choose your discovery preference</h1>
            {[
              ['CAMPUS', 'My Campus', 'Show me people from my college.'],
              [
                'INDIA',
                'Other Indian Colleges',
                'Let me discover verified Indian college students too.',
              ],
              ['PAUSED', 'Pause Discovery', 'Keep my profile, but do not show it in discovery.'],
            ].map(([value, title, description]) => (
              <label className="option" key={value}>
                <input
                  type="radio"
                  name="preference"
                  checked={profile.discoveryPreference === value}
                  onChange={() =>
                    setProfile({
                      ...profile,
                      discoveryPreference: value as Profile['discoveryPreference'],
                    })
                  }
                />
                <span>
                  <b>{title}</b>
                  <small>{description}</small>
                </span>
              </label>
            ))}
          </>
        )}
        {step === 6 && (
          <>
            <h1>Your privacy matters.</h1>
            <p>
              Your college verification helps confirm that you’re part of the campus community. We
              never show your institutional email, registration number, date of birth, or
              verification details to other students.
            </p>
          </>
        )}
        {step === 7 && (
          <>
            <h1>Your profile is ready</h1>
            <p className="completion-percentage">{profile.completion?.percentage ?? 0}% complete</p>
            <p>
              {profile.completion?.isComplete
                ? 'You have completed the information needed for future discovery.'
                : `Still needed: ${profile.completion?.missing.map((f) => FIELD_LABELS[f] || f).join(', ')}`}
            </p>
          </>
        )}{' '}
        {error && <p role="alert">{error}</p>}
        <footer>
          {step > 0 && (
            <button type="button" onClick={() => setStep(step - 1)} disabled={saving}>
              Back
            </button>
          )}
          {step < 7 && (
            <button type="button" onClick={() => void next()} disabled={saving}>
              {saving ? 'Saving…' : 'Continue'}
            </button>
          )}
          {step === 7 && <Link href="/campus">Enter Unfold</Link>}
        </footer>
      </section>
    </main>
  );
}
