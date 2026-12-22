'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CampuslyAvatar } from '../../components/campusly-avatar';
import { PhotoPreview } from '../../components/photo-preview';
import {
  getIncomingRequests,
  getConnections,
  acceptConnectionRequest,
  declineConnectionRequest,
  removeConnection,
} from '../../../lib/api/connections';

interface Person {
  id: string;
  profile: {
    displayName: string | null;
    profilePhotoId: string | null;
    avatarConfig: Record<string, unknown> | null;
    courseProgram: string | null;
    academicYear: number | null;
  };
  collegeVerification: {
    status: string;
    college: { officialName: string } | null;
  } | null;
}

interface Request {
  id: string;
  sender: Person;
  createdAt: string;
}

interface Connection {
  id: string;
  user: Person;
  connectedAt: string;
}

export default function ConnectionsPage() {
  const [requests, setRequests] = useState<Request[]>([]);
  const [connections, setConnections] = useState<Connection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const loadData = async () => {
    try {
      const [reqRes, connRes] = await Promise.all([getIncomingRequests(), getConnections()]);
      setRequests(reqRes.data || []);
      setConnections(connRes.data || []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An error occurred loading connections.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAccept = async (requestId: string) => {
    setActionLoading(requestId);
    try {
      await acceptConnectionRequest(requestId);
      await loadData();
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(null);
    }
  };

  const handleDecline = async (requestId: string) => {
    setActionLoading(requestId);
    try {
      await declineConnectionRequest(requestId);
      await loadData();
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(null);
    }
  };

  const handleRemove = async (userId: string) => {
    setActionLoading(userId);
    try {
      await removeConnection(userId);
      await loadData();
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(null);
    }
  };

  if (loading)
    return (
      <div className="home-dashboard">
        <p>Loading connections...</p>
      </div>
    );
  if (error)
    return (
      <div className="home-dashboard">
        <p>Error: {error}</p>
      </div>
    );

  return (
    <div className="home-dashboard">
      <div className="section-header">
        <h1>Connections</h1>
      </div>

      <section style={{ marginBottom: '40px' }}>
        <h2>Connection Requests</h2>
        {requests.length === 0 ? (
          <div className="ui-card empty-state">
            <p>No connection requests yet.</p>
          </div>
        ) : (
          <div className="card-row">
            {requests.map((req) => {
              const p = req.sender;
              const initial = p.profile?.displayName?.slice(0, 1).toUpperCase() ?? 'U';
              return (
                <div key={req.id} className="ui-card user-card">
                  {p.profile?.avatarConfig ? (
                    <CampuslyAvatar config={p.profile.avatarConfig} size={64} />
                  ) : p.profile?.profilePhotoId &&
                    !p.profile.profilePhotoId.startsWith('AVATAR_') ? (
                    <PhotoPreview
                      src={p.profile.profilePhotoId}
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
                    <h3 style={{ margin: '8px 0 4px' }}>{p.profile?.displayName || 'Unknown'}</h3>
                    <p style={{ margin: '0', fontSize: '14px', color: 'var(--muted)' }}>
                      {p.profile?.courseProgram && p.profile?.academicYear
                        ? `${p.profile.courseProgram}, Year ${p.profile.academicYear}`
                        : p.profile?.courseProgram ||
                          `Year ${p.profile?.academicYear || 'Unknown'}`}
                    </p>
                    {p.collegeVerification?.college && (
                      <p style={{ margin: '4px 0 0', fontSize: '12px', color: 'var(--brand)' }}>
                        {p.collegeVerification.college.officialName}
                      </p>
                    )}
                  </div>
                  <div style={{ marginTop: '16px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button
                      className="btn-small btn-primary"
                      style={{ flex: 1 }}
                      disabled={actionLoading === req.id}
                      onClick={() => handleAccept(req.id)}
                    >
                      Accept
                    </button>
                    <button
                      className="btn-small"
                      style={{ flex: 1 }}
                      disabled={actionLoading === req.id}
                      onClick={() => handleDecline(req.id)}
                    >
                      Decline
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section>
        <h2>Your Connections</h2>
        {connections.length === 0 ? (
          <div className="ui-card empty-state">
            <p>
              You haven&apos;t connected with anyone yet. Discover people from your campus to get
              started.
            </p>
          </div>
        ) : (
          <div className="card-row">
            {connections.map((conn) => {
              const p = conn.user;
              const initial = p.profile?.displayName?.slice(0, 1).toUpperCase() ?? 'U';
              return (
                <div key={conn.id} className="ui-card user-card">
                  {p.profile?.avatarConfig ? (
                    <CampuslyAvatar config={p.profile.avatarConfig} size={64} />
                  ) : p.profile?.profilePhotoId &&
                    !p.profile.profilePhotoId.startsWith('AVATAR_') ? (
                    <PhotoPreview
                      src={p.profile.profilePhotoId}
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
                    <h3 style={{ margin: '8px 0 4px' }}>{p.profile?.displayName || 'Unknown'}</h3>
                    <p style={{ margin: '0', fontSize: '14px', color: 'var(--muted)' }}>
                      {p.profile?.courseProgram && p.profile?.academicYear
                        ? `${p.profile.courseProgram}, Year ${p.profile.academicYear}`
                        : p.profile?.courseProgram ||
                          `Year ${p.profile?.academicYear || 'Unknown'}`}
                    </p>
                  </div>
                  <div style={{ marginTop: '16px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <Link
                      href={`/campus/messages/${p.id}`}
                      className="btn-small btn-primary"
                      style={{ flex: 1, textAlign: 'center' }}
                    >
                      Message
                    </Link>
                    <Link
                      href={`/campus/profile/${p.id}`}
                      className="btn-small"
                      style={{ flex: 1, textAlign: 'center' }}
                    >
                      Profile
                    </Link>
                    <button
                      className="btn-small"
                      style={{ flex: 1 }}
                      disabled={actionLoading === p.id}
                      onClick={() => handleRemove(p.id)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
