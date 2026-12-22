'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function AccountSettings() {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL ?? '/api/v1'}/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      });
      // Redirect to login or home
      router.push('/login');
    } catch (err) {
      console.error('Logout failed', err);
    }
  };

  return (
    <div className="ui-card" style={{ padding: '32px' }}>
      <h2 style={{ fontSize: '1.5rem', marginBottom: '24px' }}>Account Settings</h2>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
        <section>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '16px' }}>Profile</h3>
          <p style={{ color: 'var(--muted)', marginBottom: '16px' }}>
            Update your display name, bio, and avatar.
          </p>
          <Link 
            href="/campus/profile" 
            className="btn-primary" 
            style={{ display: 'inline-block', padding: '10px 20px', borderRadius: '8px', textDecoration: 'none', background: 'var(--pink)', color: 'white' }}
          >
            Edit Profile
          </Link>
        </section>

        <hr style={{ border: 'none', borderTop: '1px solid #eaeaea' }} />

        <section>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '16px', color: 'red' }}>Danger Zone</h3>
          <p style={{ color: 'var(--muted)', marginBottom: '16px' }}>
            Log out of your account on this device.
          </p>
          <button 
            onClick={handleLogout}
            style={{ 
              padding: '10px 20px', 
              borderRadius: '8px', 
              background: '#fee2e2', 
              color: '#dc2626', 
              border: '1px solid #fca5a5',
              cursor: 'pointer',
              fontWeight: 600
            }}
          >
            Log Out
          </button>
        </section>
      </div>
    </div>
  );
}
