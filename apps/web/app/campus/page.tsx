'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CampuslyAvatar, AvatarConfig } from '../components/campusly-avatar';
import { PhotoPreview } from '../components/photo-preview';

const api = process.env.NEXT_PUBLIC_API_BASE_URL ?? '/api/v1';

type Profile = {
  displayName: string | null;
  profilePhotoId: string | null;
  avatarConfig: AvatarConfig | null;
  college: { name: string | null; isVerified: boolean };
  completion: { percentage: number };
};

interface Person {
  id: string;
  displayName?: string | null;
  profilePhotoId?: string | null;
  avatarConfig?: AvatarConfig | null;
  bio?: string | null;
  interests?: string[];
  courseProgram?: string | null;
  academicYear?: number | null;
  college?: { officialName: string; shortName?: string | null } | null;
  connectionStatus?: 'NONE' | 'PENDING_SENT' | 'PENDING_RECEIVED' | 'CONNECTED';
}

const MOCK_CLUBS = [
  { id: 1, icon: '📸', title: 'Photography Club', members: 120 },
  { id: 2, icon: '💻', title: 'Coding Society', members: 340 },
  { id: 3, icon: '🎸', title: 'Music & Arts', members: 85 },
];

interface CampusEvent {
  id: string;
  name: string;
  startTime: string;
  location?: string | null;
  status?: string;
  _count?: { participations: number };
}

