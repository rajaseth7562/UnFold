import Link from 'next/link';

export default function SignupPage() {
  return (
    <main className="hero">
      <h1>Start with your campus.</h1>
      <p className="lede">
        After account setup and college verification, get your Campusly profile ready.
      </p>
      <Link href="/onboarding">Continue to onboarding</Link>
    </main>
  );
}
