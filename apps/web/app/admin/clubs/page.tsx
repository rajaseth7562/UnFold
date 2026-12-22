'use client';

import { useEffect, useState, useCallback } from 'react';

type Club = {
  id: string;
  name: string;
  status: string;
  createdAt: string;
  creator: { email: string; profile?: { displayName: string } };
  college: { shortName: string; officialName: string };
};

export default function Adminclubs() {
  const [clubs, setclubs] = useState<Club[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchclubs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/v1/admin/clubs?search=${encodeURIComponent(search)}`);
      if (res.ok) {
        const { data } = await res.json();
        setclubs(data);
      }
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  }, [search]);

  useEffect(() => {
    fetchclubs();
  }, [fetchclubs]);

  const handleStatusChange = async (id: string, newStatus: string) => {
    if (!confirm(`Are you sure you want to change this Club's status to ${newStatus}?`))
      return;
    try {
      const res = await fetch(`/api/v1/admin/clubs/${id}/status?status=${newStatus}`, {
        method: 'PATCH',
      });
      if (res.ok) {
        fetchclubs();
      } else {
        alert('Action failed');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(`Are you sure you want to DELETE this Club? This action cannot be undone.`))
      return;
    try {
      const res = await fetch(`/api/v1/admin/clubs/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchclubs();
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
          clubs Management
        </h1>
        <p style={{ color: '#888', margin: 0 }}>
          View and moderate platform clubs and clubs.
        </p>
      </div>

      <div style={{ display: 'flex', gap: '12px' }}>
        <input
          type="text"
          placeholder="Search clubs..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && fetchclubs()}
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
          onClick={fetchclubs}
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
        <div style={{ color: '#888' }}>Loading clubs...</div>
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
                <th style={{ padding: '16px', fontWeight: 500, color: '#888' }}>Club Name</th>
                <th style={{ padding: '16px', fontWeight: 500, color: '#888' }}>Creator</th>
                <th style={{ padding: '16px', fontWeight: 500, color: '#888' }}>College</th>
                <th style={{ padding: '16px', fontWeight: 500, color: '#888' }}>Status</th>
                <th style={{ padding: '16px', fontWeight: 500, color: '#888' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {clubs.map((Club) => (
                <tr key={Club.id} style={{ borderBottom: '1px solid #222' }}>
                  <td style={{ padding: '16px', fontWeight: 500 }}>{Club.name}</td>
                  <td style={{ padding: '16px', color: '#888' }}>
                    {Club.creator.profile?.displayName || Club.creator.email}
                  </td>
                  <td style={{ padding: '16px' }}>
                    {Club.college.shortName || Club.college.officialName}
                  </td>
                  <td style={{ padding: '16px' }}>
                    <span
                      style={{
                        padding: '4px 8px',
                        borderRadius: '4px',
                        fontSize: '0.8rem',
                        background: Club.status === 'ACTIVE' ? '#064e3b' : '#7f1d1d',
                        color: Club.status === 'ACTIVE' ? '#34d399' : '#f87171',
                      }}
                    >
                      {Club.status}
                    </span>
                  </td>
                  <td style={{ padding: '16px', display: 'flex', gap: '8px' }}>
                    {Club.status === 'ACTIVE' ? (
                      <button
                        onClick={() => handleStatusChange(Club.id, 'SUSPENDED')}
                        style={{
                          padding: '6px 12px',
                          background: '#7f1d1d',
                          border: 'none',
                          color: '#fff',
                          borderRadius: '4px',
                          cursor: 'pointer',
                        }}
                      >
                        Suspend
                      </button>
                    ) : (
                      <button
                        onClick={() => handleStatusChange(Club.id, 'ACTIVE')}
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
                      onClick={() => handleDelete(Club.id)}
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
          {clubs.length === 0 && (
            <div style={{ padding: '32px', textAlign: 'center', color: '#888' }}>
              No clubs found.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
