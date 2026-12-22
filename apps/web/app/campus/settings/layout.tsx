'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const navItems = [
    { label: 'Account', href: '/campus/settings/account' },
    { label: 'Privacy & Discovery', href: '/campus/settings/privacy' },
    { label: 'Messages', href: '/campus/settings/messages' },
    { label: 'Notifications', href: '/campus/settings/notifications' },
    { label: 'Appearance', href: '/campus/settings/appearance' },
    { label: 'Help & About', href: '/campus/settings/help' },
  ];

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'row',
        gap: '32px',
        alignItems: 'flex-start',
        height: 'calc(100vh - 64px)', // Full height minus padding
      }}
    >
      {/* Settings Sidebar */}
      <nav
        className="ui-card"
        style={{
          width: '260px',
          flexShrink: 0,
          padding: '16px',
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          overflowY: 'auto',
        }}
      >
        <h2 style={{ fontSize: '1.2rem', marginBottom: '16px', paddingLeft: '8px' }}>Settings</h2>
        <ul
          style={{
            listStyle: 'none',
            padding: 0,
            margin: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: '4px',
          }}
        >
          {navItems.map((item) => {
            const isActive = pathname.startsWith(item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  style={{
                    display: 'block',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    textDecoration: 'none',
                    color: isActive ? 'var(--pink)' : 'var(--ink)',
                    background: isActive ? 'var(--lilac)' : 'transparent',
                    fontWeight: isActive ? '600' : '400',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) e.currentTarget.style.background = 'var(--lilac)';
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) e.currentTarget.style.background = 'transparent';
                  }}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Settings Content Area */}
      <div
        style={{
          flex: 1,
          minWidth: 0,
          height: '100%',
          overflowY: 'auto',
          paddingRight: '16px',
          paddingBottom: '32px',
        }}
      >
        <div style={{ maxWidth: '800px' }}>{children}</div>
      </div>
    </div>
  );
}
