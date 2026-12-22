'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

const api = process.env.NEXT_PUBLIC_API_BASE_URL ?? '/api/v1';

export default function CreateEventPage() {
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
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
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
      if (selectedImages.length + files.length > 4) {
        setError('You can only upload up to 4 images.');
        return;
      }
      setError(null);
      setSelectedImages((prev) => [...prev, ...files]);
      
      const newPreviews = files.map((file) => URL.createObjectURL(file));
      setPreviewUrls((prev) => [...prev, ...newPreviews]);
    }
  };

  const removeImage = (index: number) => {
    setSelectedImages((prev) => prev.filter((_, i) => i !== index));
    setPreviewUrls((prev) => {
      URL.revokeObjectURL(prev[index]);
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      let uploadedImageUrls: string[] = [];

      if (selectedImages.length > 0) {
        const formDataImages = new FormData();
        selectedImages.forEach((file) => {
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

      const res = await fetch(`${api}/events`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          images: uploadedImageUrls,
          startTime: new Date(formData.startTime).toISOString(),
          endTime: formData.endTime ? new Date(formData.endTime).toISOString() : undefined,
          organizerClubId: formData.organizerClubId || undefined,
        }),
        credentials: 'include',
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || 'Failed to create event');
      }

      router.push('/campus/events');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="home-dashboard">
      <div className="section-header">
        <Link href="/campus/events" className="btn-small" style={{ marginBottom: '16px', display: 'inline-block' }}>
          &larr; Back to Events
        </Link>
        <h2>Create Event</h2>
      </div>

      <div className="ui-card" style={{ maxWidth: '600px' }}>
        {error && <div className="error-text" style={{ marginBottom: '16px' }}>{error}</div>}
        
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

          <div className="form-group">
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
          
          <div className="form-group">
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
                  ...(club && !prev.organizerName ? { organizerName: club.name } : {})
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
              disabled={selectedImages.length >= 4}
            />
            {previewUrls.length > 0 && (
              <div style={{ display: 'flex', gap: '8px', marginTop: '16px', flexWrap: 'wrap' }}>
                {previewUrls.map((url, i) => (
                  <div key={i} style={{ position: 'relative', width: '80px', height: '80px' }}>
                    <img 
                      src={url} 
                      alt={`Preview ${i}`} 
                      style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '4px' }}
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(i)}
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
            )}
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

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Creating...' : 'Create Event'}
          </button>
        </form>
      </div>
    </div>
  );
}
