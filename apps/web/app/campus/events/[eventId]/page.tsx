'use client';

import { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const api = process.env.NEXT_PUBLIC_API_BASE_URL ?? '/api/v1';

interface EventParticipant {
  status: string;
  user: {
    id: string;
    displayName: string;
  };
}

interface CampusEvent {
  id: string;
  name: string;
  description?: string | null;
  shortDescription?: string | null;
  startTime: string;
  endTime?: string | null;
  location?: string | null;
  category?: string;
  organizerName?: string | null;
  organizerClubId?: string | null;
  organizerClub?: { id: string; name: string } | null;
  images?: { url: string; order: number }[];
  status: string;
  creatorId: string;
  creator?: { id: string; profile?: { displayName?: string } };
  userParticipation?: { status: string } | null;
  _count?: { participations: number };
}

export default function EventDetailsPage({ params }: { params: Promise<{ eventId: string }> }) {
  const resolvedParams = use(params);
  const [event, setEvent] = useState<CampusEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [participating, setParticipating] = useState(false);
  const router = useRouter();

  const fetchEvent = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${api}/events/${resolvedParams.eventId}`, { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch event');
      const data = await res.json();
      setEvent(data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvent();
  }, [resolvedParams.eventId]);

  const handleParticipation = async (status: string) => {
    setParticipating(true);
    try {
      const res = await fetch(`${api}/events/${resolvedParams.eventId}/participation`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to update participation');
      await fetchEvent();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setParticipating(false);
    }
  };

  const removeParticipation = async () => {
    setParticipating(true);
    try {
      const res = await fetch(`${api}/events/${resolvedParams.eventId}/participation`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to remove participation');
      await fetchEvent();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setParticipating(false);
    }
  };

  if (loading) return <div>Loading event...</div>;
  if (error) return <div className="error-text">Error: {error}</div>;
  if (!event) return <div>Event not found.</div>;

  const d = new Date(event.startTime);
  const dateStr = d.toLocaleString();

  return (
    <div className="home-dashboard">
      <div className="section-header">
        <Link href="/campus/events" className="btn-small" style={{ marginBottom: '16px', display: 'inline-block' }}>
          &larr; Back to Events
        </Link>
        <h2>{event.name}</h2>
      </div>

      <div className="ui-card">
        {event.status === 'CANCELLED' && (
          <div style={{ background: '#ffebee', color: '#c62828', padding: '12px', borderRadius: '8px', marginBottom: '16px', fontWeight: 'bold' }}>
            This event has been cancelled.
          </div>
        )}

        {event.images && event.images.length > 0 && (
          <div style={{ marginBottom: '24px' }}>
            {event.images.length === 1 ? (
              <img 
                src={event.images[0].url} 
                alt="Event hero" 
                style={{ width: '100%', maxHeight: '400px', objectFit: 'cover', borderRadius: '12px' }} 
              />
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                {event.images.map((img, idx) => (
                  <img 
                    key={idx}
                    src={img.url} 
                    alt={`Event image ${idx + 1}`} 
                    style={{ width: '100%', height: '200px', objectFit: 'cover', borderRadius: '8px', cursor: 'pointer' }}
                    onClick={() => window.open(img.url, '_blank')}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <div>
            <p><strong>Date & Time:</strong> {dateStr}</p>
            <p><strong>Location:</strong> {event.location || 'TBD'}</p>
            <p><strong>Category:</strong> {event.category}</p>
            <p>
              <strong>Organizer:</strong>{' '}
              {event.organizerClub ? (
                <Link href={`/campus/clubs/${event.organizerClub.id}`} className="text-primary hover:underline">
                  {event.organizerClub.name}
                </Link>
              ) : (
                event.organizerName || event.creator?.profile?.displayName || 'Unknown'
              )}
            </p>
            <p><strong>Listed by:</strong> {event.creator?.profile?.displayName || 'Unknown'}</p>
            <p style={{ marginTop: '16px' }}>{event.description || event.shortDescription}</p>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: '200px' }}>
            <div style={{ background: '#f5f5f5', padding: '12px', borderRadius: '8px', textAlign: 'center' }}>
              <strong>{event._count?.participations || 0}</strong> participants
            </div>
            
            {event.status !== 'CANCELLED' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '16px' }}>
                <button 
                  className={`btn-small ${event.userParticipation?.status === 'GOING' ? 'active' : ''}`}
                  style={event.userParticipation?.status === 'GOING' ? { background: 'var(--brand)', color: 'white' } : {}}
                  onClick={() => handleParticipation('GOING')}
                  disabled={participating}
                >
                  {event.userParticipation?.status === 'GOING' ? '✓ Going' : 'Going'}
                </button>
                <button 
                  className={`btn-small ${event.userParticipation?.status === 'INTERESTED' ? 'active' : ''}`}
                  style={event.userParticipation?.status === 'INTERESTED' ? { background: 'var(--brand)', color: 'white' } : {}}
                  onClick={() => handleParticipation('INTERESTED')}
                  disabled={participating}
                >
                  {event.userParticipation?.status === 'INTERESTED' ? '✓ Interested' : 'Interested'}
                </button>

                {event.userParticipation && (
                  <button 
                    className="btn-small" 
                    style={{ background: '#f5f5f5', color: '#666', border: '1px solid #ccc' }}
                    onClick={removeParticipation}
                    disabled={participating}
                  >
                    Remove Participation
                  </button>
                )}
              </div>
            )}
            
            {/* If current user is creator, allow edit */}
            {/* Ideally we check against a context user ID, but in this simple UI we assume backend guards */}
            <div style={{ marginTop: '24px' }}>
              <button 
                className="btn-small" 
                style={{ width: '100%', background: '#eee' }}
                onClick={() => router.push(`/campus/events/${event.id}/edit`)}
              >
                Manage Event
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
