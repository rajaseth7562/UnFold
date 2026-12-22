'use client';

import { useEffect, useState } from 'react';

type Stats = {
  users: {
    total: number;
    verified: number;
    unverified: number;
    active: number;
    suspended: number;
    banned: number;
    admins: number;
  };
  colleges: { total: number; withStudents: number };
  events: { total: number; upcoming: number };
  communities: { total: number; active: number };
  moderation: { openReports: number };
};

const api = process.env.NEXT_PUBLIC_API_BASE_URL ?? '/api/v1';

export default function AdminOverview() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`${api}/admin/dashboard/stats`, { credentials: 'include' })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load stats');
        return res.json();
      })
      .then(({ data }) => setStats(data))
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <div style={{ color: '#ef4444' }}>{error}</div>;
  if (!stats) return <div style={{ color: '#888' }}>Loading overview...</div>;

  const StatCard = ({
    title,
    value,
    highlight = false,
  }: {
    title: string;
    value: number;
    highlight?: boolean;
  }) => (
    <div
      style={{
        background: '#1a1a1a',
        padding: '24px',
        borderRadius: '12px',
        border: highlight ? '1px solid #f87171' : '1px solid #333',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
      }}
    >
      <div
        style={{
          fontSize: '0.9rem',
          color: '#888',
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
        }}
      >
        {title}
      </div>
      <div style={{ fontSize: '2.5rem', fontWeight: 700, color: highlight ? '#f87171' : '#fff' }}>
        {value.toLocaleString()}
      </div>
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      <div>
        <h1 style={{ fontSize: '2rem', fontWeight: 700, margin: '0 0 8px 0' }}>
          Platform Overview
        </h1>
        <p style={{ color: '#888', margin: 0 }}>Real-time statistics across the Unfold platform.</p>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
          gap: '24px',
        }}
      >
        <StatCard title="Total Users" value={stats.users.total} />
        <StatCard title="Verified Members" value={stats.users.verified} highlight />
        <StatCard title="Unverified Accounts" value={stats.users.unverified} />
        <StatCard title="Active Colleges" value={stats.colleges.withStudents} />
        <StatCard title="Total Colleges" value={stats.colleges.total} />
        <StatCard title="Active Events" value={stats.events.upcoming} />
        <StatCard title="Active Communities" value={stats.communities.active} />
        <StatCard title="Total Administrators" value={stats.users.admins} />
        <StatCard
          title="Open Reports"
          value={stats.moderation.openReports}
          highlight={stats.moderation.openReports > 0}
        />
      </div>
    </div>
  );
}
