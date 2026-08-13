import { Button } from '@dating/ui';
import Link from 'next/link';

export default function HomePage() {
  return (
    <main>
      <nav className="nav" aria-label="Primary navigation">
        <Link className="brand" href="/">
          campusly<span>•</span>
        </Link>
        <div className="nav-actions">
          <a href="#how-it-works">Campus life</a>
          <Button href="/login" variant="ghost">
            Log in
          </Button>
          <Button href="/signup">Get started</Button>
        </div>
      </nav>
      <section className="hero">
        <p className="eyebrow">Your campus. Your people.</p>
        <h1>Meet people from your campus.</h1>
        <p className="lede">
          Campusly helps students discover new friends, connections, and maybe something
          more—starting with the people around you.
        </p>
        <div className="hero-actions">
          <Button href="/signup">Create your profile</Button>
          <a href="#how-it-works">
            See how it works <span aria-hidden="true">↓</span>
          </a>
        </div>
      </section>
      <section id="how-it-works" className="steps" aria-label="How Campusly works">
        <article>
          <b>01</b>
          <h2>Join your campus</h2>
          <p>Build a profile around your college life, interests, and what matters to you.</p>
        </article>
        <article>
          <b>02</b>
          <h2>Discover your people</h2>
          <p>Start with verified students from your own campus and shared interests.</p>
        </article>
        <article>
          <b>03</b>
          <h2>Make a connection</h2>
          <p>Connect when the interest is mutual, whether it is friendship or more.</p>
        </article>
      </section>
    </main>
  );
}
