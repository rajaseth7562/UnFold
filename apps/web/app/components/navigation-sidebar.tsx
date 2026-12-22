import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

const api = process.env.NEXT_PUBLIC_API_BASE_URL ?? '/api/v1';

const NAV_ITEMS = [
  { name: 'Home', href: '/campus', icon: '🏠' },
  { name: 'Discover', href: '/campus/discover', icon: '✨' },
  { name: 'Connections', href: '/campus/connections', icon: '🤝' },
  { name: 'Messages', href: '/campus/messages', icon: '💬' },
  { name: 'Events', href: '/campus/events', icon: '📅' },
  { name: 'Clubs & Communities', href: '/campus/clubs', icon: '🎨' },
  { name: 'Profile', href: '/campus/profile', icon: '👤' },
  { name: 'Settings', href: '/campus/settings', icon: '⚙️' },
];

export function NavigationSidebar() {
  const pathname = usePathname();
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    fetch(`${api}/auth/me`, { credentials: 'include' })
      .then((res) => {
        if (!res.ok) return null;
        return res.json();
      })
      .then((body) => {
        if (body?.data?.user?.role === 'ADMIN') {
          setIsAdmin(true);
        }
      })
      .catch(() => null);
  }, []);

  return (
    <aside className="sidebar">
      <Link className="brand" href="/campus">
        unfold<span>•</span>
      </Link>

      <nav className="nav-links">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-item ${isActive ? 'active' : ''}`}
            >
              <i>{item.icon}</i>
              <span>{item.name}</span>
            </Link>
          );
        })}
        {isAdmin && (
          <Link
            href="/admin"
            className={`nav-item ${pathname.startsWith('/admin') ? 'active' : ''}`}
          >
            <i>🛡️</i>
            <span>Admin Control Center</span>
          </Link>
        )}
      </nav>

      <div className="sidebar-footer">
        <Link href="/campus/profile" className="nav-item">
          <i>👋</i>
          <span>My Campus</span>
        </Link>
      </div>
    </aside>
  );
}
