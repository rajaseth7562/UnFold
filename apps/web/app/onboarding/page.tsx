'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

const api = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:3001/api/v1';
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
const avatars = [
  'AVATAR_CORAL',
  'AVATAR_LILAC',
  'AVATAR_MINT',
  'AVATAR_SKY',
  'AVATAR_SUN',
  'AVATAR_PEACH',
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
  profilePhotoId?: string;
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
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState<Profile>({
    interests: [],
    connectionIntents: [],
    discoveryPreference: 'CAMPUS',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    void load();
  }, []);
  async function load() {
    try {
      const r = await fetch(`${api}/profile`, { credentials: 'include' });
      if (!r.ok)
        throw new Error(
          r.status === 401
            ? 'Please log in before completing your profile.'
            : 'We could not load your profile.',
        );
      const body = await r.json();
      setProfile(body.data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to load profile.');
    } finally {
      setLoading(false);
    }
  }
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
      Boolean(profile.displayName?.trim() && profile.profilePhotoId),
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
        <p>Loading your Campusly profile…</p>
      </main>
    );
  if (error && !profile.college)
    return (
      <main className="onboarding">
        <h1>Welcome to Campusly.</h1>
        <p role="alert">{error}</p>
        <Link href="/login">Log in</Link>
      </main>
    );
  return (
    <main className="onboarding">
      <header>
        <Link className="brand" href="/">
          campusly<span>•</span>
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
            <h1>Welcome to Campusly.</h1>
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
              <legend>Choose an avatar *</legend>
              <div className="avatars">
                {avatars.map((avatar) => (
                  <button
                    type="button"
                    key={avatar}
                    className={`avatar ${profile.profilePhotoId === avatar ? 'selected' : ''}`}
                    onClick={() => setProfile({ ...profile, profilePhotoId: avatar })}
                    aria-label={`Choose ${avatar.replace('AVATAR_', '').toLowerCase()} avatar`}
                  >
                    {avatar.replace('AVATAR_', '').slice(0, 1)}
                  </button>
                ))}
              </div>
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
            <p className="verified">
              {profile.college?.isVerified
                ? `${profile.college.name} ✓`
                : 'College verification is still needed.'}
            </p>
            <label>
              Course / Program *
              <input
                value={profile.courseProgram ?? ''}
                onChange={(e) => setProfile({ ...profile, courseProgram: e.target.value })}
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
            <h1>What brings you to Campusly?</h1>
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
            <p>{profile.completion?.percentage ?? 0}% complete</p>
            <p>
              {profile.completion?.isComplete
                ? 'You have completed the information needed for future discovery.'
                : `Still needed: ${profile.completion?.missing.join(', ')}`}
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
          {step === 7 && <Link href="/">Enter Campusly</Link>}
        </footer>
      </section>
    </main>
  );
}
