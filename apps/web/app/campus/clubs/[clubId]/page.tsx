'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { getClub, joinClub, leaveClub, ClubDetail } from '../../../../lib/api/clubs';
import { CampuslyAvatar } from '../../../components/campusly-avatar';

export default function ClubDetailPage({ params }: { params: Promise<{ clubId: string }> }) {
  const resolvedParams = use(params);
  const clubId = resolvedParams.clubId;
  const [club, setClub] = useState<ClubDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  
  // Note: we would fetch user session to check membership accurately, 
  // but for simplicity in v1 we can just track local state if we join
  const [isMember, setIsMember] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const data = await getClub(clubId);
        setClub(data);
        // Normally check membership status here
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [clubId]);

  const handleJoin = async () => {
    setJoining(true);
    try {
      if (isMember) {
        await leaveClub(clubId);
        setIsMember(false);
        setClub((prev: ClubDetail | null) => prev ? { ...prev, _count: { ...prev._count!, members: prev._count!.members - 1 } } : prev);
      } else {
        await joinClub(clubId);
        setIsMember(true);
        setClub((prev: ClubDetail | null) => prev ? { ...prev, _count: { ...prev._count!, members: prev._count!.members + 1 } } : prev);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setJoining(false);
    }
  };

  if (loading) return <div className="p-12 text-center animate-pulse">Loading club details...</div>;
  if (!club) return <div className="p-12 text-center text-red-500">Club not found</div>;

  return (
    <div className="max-w-4xl mx-auto pb-12">
      {/* Cover */}
      <div className="w-full h-48 md:h-64 bg-muted relative">
        {club.coverId ? (
          <img src={club.coverId} alt="Cover" className="object-cover w-full h-full" />
        ) : (
          <div className="w-full h-full bg-gradient-to-r from-blue-600/30 to-purple-600/30" />
        )}
      </div>

      <div className="px-4 sm:px-6 relative">
        {/* Header content */}
        <div className="flex flex-col md:flex-row md:items-end justify-between -mt-16 md:-mt-20 gap-4 mb-8">
          <div className="flex items-end gap-4">
            <div className="w-32 h-32 md:w-56 md:h-56 shrink-0 rounded-xl bg-background border-4 border-background shadow-lg overflow-hidden flex items-center justify-center relative z-10">
              {club.logoId ? (
                <img src={club.logoId} alt="Logo" className="w-full h-full object-contain p-2" />
              ) : (
                <span className="text-4xl md:text-5xl font-bold text-muted-foreground">{club.name.substring(0, 2).toUpperCase()}</span>
              )}
            </div>
            <div className="pb-2">
              <h1 className="text-2xl md:text-3xl font-bold">{club.name}</h1>
              <p className="text-primary font-medium">{club.category}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3 md:pb-2">
            <button
              onClick={handleJoin}
              disabled={joining}
              className={`px-6 py-2 rounded-md font-medium transition-colors ${
                isMember 
                  ? 'bg-secondary text-secondary-foreground hover:bg-secondary/80' 
                  : 'bg-primary text-primary-foreground hover:bg-primary/90'
              }`}
            >
              {joining ? 'Wait...' : isMember ? 'Leave Club' : 'Join Club'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Main Info */}
          <div className="md:col-span-2 space-y-8">
            <section className="ui-card">
              <h2 className="text-xl font-semibold mb-3">About the Club</h2>
              <p className="text-lg text-muted-foreground mb-4">{club.shortDescription}</p>
              <div className="whitespace-pre-wrap text-sm leading-relaxed text-card-foreground/90">
                {club.description}
              </div>
            </section>

            <section className="ui-card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">Upcoming Events</h2>
              </div>
              {club.events.length === 0 ? (
                <div className="p-8 text-center border rounded-xl border-dashed">
                  <p className="text-muted-foreground">No upcoming events listed.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {club.events.map((event: any) => {
                    const isCancelled = event.status === 'CANCELLED';
                    return (
                      <Link
                        key={event.id}
                        href={`/campus/events/${event.id}`}
                        className={`block p-4 border rounded-xl hover:bg-muted/50 transition-colors${isCancelled ? ' event-card-cancelled' : ''}`}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <h3
                            className="font-semibold text-lg"
                            style={isCancelled ? { textDecoration: 'line-through', opacity: 0.8 } : undefined}
                          >
                            {event.name}
                          </h3>
                          {isCancelled && <span className="event-cancelled-badge">Cancelled</span>}
                        </div>
                        <div className="text-sm text-muted-foreground mt-2 flex flex-wrap gap-4">
                          <span>🗓 {new Date(event.startTime).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })}</span>
                          {event.location && <span>📍 {event.location}</span>}
                          {isCancelled && <span style={{ color: '#c62828', fontWeight: 600 }}>This event has been cancelled.</span>}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </section>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="p-5 border rounded-xl bg-card ui-card">
              <h3 className="font-semibold mb-4">Details</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Members</span>
                  <span className="font-medium">{club._count?.members || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Events</span>
                  <span className="font-medium">{club._count?.events || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Created</span>
                  <span className="font-medium">{new Date(club.createdAt).toLocaleString('en-US', { month: 'short', year: 'numeric' })}</span>
                </div>
              </div>
            </div>

            <div className="p-5 border rounded-xl bg-card ui-card">
              <h3 className="font-semibold mb-4">Contact</h3>
              <Link href={`/campus/profile/${club.owner.id}`} className="flex items-center gap-3 hover:opacity-80 transition-opacity">
                <CampuslyAvatar
                  config={club.owner.profile?.avatarConfig as any}
                  size={40}
                />
                <div>
                  <p className="font-medium text-sm">{club.owner.profile?.displayName || 'Unknown'}</p>
                  <p className="text-xs text-muted-foreground">Listed by</p>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
