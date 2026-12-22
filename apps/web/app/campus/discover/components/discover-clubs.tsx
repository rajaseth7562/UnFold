'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

const api = process.env.NEXT_PUBLIC_API_BASE_URL ?? '/api/v1';

interface Club {
  id: string;
  name: string;
  college?: { officialName: string; shortName?: string | null } | null;
}

export default function Discoverclubs({ query }: { query: string }) {
  const [clubs, setclubs] = useState<Club[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const fetchclubs = async () => {
      setLoading(true);
      setError(null);
      try {
        const url = new URL(`${api}/discover/clubs`, window.location.origin);
        if (query) url.searchParams.set('q', query);

        const res = await fetch(url.toString(), { credentials: 'include' });
        if (!res.ok) throw new Error('Failed to fetch clubs');

        const data = await res.json();
        if (active) setclubs(data.data || []);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchclubs();
    return () => {
      active = false;
    };
  }, [query]);

  if (loading) return <div>Loading clubs & clubs...</div>;
  if (error) return <div>Error: {error}</div>;
  if (clubs.length === 0) return <div>No clubs or clubs found.</div>;

  return (
    <div className="card-row">
      {clubs.map((c) => (
        <div key={c.id} className="ui-card club-card">
          <div className="club-icon">🏷️</div>
          <div className="club-details">
            <h3>{c.name}</h3>
            <p>
              {c.college && `${c.college.shortName || c.college.officialName} • `}
              Active
            </p>
            <div style={{ marginTop: '12px' }}>
              <Link
                href={`/campus/clubs/${c.id}`}
                className="btn-small"
                style={{
                  display: 'inline-block',
                  background: '#fdfafb',
                  border: '1px solid #d9ccd2',
                  color: 'var(--ink)',
                }}
              >
                View Club
              </Link>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
