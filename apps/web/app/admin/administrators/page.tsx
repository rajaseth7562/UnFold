'use client';

import { useEffect, useState, useCallback } from 'react';

type User = {
  id: string;
  email: string;
  status: string;
  role: string;
  createdAt: string;
  profile?: { displayName: string };
  collegeVerification?: { status: string; college: { shortName: string; officialName: string } };
};

export default function AdminUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/v1/admin/users?role=ADMIN&search=${encodeURIComponent(search)}`,
      );
      if (res.ok) {
        const { data } = await res.json();
        setUsers(data);
      }
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  }, [search]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleAction = async (id: string, action: string) => {
    if (!confirm(`Are you sure you want to ${action} this user?`)) return;
    try {
      const res = await fetch(`/api/v1/admin/users/${id}/${action}`, { method: 'PATCH' });
      if (res.ok) {
        fetchUsers();
      } else {
        alert('Action failed');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRoleChange = async (id: string, newRole: string) => {
    if (!confirm(`Are you sure you want to change this user's role to ${newRole}?`)) return;
    try {
      const res = await fetch(`/api/v1/admin/users/${id}/role?role=${newRole}`, {
        method: 'PATCH',
      });
      if (res.ok) {
        fetchUsers();
      } else {
        const err = await res.json().catch(() => null);
        alert(`Failed: ${err?.message || 'Unknown error'}`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 700, margin: '0 0 8px 0' }}>Administrators</h1>
        <p style={{ color: '#888', margin: 0 }}>View and manage platform administrators.</p>
      </div>

      <div style={{ display: 'flex', gap: '12px' }}>
        <input
          type="text"
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && fetchUsers()}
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
          onClick={fetchUsers}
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
        <div style={{ color: '#888' }}>Loading users...</div>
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
                <th style={{ padding: '16px', fontWeight: 500, color: '#888' }}>Name</th>
                <th style={{ padding: '16px', fontWeight: 500, color: '#888' }}>Email</th>
                <th style={{ padding: '16px', fontWeight: 500, color: '#888' }}>College</th>
                <th style={{ padding: '16px', fontWeight: 500, color: '#888' }}>Role</th>
                <th style={{ padding: '16px', fontWeight: 500, color: '#888' }}>Status</th>
                <th style={{ padding: '16px', fontWeight: 500, color: '#888' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} style={{ borderBottom: '1px solid #222' }}>
                  <td style={{ padding: '16px' }}>{user.profile?.displayName || 'Unknown'}</td>
                  <td style={{ padding: '16px', color: '#888' }}>{user.email}</td>
                  <td style={{ padding: '16px' }}>
                    {user.collegeVerification?.status === 'VERIFIED' ? (
                      user.collegeVerification.college.shortName ||
                      user.collegeVerification.college.officialName
                    ) : (
                      <span style={{ color: '#666' }}>Unverified</span>
                    )}
                  </td>
                  <td style={{ padding: '16px' }}>
                    <span
                      style={{
                        padding: '4px 8px',
                        borderRadius: '4px',
                        fontSize: '0.8rem',
                        background: user.role === 'ADMIN' ? '#4338ca' : '#1f2937',
                        color: user.role === 'ADMIN' ? '#818cf8' : '#9ca3af',
                      }}
                    >
                      {user.role}
                    </span>
                  </td>
                  <td style={{ padding: '16px' }}>
                    <span
                      style={{
                        padding: '4px 8px',
                        borderRadius: '4px',
                        fontSize: '0.8rem',
                        background: user.status === 'ACTIVE' ? '#064e3b' : '#7f1d1d',
                        color: user.status === 'ACTIVE' ? '#34d399' : '#f87171',
                      }}
                    >
                      {user.status}
                    </span>
                  </td>
                  <td style={{ padding: '16px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {user.status === 'ACTIVE' ? (
                      <button
                        onClick={() => handleAction(user.id, 'suspend')}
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
                        onClick={() => handleAction(user.id, 'unsuspend')}
                        style={{
                          padding: '6px 12px',
                          background: '#064e3b',
                          border: 'none',
                          color: '#fff',
                          borderRadius: '4px',
                          cursor: 'pointer',
                        }}
                      >
                        Unsuspend
                      </button>
                    )}
                    <button
                      onClick={() => handleAction(user.id, 'ban')}
                      style={{
                        padding: '6px 12px',
                        background: '#111',
                        border: '1px solid #333',
                        color: '#f87171',
                        borderRadius: '4px',
                        cursor: 'pointer',
                      }}
                    >
                      Ban
                    </button>

                    {user.role === 'ADMIN' ? (
                      <button
                        onClick={() => handleRoleChange(user.id, 'MEMBER')}
                        style={{
                          padding: '6px 12px',
                          background: '#111',
                          border: '1px solid #333',
                          color: '#818cf8',
                          borderRadius: '4px',
                          cursor: 'pointer',
                        }}
                      >
                        Demote
                      </button>
                    ) : (
                      <button
                        onClick={() => handleRoleChange(user.id, 'ADMIN')}
                        style={{
                          padding: '6px 12px',
                          background: '#4338ca',
                          border: 'none',
                          color: '#fff',
                          borderRadius: '4px',
                          cursor: 'pointer',
                        }}
                      >
                        Make Admin
                      </button>
                    )}

                    {user.collegeVerification?.status === 'VERIFIED' && (
                      <button
                        onClick={() => handleAction(user.id, 'revoke-verification')}
                        style={{
                          padding: '6px 12px',
                          background: '#111',
                          border: '1px solid #333',
                          color: '#fbbf24',
                          borderRadius: '4px',
                          cursor: 'pointer',
                        }}
                      >
                        Revoke
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {users.length === 0 && (
            <div style={{ padding: '32px', textAlign: 'center', color: '#888' }}>
              No users found.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
