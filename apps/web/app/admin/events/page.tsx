'use client';

import { useEffect, useState, useCallback } from 'react';

type Event = {
  id: string;
  name: string;
  status: string;
  startTime: string;
  createdAt: string;
  creator: { email: string; profile?: { displayName: string } };
  college: { shortName: string; officialName: string };
};

export default function AdminEvents() {
  const [events, setEvents] = useState<Event[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/v1/admin/events?search=${encodeURIComponent(search)}`);
      if (res.ok) {
        const { data } = await res.json();
        setEvents(data);
      }
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  }, [search]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const handleStatusChange = async (id: string, newStatus: string) => {
    if (!confirm(`Are you sure you want to change this event's status to ${newStatus}?`)) return;
    try {
      const res = await fetch(`/api/v1/admin/events/${id}/status?status=${newStatus}`, {
        method: 'PATCH',
      });
      if (res.ok) {
        fetchEvents();
      } else {
        alert('Action failed');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(`Are you sure you want to DELETE this event? This action cannot be undone.`))
      return;
    try {
      const res = await fetch(`/api/v1/admin/events/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchEvents();
      } else {
        alert('Delete failed');
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 700, margin: '0 0 8px 0' }}>
          Events Management
        </h1>
        <p style={{ color: '#888', margin: 0 }}>View and moderate platform events.</p>
      </div>

      <div style={{ display: 'flex', gap: '12px' }}>
        <input
          type="text"
          placeholder="Search events..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && fetchEvents()}
          style={{
            padding: '12px',
            background: '#111',
            border: '1px solid #333',
            color: '#fff',
            borderRadius: '8px',
            width: '300px',
          }}
        />
        <button
          onClick={fetchEvents}
          style={{
            padding: '12px 24px',
            background: '#333',
            border: 'none',
            color: '#fff',
            borderRadius: '8px',
            cursor: 'pointer',
          }}
        >
          Search
        </button>
      </div>

      {loading ? (
        <div style={{ color: '#888' }}>Loading events...</div>
      ) : (
        <div
          style={{
            background: '#111',
            borderRadius: '12px',
            border: '1px solid #333',
            overflow: 'hidden',
          }}
        >
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: '#1a1a1a', borderBottom: '1px solid #333' }}>
                <th style={{ padding: '16px', fontWeight: 500, color: '#888' }}>Event Name</th>
                <th style={{ padding: '16px', fontWeight: 500, color: '#888' }}>Creator</th>
                <th style={{ padding: '16px', fontWeight: 500, color: '#888' }}>College</th>
                <th style={{ padding: '16px', fontWeight: 500, color: '#888' }}>Date</th>
                <th style={{ padding: '16px', fontWeight: 500, color: '#888' }}>Status</th>
                <th style={{ padding: '16px', fontWeight: 500, color: '#888' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {events.map((event) => (
                <tr key={event.id} style={{ borderBottom: '1px solid #222' }}>
                  <td style={{ padding: '16px', fontWeight: 500 }}>{event.name}</td>
                  <td style={{ padding: '16px', color: '#888' }}>
                    {event.creator.profile?.displayName || event.creator.email}
                  </td>
                  <td style={{ padding: '16px' }}>
                    {event.college.shortName || event.college.officialName}
                  </td>
                  <td style={{ padding: '16px', color: '#888' }}>
                    {event.startTime ? new Date(event.startTime).toLocaleDateString() : 'TBD'}
                  </td>
                  <td style={{ padding: '16px' }}>
                    <span
                      style={{
                        padding: '4px 8px',
                        borderRadius: '4px',
                        fontSize: '0.8rem',
                        background: event.status !== 'CANCELLED' ? '#064e3b' : '#7f1d1d',
                        color: event.status !== 'CANCELLED' ? '#34d399' : '#f87171',
                      }}
                    >
                      {event.status}
                    </span>
                  </td>
                  <td style={{ padding: '16px', display: 'flex', gap: '8px' }}>
                    {event.status !== 'CANCELLED' ? (
                      <button
                        onClick={() => handleStatusChange(event.id, 'CANCELLED')}
                        style={{
                          padding: '6px 12px',
                          background: '#7f1d1d',
                          border: 'none',
                          color: '#fff',
                          borderRadius: '4px',
                          cursor: 'pointer',
                        }}
                      >
                        Cancel
                      </button>
                    ) : (
                      <button
                        onClick={() => handleStatusChange(event.id, 'UPCOMING')}
                        style={{
                          padding: '6px 12px',
                          background: '#064e3b',
                          border: 'none',
                          color: '#fff',
                          borderRadius: '4px',
                          cursor: 'pointer',
                        }}
                      >
                        Activate
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(event.id)}
                      style={{
                        padding: '6px 12px',
                        background: '#111',
                        border: '1px solid #333',
                        color: '#f87171',
                        borderRadius: '4px',
                        cursor: 'pointer',
                      }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {events.length === 0 && (
            <div style={{ padding: '32px', textAlign: 'center', color: '#888' }}>
              No events found.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
