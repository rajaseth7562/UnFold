'use client';

import Link from 'next/link';
import { FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

// Keeping the default same-origin makes the HttpOnly session cookie work when the
// web app is opened through either localhost or 127.0.0.1 during development.
const api = process.env.NEXT_PUBLIC_API_BASE_URL ?? '/api/v1';

type Mode = 'login' | 'register';

function errorMessage(body: unknown, fallback: string) {
  if (typeof body === 'object' && body && 'message' in body) {
    const message = (body as { message?: unknown }).message;
    return Array.isArray(message) ? message[0] : typeof message === 'string' ? message : fallback;
  }
  return fallback;
}

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const registering = mode === 'register';

  useEffect(() => {
    void (async () => {
      const response = await fetch(`${api}/auth/me`, { credentials: 'include' });
      if (response.ok) router.replace('/campus');
    })();
  }, [router]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    if (registering && !ageConfirmed) {
      setError('Please confirm that you are at least 18 years old.');
      return;
    }
    if (registering && password.length < 12) {
      setError('Use a password with at least 12 characters.');
      return;
    }
    setSubmitting(true);
    try {
      const response = await fetch(`${api}/auth/${registering ? 'register' : 'login'}`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          registering
            ? {
                email: email.trim(),
                password,
                dateOfBirth: new Date(`${dateOfBirth}T00:00:00.000Z`).toISOString(),
                ageEligibilityConfirmed: ageConfirmed,
              }
            : { email: email.trim(), password },
        ),
      });
      if (!response.ok) {
        const body: unknown = await response.json().catch(() => null);
        throw new Error(
          errorMessage(
            body,
            registering ? 'Unable to create your account.' : 'Invalid email or password.',
          ),
        );
      }

      if (registering) {
        router.push('/onboarding');
      } else {
        try {
          const profileRes = await fetch(`${api}/profile`, { credentials: 'include' });
          if (profileRes.ok) {
            const profileBody = await profileRes.json();
            if (profileBody.data?.completion?.isComplete) {
              router.push('/campus');
            } else {
              router.push('/onboarding');
            }
          } else {
            router.push('/onboarding');
          }
        } catch {
          router.push('/onboarding');
        }
      }
      router.refresh();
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
      <section className="auth-card" aria-labelledby="auth-title">
        <p className="eyebrow">{registering ? 'Your campus. Your people.' : 'Welcome back'}</p>
        <h1 id="auth-title">
          {registering ? 'Start with your campus.' : 'Welcome back to Unfold.'}
        </h1>
        <p>
          {registering
            ? 'Create your account, then make your Unfold profile your own.'
            : 'Log in to continue building your campus profile.'}
        </p>
        <form onSubmit={submit} noValidate>
          <label>
            Email address *
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>
          <label>
            Password *
            <div className="password-input-group">
              <input
                type={showPassword ? 'text' : 'password'}
                autoComplete={registering ? 'new-password' : 'current-password'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                minLength={registering ? 12 : undefined}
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
          {!registering && (
            <div className="forgot-password-row">
              <Link
                href={
                  email.trim()
                    ? `/forgot-password?email=${encodeURIComponent(email.trim())}`
                    : '/forgot-password'
                }
              >
                Forgot password?
              </Link>
            </div>
          )}
          {registering && (
            <>
              <label>
                Date of birth *
                <input
                  type="date"
                  value={dateOfBirth}
                  onChange={(event) => setDateOfBirth(event.target.value)}
                  onInput={(event) => setDateOfBirth(event.currentTarget.value)}
                  required
                />
              </label>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={ageConfirmed}
                  onChange={(event) => setAgeConfirmed(event.target.checked)}
                  required
                />
                <span>I confirm that I am at least 18 years old.</span>
              </label>
            </>
          )}
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <button type="submit" disabled={submitting}>
            {submitting ? 'Please wait…' : registering ? 'Create account' : 'Log in'}
          </button>
        </form>
        <p className="auth-switch">
          {registering ? 'Already have an account?' : 'New to Unfold?'}{' '}
          <Link href={registering ? '/login' : '/signup'}>
            {registering ? 'Log in' : 'Create an account'}
          </Link>
        </p>
      </section>
    </main>
  );
}
