import { Button } from '@dating/ui';
import Link from 'next/link';

export default function HomePage() {
  return (
    <main style={{ width: '100%', maxWidth: '100vw', overflowX: 'hidden' }}>
      <nav
        className="nav"
        aria-label="Primary navigation"
        style={{
          position: 'absolute',
          top: 0,
          width: '100%',
          padding: '20px 40px',
          zIndex: 10,
          display: 'flex',
          justifyContent: 'space-between',
          boxSizing: 'border-box',
        }}
      >
        <Link
          className="brand"
          href="/"
          style={{ fontSize: '28px', fontWeight: 'bold', color: '#1f2023', textDecoration: 'none' }}
        >
          unfold<span style={{ color: '#e55978' }}>•</span>
        </Link>
        <div className="nav-actions" style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
          <a
            href="#how-it-works"
            style={{ color: '#1f2023', fontWeight: 600, textDecoration: 'none' }}
          ></a>
          <Button href="/login" variant="ghost" style={{ fontWeight: 600 }}>
            Log in
          </Button>
          <Button
            href="/signup"
            style={{
              background: '#e55978',
              color: '#fff',
              borderRadius: '12px',
              padding: '10px 20px',
              fontWeight: 600,
            }}
          >
            Get started
          </Button>
        </div>
      </nav>
      <section
        className="hero"
        style={{
          background: 'linear-gradient(to bottom right, #fdf6f7, #f4ebf4, #e8f4f8)',
          padding: '160px 20px 100px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          width: '100vw',
          maxWidth: '100%',
          minHeight: '80vh',
          boxSizing: 'border-box',
          margin: '0',
          textAlign: 'center',
        }}
      >
        <p
          className="eyebrow"
          style={{
            fontSize: '24px',
            letterSpacing: '2px',
            color: '#e55978',
            fontWeight: 'bold',
            margin: '0 0 20px 0',
            textAlign: 'center',
          }}
        >
          FIND YOUR PEOPLE, AT YOUR OWN PACE
        </p>
        <h1
          style={{
            fontSize: 'clamp(32px, 5vw, 64px)',
            fontFamily: 'Georgia, serif',
            lineHeight: '1.1',
            margin: '0 0 20px 0',
            textAlign: 'center',
            width: '100%',
          }}
        >
          <span style={{ display: 'block', whiteSpace: 'nowrap', textAlign: 'center' }}>
            There’s Something Within
          </span>
          <span style={{ display: 'block', whiteSpace: 'nowrap', textAlign: 'center' }}>
            You, Let It Unfold.
          </span>
        </h1>
        <p
          className="lede"
          style={{ fontSize: '28px', color: '#65616a', textAlign: 'center', margin: '0 0 20px 0' }}
        >
          There’s a connection waiting to happen.
        </p>
        <div
          className="hero-actions"
          style={{
            display: 'flex',
            gap: '20px',
            marginTop: '20px',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Button
            href="/signup"
            style={{
              padding: '14px 24px',
              fontSize: '16px',
              background: '#e55978',
              color: '#fff',
              borderRadius: '12px',
            }}
          >
            Create your profile
          </Button>
          <a href="#how-it-works" style={{ fontWeight: 'bold', color: '#1f2023' }}>
            See how it works <span aria-hidden="true">↓</span>
          </a>
        </div>
      </section>
      <section id="how-it-works" className="steps" aria-label="How Unfold works">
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
