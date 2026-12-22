'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

const api = process.env.NEXT_PUBLIC_API_BASE_URL ?? '/api/v1';

interface CampusEvent {
  id: string;
  name: string;
  description?: string | null;
  startTime?: string | null;
  location?: string | null;
  status?: string;
  college?: { officialName: string; shortName?: string | null } | null;
}

export default function DiscoverEvents({ query }: { query: string }) {
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const fetchEvents = async () => {
      setLoading(true);
      setError(null);
      try {
        const url = new URL(`${api}/discover/events`, window.location.origin);
        if (query) url.searchParams.set('q', query);

        const res = await fetch(url.toString(), { credentials: 'include' });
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
    return () => {
      active = false;
    };
  }, [query]);

  if (loading) return <div>Loading events...</div>;
  if (error) return <div>Error: {error}</div>;
  if (events.length === 0) return <div>No events found.</div>;

  return (
    <div className="card-row">
      {events.map((e) => {
        const d = e.startTime ? new Date(e.startTime) : null;
        const dateStr = d ? d.getDate().toString() : '--';
        const monthStr = d ? d.toLocaleString('default', { month: 'short' }).toUpperCase() : 'TBD';

        const isCancelled = e.status === 'CANCELLED';

        return (
          <div
            key={e.id}
            className={`ui-card event-card${isCancelled ? ' event-card-cancelled' : ''}`}
          >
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
                {isCancelled
                  ? 'This event has been cancelled.'
                  : `${e.location || 'No location specified'}${e.college ? ` • ${e.college.shortName || e.college.officialName}` : ''}`}
              </p>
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
        );
      })}
    </div>
  );
}
