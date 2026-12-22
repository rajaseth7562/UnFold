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
  courseProgram?: string | null;
  academicYear?: number | null;
}

interface CampusEvent {
  id: string;
  name: string;
  location?: string | null;
  startTime?: string | Date | null;
  date?: string | Date | null;
  status?: string;
}

interface Club {
  id: string;
  name: string;
  college?: { shortName?: string | null } | null;
}

export default function DiscoverAll({
  query,
  onSelectTab,
}: {
  query: string;
  onSelectTab: (tab: 'ALL' | 'PEOPLE' | 'EVENTS' | 'clubs') => void;
}) {
  const [data, setData] = useState<{
    people: Person[];
    events: CampusEvent[];
    clubs: Club[];
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const fetchData = async () => {
      if (!query) {
        // If no query, we just fetch top items across the board manually or through a global API call that supports empty query.
        // Actually, our API returns empty for no query in getGlobalSearch.
        // Let's fetch them individually to populate the "ALL" view when there's no search query.
      }
      setLoading(true);
      setError(null);
      try {
        const url = new URL(`${api}/discover/global`, window.location.origin);
        if (query) url.searchParams.set('q', query);
        // Wait, if no query, /global returns empty arrays per our backend logic.
        // Let's modify the frontend to fetch people, events, and clubs directly if no query.

        if (query) {
          const res = await fetch(url.toString(), { credentials: 'include' });
          if (!res.ok) throw new Error('Failed to fetch search results');
          const result = await res.json();
          if (active) setData(result.data);
        } else {
          // Fetch default discovery content for 'All' view
          const [resP, resE, resC] = await Promise.all([
            fetch(`${api}/discover/people?limit=4`, { credentials: 'include' }),
            fetch(`${api}/discover/events?limit=3`, { credentials: 'include' }),
            fetch(`${api}/discover/clubs?limit=3`, { credentials: 'include' }),
          ]);

          const [dataP, dataE, dataC] = await Promise.all([
            resP.ok ? resP.json() : { data: [] },
            resE.ok ? resE.json() : { data: [] },
            resC.ok ? resC.json() : { data: [] },
          ]);

          if (active) {
            setData({
              people: dataP.data || [],
              events: dataE.data || [],
              clubs: dataC.data || [],
            });
          }
        }
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchData();
    return () => {
      active = false;
    };
  }, [query]);

  if (loading) return <div>Loading overview...</div>;
  if (error) return <div>Error: {error}</div>;
  if (!data) return null;

  const hasNoResults =
    data.people.length === 0 && data.events.length === 0 && data.clubs.length === 0;

  if (hasNoResults && query) {
    return (
      <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--muted)' }}>
        <h3 style={{ marginBottom: '8px' }}>No results found</h3>
        <p>Try searching with different keywords.</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      {/* PEOPLE SECTION */}
      {data.people.length > 0 && (
        <section>
          <div className="section-header">
            <h2>People</h2>
            <button
              className="btn-small"
              style={{ background: 'none', border: 'none', color: 'var(--brand)' }}
              onClick={() => onSelectTab('PEOPLE')}
            >
              View All People
            </button>
          </div>
          <div className="card-row">
            {data.people.map((p) => {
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
                      style={{
                        width: '64px',
                        height: '64px',
                        fontSize: '28px',
                        background: '#e0e0e0',
                      }}
                    >
                      {initial}
                    </span>
                  )}
                  <div>
                    <h3 style={{ margin: '8px 0 4px' }}>{p.displayName || 'Unknown'}</h3>
                    <p style={{ margin: '0', fontSize: '14px', color: 'var(--muted)' }}>
                      {p.courseProgram || `Year ${p.academicYear || ''}`}
                    </p>
                  </div>
                  <div style={{ marginTop: '16px', width: '100%' }}>
                    <Link
                      href={`/campus/profile/${p.id}`}
                      className="btn-small"
                      style={{ display: 'block', textAlign: 'center' }}
                    >
                      View Profile
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* EVENTS SECTION */}
      {data.events.length > 0 && (
        <section>
          <div className="section-header">
            <h2>Upcoming Events</h2>
            <button
              className="btn-small"
              style={{ background: 'none', border: 'none', color: 'var(--brand)' }}
              onClick={() => onSelectTab('EVENTS')}
            >
              View All Events
            </button>
          </div>
          <div className="card-row">
            {data.events.map((e) => {
              const rawDate = e.startTime ?? e.date;
              const d = rawDate ? new Date(rawDate) : null;
              const isCancelled = e.status === 'CANCELLED';
              return (
                <div
                  key={e.id}
                  className={`ui-card event-card${isCancelled ? ' event-card-cancelled' : ''}`}
                >
                  <div className="event-date">
                    <b>{d ? d.getDate().toString() : '--'}</b>
                    <span>
                      {d ? d.toLocaleString('default', { month: 'short' }).toUpperCase() : 'TBD'}
                    </span>
                  </div>
                  <div className="event-details">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <h3 style={isCancelled ? { margin: 0, textDecoration: 'line-through', opacity: 0.8 } : undefined}>
                        {e.name}
                      </h3>
                      {isCancelled && <span className="event-cancelled-badge">Cancelled</span>}
                    </div>
                    <p>
                      {isCancelled
                        ? 'This event has been cancelled.'
                        : e.location || 'No location specified'}
                    </p>
                    <div style={{ marginTop: '12px' }}>
                      <Link
                        href={`/campus/events/${e.id}`}
                        className="btn-small"
                        style={{
                          background: '#fdfafb',
                          border: '1px solid #d9ccd2',
                          color: 'var(--ink)',
                        }}
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* clubs SECTION */}
      {data.clubs.length > 0 && (
        <section>
          <div className="section-header">
            <h2>Clubs & clubs</h2>
            <button
              className="btn-small"
              style={{ background: 'none', border: 'none', color: 'var(--brand)' }}
              onClick={() => onSelectTab('clubs')}
            >
              View All Clubs
            </button>
          </div>
          <div className="card-row">
            {data.clubs.map((c) => (
              <div key={c.id} className="ui-card club-card">
                <div className="club-icon">🏷️</div>
                <div className="club-details">
                  <h3>{c.name}</h3>
                  <p>{c.college && c.college.shortName}</p>
                  <div style={{ marginTop: '12px' }}>
                    <Link
                      href={`/campus/clubs/${c.id}`}
                      className="btn-small"
                      style={{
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
        </section>
      )}
    </div>
  );
}
