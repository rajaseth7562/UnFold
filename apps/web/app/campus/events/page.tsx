'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const api = process.env.NEXT_PUBLIC_API_BASE_URL ?? '/api/v1';

interface CampusEvent {
  id: string;
  name: string;
  shortDescription?: string | null;
  description?: string | null;
  startTime: string;
  endTime?: string | null;
  location?: string | null;
  category?: string;
  status: string;
  creator?: { id: string; profile?: { displayName?: string } };
  _count?: { participations: number };
  images?: { url: string; order: number }[];
  organizerClub?: { id: string; name: string } | null;
}

export default function EventsPage() {
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    let active = true;
    const fetchEvents = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`${api}/events`, { credentials: 'include' });
        if (!res.ok) throw new Error('Failed to fetch events');
        
        const data = await res.json();
        if (active) setEvents(data.data || []);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchEvents();
    return () => { active = false; };
  }, []);

  return (
    <div className="home-dashboard">
      <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Events</h2>
        <button className="btn-primary" onClick={() => router.push('/campus/events/create')}>
          Create Event
        </button>
      </div>

      {loading && <div>Loading events...</div>}
      {error && <div className="error-text">Error: {error}</div>}
      
      {!loading && !error && events.length === 0 && (
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <h3>No events found</h3>
          <p>Be the first to create an event on campus!</p>
        </div>
      )}

      {!loading && !error && events.length > 0 && (
        <div className="card-row">
          {events.map((e) => {
            const d = new Date(e.startTime);
            const dateStr = d.getDate().toString();
            const monthStr = d.toLocaleString('default', { month: 'short' }).toUpperCase();

            const isCancelled = e.status === 'CANCELLED';

            return (
              <div
                key={e.id}
                className={`ui-card event-card${isCancelled ? ' event-card-cancelled' : ''}`}
                style={{ display: 'flex', flexDirection: 'column', padding: 0, overflow: 'hidden' }}
              >
                {isCancelled && (
                  <div className="event-cancelled-banner">
                    This event has been cancelled.
                  </div>
                )}
                {e.images && e.images.length > 0 && (
                  <div style={{ width: '100%', height: '160px', overflow: 'hidden', position: 'relative' }}>
                    <img
                      src={e.images[0].url}
                      alt={e.name}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        filter: isCancelled ? 'grayscale(35%)' : undefined,
                        opacity: isCancelled ? 0.85 : 1,
                      }}
                    />
                  </div>
                )}
                <div style={{ display: 'flex', padding: '16px' }}>
                  <div className="event-date">
                    <b>{dateStr}</b>
                    <span>{monthStr}</span>
                  </div>
                  <div className="event-details">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <h3 style={isCancelled ? { margin: 0, textDecoration: 'line-through', opacity: 0.8 } : undefined}>
                        {e.name}
                      </h3>
                      {isCancelled && <span className="event-cancelled-badge">Cancelled</span>}
                    </div>
                  <p>
                    {e.location || 'No location specified'}
                    {e.category && ` • ${e.category}`}
                  </p>
                  {e.organizerClub && (
                    <p style={{ marginTop: '4px', fontSize: '13px', fontWeight: 500, color: 'var(--primary)' }}>
                      By {e.organizerClub.name}
                    </p>
                  )}
                  {e.shortDescription && (
                    <p style={{ marginTop: '8px', fontSize: '14px', color: '#666' }}>
                      {e.shortDescription}
                    </p>
                  )}
                  <div style={{ marginTop: '12px' }}>
                    <Link
                      href={`/campus/events/${e.id}`}
                      className="btn-small"
                      style={{
                        display: 'inline-block',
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
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
