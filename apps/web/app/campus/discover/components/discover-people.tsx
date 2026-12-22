'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CampuslyAvatar } from '../../../components/campusly-avatar';
import { PhotoPreview } from '../../../components/photo-preview';

const api = process.env.NEXT_PUBLIC_API_BASE_URL ?? '/api/v1';

interface Person {
  id: string;
  displayName?: string | null;
  profilePhotoId?: string | null;
  avatarConfig?: Record<string, unknown> | null;
  bio?: string | null;
  interests?: string[];
  courseProgram?: string | null;
  academicYear?: number | null;
  college?: { officialName: string; shortName?: string | null } | null;
  connectionStatus?: 'NONE' | 'PENDING_SENT' | 'PENDING_RECEIVED' | 'CONNECTED';
}

export default function DiscoverPeople({ query }: { query: string }) {
  const [people, setPeople] = useState<Person[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const fetchPeople = async () => {
      setLoading(true);
      setError(null);
      try {
        const url = new URL(`${api}/discover/people`, window.location.origin);
        if (query) url.searchParams.set('q', query);

        const res = await fetch(url.toString(), { credentials: 'include' });
        if (!res.ok) throw new Error('Failed to fetch people');

        const data = await res.json();
        if (active) setPeople(data.data || []);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchPeople();
    return () => {
      active = false;
    };
  }, [query]);

  if (loading) return <div>Loading people...</div>;
  if (error) return <div>Error: {error}</div>;
  if (people.length === 0) return <div>No people found.</div>;

  return (
    <div className="card-row">
      {people.map((p) => {
        const initial = p.displayName?.slice(0, 1).toUpperCase() ?? 'U';
        return (
          <div key={p.id} className="ui-card user-card">
            {p.avatarConfig ? (
              <CampuslyAvatar config={p.avatarConfig} size={64} />
            ) : p.profilePhotoId && !p.profilePhotoId.startsWith('AVATAR_') ? (
              <PhotoPreview
                src={p.profilePhotoId}
                alt="Profile"
                className="profile-avatar-img large"
                style={{ width: '64px', height: '64px' }}
              />
            ) : (
              <span
                className="profile-avatar large"
                style={{ width: '64px', height: '64px', fontSize: '28px', background: '#e0e0e0' }}
              >
                {initial}
              </span>
            )}
            <div>
              <h3 style={{ margin: '8px 0 4px' }}>{p.displayName || 'Unknown'}</h3>
              <p style={{ margin: '0', fontSize: '14px', color: 'var(--muted)' }}>
                {p.courseProgram && p.academicYear
                  ? `${p.courseProgram}, Year ${p.academicYear}`
                  : p.courseProgram || `Year ${p.academicYear || 'Unknown'}`}
              </p>
              {p.college && (
                <p style={{ margin: '4px 0 0', fontSize: '12px', color: 'var(--brand)' }}>
                  {p.college.shortName || p.college.officialName}
                </p>
              )}
            </div>
            <div style={{ marginTop: '16px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <Link
                href={`/campus/profile/${p.id}`}
                className="btn-small"
                style={{ flex: 1, textAlign: 'center' }}
              >
                View Profile
              </Link>
              {p.connectionStatus === 'NONE' && (
                <button
                  className="btn-small btn-primary"
                  style={{ flex: 1 }}
                  onClick={async (e) => {
                    const btn = e.currentTarget;
                    btn.disabled = true;
                    try {
                      const res = await fetch(`${api}/connections/request`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ userId: p.id }),
                        credentials: 'include',
                      });
                      if (res.ok) {
                        setPeople(
                          people.map((person) =>
                            person.id === p.id
                              ? { ...person, connectionStatus: 'PENDING_SENT' }
                              : person,
                          ),
                        );
                      }
                    } finally {
                      btn.disabled = false;
                    }
                  }}
                >
                  Connect
                </button>
              )}
              {p.connectionStatus === 'PENDING_SENT' && (
                <button
                  className="btn-small"
                  style={{ flex: 1, opacity: 0.8 }}
                  onClick={async (e) => {
                    const btn = e.currentTarget;
                    btn.disabled = true;
                    try {
                      const res = await fetch(`${api}/connections/request/${p.id}`, {
                        method: 'DELETE',
                        credentials: 'include',
                      });
                      if (res.ok) {
                        setPeople(
                          people.map((person) =>
                            person.id === p.id ? { ...person, connectionStatus: 'NONE' } : person,
                          ),
                        );
                      }
                    } finally {
                      btn.disabled = false;
                    }
                  }}
                >
                  Cancel Request
                </button>
              )}
              {p.connectionStatus === 'PENDING_RECEIVED' && (
                <Link
                  href="/campus/connections"
                  className="btn-small btn-primary"
                  style={{ flex: 1, textAlign: 'center' }}
                >
                  Respond
                </Link>
              )}
              {p.connectionStatus === 'CONNECTED' && (
                <button
                  className="btn-small"
                  disabled
                  style={{ flex: 1, opacity: 0.7, cursor: 'not-allowed' }}
                >
                  Connected
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