export default function CampusHomePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [upcomingEvents, setUpcomingEvents] = useState<CampusEvent[]>([]);
  const [discoverPeople, setDiscoverPeople] = useState<Person[]>([]);
  const [peopleLoading, setPeopleLoading] = useState(true);
  const [peopleError, setPeopleError] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        const session = await fetch(`${api}/auth/me`, { credentials: 'include' });
        if (session.status === 401) {
          router.replace('/login');
          return;
        }
        if (!session.ok) throw new Error('Unable to verify your session.');

        const response = await fetch(`${api}/profile`, { credentials: 'include' });
        if (response.status === 401) {
          router.replace('/login');
          return;
        }
        if (!response.ok) throw new Error('Unable to load your profile.');
        setProfile((await response.json()).data);

        // Fetch upcoming events (includes upcoming cancelled ones; past events are excluded by API)
        try {
          const eventsRes = await fetch(`${api}/events?limit=3`, { credentials: 'include' });
          if (eventsRes.ok) {
            const eventsData = await eventsRes.json();
            setUpcomingEvents(eventsData.data.slice(0, 3) || []);
          }
        } catch (e) {
          console.error('Failed to fetch upcoming events', e);
        }

        // Fetch discover people
        try {
          const peopleRes = await fetch(`${api}/discover/people?limit=4`, { credentials: 'include' });
          if (peopleRes.ok) {
            const peopleData = await peopleRes.json();
            setDiscoverPeople(peopleData.data || []);
          } else {
            setPeopleError('Failed to load people');
          }
        } catch (e) {
          console.error('Failed to fetch discover people', e);
          setPeopleError('Failed to load people');
        } finally {
          setPeopleLoading(false);
        }
      } finally {
        setLoading(false);
      }
    })();
  }, [router]);

  if (loading) return <p>Loading your Unfold feed…</p>;
  if (!profile) return <p>Redirecting to login…</p>;

  const initial = profile.displayName?.slice(0, 1).toUpperCase() ?? 'U';

  return (
    <div className="home-dashboard">
      <div className="section-header">
        <h2>Home</h2>
      </div>

      {/* Welcome / Status Card */}
      <section
        className="ui-card"
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
      >
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          {profile.avatarConfig ? (
            <CampuslyAvatar config={profile.avatarConfig} size={54} />
          ) : profile.profilePhotoId && !profile.profilePhotoId.startsWith('AVATAR_') ? (
            <PhotoPreview
              src={profile.profilePhotoId}
              alt="Profile"
              className="profile-avatar-img large"
              style={{ width: '54px', height: '54px' }}
            />
          ) : (
            <span
              className="profile-avatar large"
              style={{ width: '54px', height: '54px', fontSize: '24px' }}
            >
              {initial}
            </span>
          )}
          <div>
            <h3 style={{ margin: '0 0 4px', fontSize: '18px' }}>
              Welcome back, {profile.displayName || 'friend'}
            </h3>
            {profile.college.isVerified ? (
              <p style={{ margin: 0, color: 'var(--muted)', fontSize: '14px' }}>
                {profile.college.name} • Profile {profile.completion.percentage}% complete
              </p>
            ) : (
              <p style={{ margin: 0, color: '#8c6200', fontSize: '14px', fontWeight: '600' }}>
                Your campus email is unverified.
              </p>
            )}
          </div>
        </div>
        <Link href="/campus/profile" className="btn-small">
          View Profile
        </Link>
      </section>

      {/* Discover People Section */}
      <section>
        <div className="section-header">
          <h2>Discover People</h2>
          <Link href="/campus/discover">View all</Link>
        </div>
        
        {peopleLoading ? (
          <p style={{ color: 'var(--muted)', fontSize: '14px' }}>Loading people...</p>
        ) : peopleError ? (
          <p style={{ color: 'var(--muted)', fontSize: '14px' }}>{peopleError}</p>
        ) : discoverPeople.length === 0 ? (
          <div className="ui-card" style={{ textAlign: 'center', padding: '24px' }}>
            <p style={{ margin: '0 0 12px', fontWeight: '500' }}>No new people to discover</p>
            <Link href="/campus/discover" className="btn-small">Check Discover to explore more students</Link>
          </div>
        ) : (
          <div className="card-row">
            {discoverPeople.map((p) => {
              const initial = p.displayName?.slice(0, 1).toUpperCase() ?? 'U';
              return (
                <div key={p.id} className="ui-card user-card">
                  <Link href={`/campus/profile/${p.id}`} style={{ textDecoration: 'none', color: 'inherit', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    {p.avatarConfig ? (
                      <CampuslyAvatar config={p.avatarConfig as AvatarConfig} size={64} />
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
                      <h3 style={{ margin: '8px 0 4px', textAlign: 'center' }}>{p.displayName || 'Unknown'}</h3>
                      <p style={{ margin: '0', fontSize: '14px', color: 'var(--muted)', textAlign: 'center' }}>
                        {p.courseProgram && p.academicYear
                          ? `${p.courseProgram}, Year ${p.academicYear}`
                          : p.courseProgram || (p.academicYear ? `Year ${p.academicYear}` : '')}
                      </p>
                    </div>
                  </Link>
                  <div style={{ marginTop: '12px', display: 'flex', gap: '8px', flexWrap: 'wrap', width: '100%' }}>
                    {p.connectionStatus === 'NONE' && (
                      <button
                        className="btn-small btn-primary"
                        style={{ width: '100%' }}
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
                              setDiscoverPeople(
                                discoverPeople.map((person) =>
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
                        style={{ width: '100%', opacity: 0.8 }}
                        onClick={async (e) => {
                          const btn = e.currentTarget;
                          btn.disabled = true;
                          try {
                            const res = await fetch(`${api}/connections/request/${p.id}`, {
                              method: 'DELETE',
                              credentials: 'include',
                            });
                            if (res.ok) {
                              setDiscoverPeople(
                                discoverPeople.map((person) =>
                                  person.id === p.id ? { ...person, connectionStatus: 'NONE' } : person,
                                ),
                              );
                            }
                          } finally {
                            btn.disabled = false;
                          }
                        }}
                      >
                        Requested
                      </button>
                    )}
                    {p.connectionStatus === 'PENDING_RECEIVED' && (
                      <Link
                        href="/campus/connections"
                        className="btn-small btn-primary"
                        style={{ width: '100%', textAlign: 'center' }}
                      >
                        Respond
                      </Link>
                    )}
                    {p.connectionStatus === 'CONNECTED' && (
                      <Link
                        href={`/campus/messages/${p.id}`}
                        className="btn-small"
                        style={{ width: '100%', textAlign: 'center', background: '#eee' }}
                      >
                        Message
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Upcoming Events Section */}
      <section>
        <div className="section-header">
          <h2>Upcoming Campus Events</h2>
          <Link href="/campus/events">See calendar</Link>
        </div>
        <div className="card-row">
          {upcomingEvents.length === 0 ? (
            <p>No upcoming events.</p>
          ) : (
            upcomingEvents.map((e) => {
              const d = new Date(e.startTime);
              const dateStr = d.getDate().toString();
              const monthStr = d.toLocaleString('default', { month: 'short' }).toUpperCase();
              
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
                        : `${e.location || 'TBD'} • ${e._count?.participations || 0} going`}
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
                        Details
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Clubs & Communities Section */}
      <section>
        <div className="section-header">
          <h2>Clubs & Communities</h2>
          <Link href="/campus/clubs">Explore all</Link>
        </div>
        <div className="card-row">
          {MOCK_CLUBS.map((c) => (
            <div key={c.id} className="ui-card club-card">
              <div className="club-icon">{c.icon}</div>
              <div className="club-details">
                <h3>{c.title}</h3>
                <p>{c.members} members</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
