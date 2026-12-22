'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

const api = process.env.NEXT_PUBLIC_API_BASE_URL ?? '/api/v1';

export default function EditEventPage({ params }: { params: Promise<{ eventId: string }> }) {
  const resolvedParams = use(params);
  const router = useRouter();
  
  const [formData, setFormData] = useState({
    name: '',
    organizerName: '',
    organizerClubId: '',
    shortDescription: '',
    description: '',
    startTime: '',
    endTime: '',
    location: '',
    category: 'OTHER',
  });
  const [status, setStatus] = useState('UPCOMING');
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [newImages, setNewImages] = useState<File[]>([]);
  const [newPreviewUrls, setNewPreviewUrls] = useState<string[]>([]);
  const [clubs, setClubs] = useState<any[]>([]);

  useEffect(() => {
    fetch(`${api}/clubs`, { cache: 'no-store' })
      .then(res => res.json())
      .then(data => {
        if (data.data) setClubs(data.data);
      })
      .catch(console.error);
  }, []);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      if (existingImages.length + newImages.length + files.length > 4) {
        setError('You can only have up to 4 images total.');
        return;
      }
      setError(null);
      setNewImages((prev) => [...prev, ...files]);
      
      const newPreviews = files.map((file) => URL.createObjectURL(file));
      setNewPreviewUrls((prev) => [...prev, ...newPreviews]);
    }
  };

  const removeExistingImage = (index: number) => {
    setExistingImages((prev) => prev.filter((_, i) => i !== index));
  };

  const removeNewImage = (index: number) => {
    setNewImages((prev) => prev.filter((_, i) => i !== index));
    setNewPreviewUrls((prev) => {
      URL.revokeObjectURL(prev[index]);
      return prev.filter((_, i) => i !== index);
    });
  };

  useEffect(() => {
    let active = true;
    const fetchEvent = async () => {
      try {
        const res = await fetch(`${api}/events/${resolvedParams.eventId}`, { credentials: 'include' });
        if (!res.ok) throw new Error('Failed to fetch event');
        const data = await res.json();
        
        if (active) {
          const e = data.data;
          setFormData({
            name: e.name || '',
            organizerName: e.organizerName || '',
            organizerClubId: e.organizerClubId || '',
            shortDescription: e.shortDescription || '',
            description: e.description || '',
            startTime: e.startTime ? new Date(e.startTime).toISOString().slice(0, 16) : '',
            endTime: e.endTime ? new Date(e.endTime).toISOString().slice(0, 16) : '',
            location: e.location || '',
            category: e.category || 'OTHER',
          });
          if (e.images) {
            setExistingImages(e.images.map((img: { url: string }) => img.url));
          }
          setStatus(e.status);
          setLoading(false);
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'An error occurred');
          setLoading(false);
        }
      }
    };
    fetchEvent();
    return () => { active = false; };
  }, [resolvedParams.eventId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      let uploadedImageUrls: string[] = [];

      if (newImages.length > 0) {
        const formDataImages = new FormData();
        newImages.forEach((file) => {
          formDataImages.append('images', file);
        });

        const imageRes = await fetch(`${api}/events/images`, {
          method: 'POST',
          body: formDataImages,
          credentials: 'include',
        });

        if (!imageRes.ok) {
          const errData = await imageRes.json();
          throw new Error(errData.message || 'Failed to upload images');
        }

        const imageJson = await imageRes.json();
        uploadedImageUrls = imageJson.data.photoUrls;
      }

      const finalImages = [...existingImages, ...uploadedImageUrls];

      const res = await fetch(`${api}/events/${resolvedParams.eventId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          images: finalImages,
          startTime: new Date(formData.startTime).toISOString(),
          endTime: formData.endTime ? new Date(formData.endTime).toISOString() : undefined,
          organizerClubId: formData.organizerClubId || null,
        }),
        credentials: 'include',
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || 'Failed to update event');
      }

      router.push(`/campus/events/${resolvedParams.eventId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setSaving(false);
    }
  };

  const handleCancelEvent = async () => {
    if (!confirm('Are you sure you want to cancel this event? This action cannot be fully undone (it will appear as cancelled).')) {
      return;
    }
    
    setCancelling(true);
    try {
      const res = await fetch(`${api}/events/${resolvedParams.eventId}/cancel`, {
        method: 'POST',
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to cancel event');
      router.push(`/campus/events/${resolvedParams.eventId}`);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <div>Loading event...</div>;
  if (error) return <div className="error-text">Error: {error}</div>;

  return (
    <div className="home-dashboard">
      <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <Link href={`/campus/events/${resolvedParams.eventId}`} className="btn-small" style={{ marginBottom: '16px', display: 'inline-block' }}>
            &larr; Back to Event
          </Link>
          <h2>Manage Event</h2>
        </div>
        
        {status !== 'CANCELLED' && (
          <button 
            className="btn-small" 
            style={{ background: '#ffebee', color: '#c62828', border: '1px solid #ffcdd2' }}
            onClick={handleCancelEvent}
            disabled={cancelling}
          >
            {cancelling ? 'Cancelling...' : 'Cancel Event'}
          </button>
        )}
      </div>

      <div className="ui-card" style={{ maxWidth: '600px' }}>
        {status === 'CANCELLED' ? (
          <div style={{ background: '#ffebee', color: '#c62828', padding: '12px', borderRadius: '8px', marginBottom: '16px', fontWeight: 'bold' }}>
            This event has been cancelled and can no longer be edited.
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label className="form-label">Event Name *</label>
              <input
                type="text"
                required
                className="form-input"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                style={{ width: '100%' }}
              />
            </div>

            <div>
              <label className="form-label">Organizer Name *</label>
              <input
                type="text"
                required
                className="form-input"
                value={formData.organizerName}
                onChange={(e) => setFormData({ ...formData, organizerName: e.target.value })}
                style={{ width: '100%' }}
                placeholder="e.g. NSS NIT Jamshedpur, Coding Club"
              />
            </div>

            <div>
              <label className="form-label">Link to a Club (Optional)</label>
              <select
                className="form-input bg-background"
                value={formData.organizerClubId}
                onChange={(e) => {
                  const clubId = e.target.value;
                  const club = clubs.find(c => c.id === clubId);
                  setFormData(prev => ({ 
                    ...prev, 
                    organizerClubId: clubId,
                    ...(club && (!prev.organizerName || prev.organizerName === 'Unknown') ? { organizerName: club.name } : {})
                  }));
                }}
                style={{ width: '100%' }}
              >
                <option value="">None (Individual / Unlisted Org)</option>
                {clubs.map(club => (
                  <option key={club.id} value={club.id}>{club.name}</option>
                ))}
              </select>
              <p className="text-xs text-muted-foreground mt-1">If selected, the event will appear on the Club's page.</p>
            </div>

            <div>
              <label className="form-label">Event Images (Up to 4)</label>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageSelect}
                className="form-input"
                style={{ width: '100%' }}
                disabled={existingImages.length + newImages.length >= 4}
              />
              
              <div style={{ display: 'flex', gap: '8px', marginTop: '16px', flexWrap: 'wrap' }}>
                {existingImages.map((url, i) => (
                  <div key={`existing-${i}`} style={{ position: 'relative', width: '80px', height: '80px' }}>
                    <img 
                      src={url} 
                      alt={`Existing ${i}`} 
                      style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '4px', opacity: 0.8 }}
                    />
                    <button
                      type="button"
                      onClick={() => removeExistingImage(i)}
                      style={{
                        position: 'absolute', top: '-6px', right: '-6px', 
                        background: 'red', color: 'white', border: 'none', borderRadius: '50%',
                        width: '20px', height: '20px', cursor: 'pointer', fontSize: '12px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                      }}
                    >
                      &times;
                    </button>
                  </div>
                ))}

                {newPreviewUrls.map((url, i) => (
                  <div key={`new-${i}`} style={{ position: 'relative', width: '80px', height: '80px' }}>
                    <img 
                      src={url} 
                      alt={`New Preview ${i}`} 
                      style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '4px' }}
                    />
                    <button
                      type="button"
                      onClick={() => removeNewImage(i)}
                      style={{
                        position: 'absolute', top: '-6px', right: '-6px', 
                        background: 'red', color: 'white', border: 'none', borderRadius: '50%',
                        width: '20px', height: '20px', cursor: 'pointer', fontSize: '12px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                      }}
                    >
                      &times;
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label className="form-label">Short Description</label>
              <input
                type="text"
                className="form-input"
                value={formData.shortDescription}
                onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
                style={{ width: '100%' }}
              />
            </div>

            <div>
              <label className="form-label">Category</label>
              <select
                className="form-input"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                style={{ width: '100%' }}
              >
                <option value="ACADEMIC">Academic</option>
                <option value="TECHNOLOGY">Technology</option>
                <option value="CULTURAL">Cultural</option>
                <option value="SPORTS">Sports</option>
                <option value="CLUB_COMMUNITY">Club/Community</option>
                <option value="WORKSHOP">Workshop</option>
                <option value="COMPETITION">Competition</option>
                <option value="SOCIAL">Social</option>
                <option value="CAREER">Career</option>
                <option value="OTHER">Other</option>
              </select>
            </div>

            <div>
              <label className="form-label">Start Time *</label>
              <input
                type="datetime-local"
                required
                className="form-input"
                value={formData.startTime}
                onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                style={{ width: '100%' }}
              />
            </div>

            <div>
              <label className="form-label">End Time</label>
              <input
                type="datetime-local"
                className="form-input"
                value={formData.endTime}
                onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                style={{ width: '100%' }}
              />
            </div>

            <div>
              <label className="form-label">Location</label>
              <input
                type="text"
                className="form-input"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                style={{ width: '100%' }}
              />
            </div>

            <div>
              <label className="form-label">Detailed Description</label>
              <textarea
                className="form-input"
                rows={4}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                style={{ width: '100%' }}
              />
            </div>

            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
