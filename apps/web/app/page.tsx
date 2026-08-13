import { Button } from '@dating/ui';
import Link from 'next/link';

export default function HomePage() {
  return (
    <main>
      <nav className="nav" aria-label="Primary navigation">
        <Link className="brand" href="/">
          mingle<span>•</span>
        </Link>
        <div className="nav-actions">
          <a href="#how-it-works">How it works</a>
          <Button href="/login" variant="ghost">
            Log in
          </Button>
          <Button href="/signup">Get started</Button>
        </div>
      </nav>
      <section className="hero">
        <p className="eyebrow">A better way to connect</p>
        <h1>Meet someone worth getting to know.</h1>
        <p className="lede">
          Mingle is a considered space for real conversations, shared interests, and connections
          that feel natural.
        </p>
        <div className="hero-actions">
          <Button href="/signup">Create your profile</Button>
          <a href="#how-it-works">
            See how it works <span aria-hidden="true">↓</span>
          </a>
        </div>
      </section>
      <section id="how-it-works" className="steps" aria-label="How Mingle works">
        <article>
          <b>01</b>
          <h2>Be yourself</h2>
          <p>Build a profile that shows who you are beyond a photo.</p>
        </article>
        <article>
          <b>02</b>
          <h2>Discover deliberately</h2>
          <p>Find people whose values and interests fit yours.</p>
        </article>
        <article>
          <b>03</b>
          <h2>Start something real</h2>
          <p>Match when the feeling is mutual and take it from there.</p>
        </article>
      </section>
    </main>
  );
}
