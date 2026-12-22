'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';

const api = process.env.NEXT_PUBLIC_API_BASE_URL ?? '/api/v1';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    fetch(`${api}/auth/me`, { credentials: 'include' })
      .then((res) => {
        if (!res.ok) throw new Error('Not logged in');
        return res.json();
      })
      .then(({ data }) => {
        if (data.user?.role === 'ADMIN') {
          setIsAdmin(true);
        } else {
          router.replace('/campus');
        }
      })
      .catch(() => {
        router.replace('/login');
      });
  }, [router]);

  if (isAdmin === null) {
    return (
      <div
        style={{
          display: 'flex',
          height: '100vh',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#0a0a0a',
          color: '#fff',
        }}
      >
        <p>Verifying secure access...</p>
      </div>
    );
  }

  const navItems = [
    { name: 'Overview', path: '/admin' },
    { name: 'Users / Accounts', path: '/admin/users' },
    { name: 'Colleges', path: '/admin/colleges' },
    { name: 'Events', path: '/admin/events' },
    { name: 'Clubs & Communities', path: '/admin/communities' },
    { name: 'Administrators', path: '/admin/administrators' },
    { name: 'Moderation', path: '/admin/moderation' },
  ];

  return (
    <div
      style={{
        display: 'flex',
        height: '100vh',
        background: '#0a0a0a',
        color: '#fff',
        fontFamily: 'Inter, sans-serif',
      }}
    >
      <aside
        style={{
          width: '250px',
          background: '#111',
          borderRight: '1px solid #333',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <div style={{ padding: '24px', borderBottom: '1px solid #333' }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 600, margin: 0, color: '#f87171' }}>
            Unfold Control Center
          </h2>
        </div>
        <nav style={{ flex: 1, padding: '16px 0' }}>
          {navItems.map((item) => {
            const active =
              pathname === item.path || (item.path !== '/admin' && pathname.startsWith(item.path));
            return (
              <Link
                key={item.name}
                href={item.path}
                style={{
                  display: 'block',
                  padding: '12px 24px',
                  color: active ? '#fff' : '#888',
                  background: active ? '#222' : 'transparent',
                  textDecoration: 'none',
                  fontWeight: active ? 600 : 400,
                  transition: 'all 0.2s',
                }}
              >
                {item.name}
              </Link>
            );
          })}
        </nav>
        <div style={{ padding: '24px', borderTop: '1px solid #333' }}>
          <Link
            href="/campus"
            style={{ color: '#888', textDecoration: 'none', fontSize: '0.9rem' }}
          >
            &larr; Exit to App
          </Link>
        </div>
      </aside>
      <main style={{ flex: 1, overflowY: 'auto', padding: '32px' }}>{children}</main>
    </div>
  );
}
