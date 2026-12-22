'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

const api = process.env.NEXT_PUBLIC_API_BASE_URL ?? '/api/v1';

export default function CreateClubPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: '',
    shortDescription: '',
    description: '',
    category: 'OTHER',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      setError(null);
      setSelectedImage(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const removeImage = () => {
    setSelectedImage(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // 1. Create Club First (Safe operation, validates user and schema without orphaned files)
      const createRes = await fetch(`${api}/clubs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
        credentials: 'include',
      });

      if (!createRes.ok) {
        const data = await createRes.json().catch(() => ({}));
        throw new Error(`Failed to create club: ${data.message || createRes.statusText || 'Unknown backend error'}`);
      }

      const createdClub = (await createRes.json()).data;

      // 2. Upload Image if selected
      if (selectedImage && createdClub) {
        try {
          const formDataImage = new FormData();
          formDataImage.append('image', selectedImage);

          const imageRes = await fetch(`${api}/clubs/images`, {
            method: 'POST',
            body: formDataImage,
            credentials: 'include',
          });

          if (!imageRes.ok) {
            const errData = await imageRes.json().catch(() => ({}));
            throw new Error(errData.message || imageRes.statusText || 'Unknown backend error');
          }

          const imageJson = await imageRes.json();
          const uploadedLogoUrl = imageJson.data.photoUrl;

          // 3. Update the club with the new logo
          await fetch(`${api}/clubs/${createdClub.id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ logoId: uploadedLogoUrl }),
            credentials: 'include',
          });
        } catch (imgErr: any) {
          // Club was created, but image failed. We log it and continue.
          console.error('Image upload failed, but club was created', imgErr);
          // Optional: we could show a toast here, but the user is already navigating away.
        }
      }

      router.push(`/campus/clubs/${createdClub.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="home-dashboard">
      <div className="section-header">
        <Link href="/campus/clubs" className="btn-small" style={{ marginBottom: '16px', display: 'inline-block' }}>
          &larr; Back to Clubs
        </Link>
        <h2>Create a Club</h2>
        <p className="text-muted-foreground mt-1">Start a new community on your campus.</p>
      </div>

      <div className="ui-card" style={{ maxWidth: '600px' }}>
        {error && <div className="error-text" style={{ marginBottom: '16px' }}>{error}</div>}
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="form-group">
            <label className="form-label">Club Name *</label>
            <input
              type="text"
              required
              maxLength={255}
              className="form-input"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              style={{ width: '100%' }}
              placeholder="e.g. Photography Club"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Category *</label>
            <select
              required
              className="form-input bg-background"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              style={{ width: '100%' }}
            >
              <option value="ACADEMIC">Academic</option>
              <option value="TECHNOLOGY">Technology</option>
              <option value="CULTURAL">Cultural</option>
              <option value="SPORTS">Sports</option>
              <option value="ARTS">Arts</option>
              <option value="SOCIAL_SERVICE">Social Service</option>
              <option value="CAREER">Career</option>
              <option value="GAMING">Gaming</option>
              <option value="OTHER">Other</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Short Description *</label>
            <input
              type="text"
              required
              maxLength={255}
              className="form-input"
              value={formData.shortDescription}
              onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
              style={{ width: '100%' }}
              placeholder="A one-sentence introduction to your club"
            />
          </div>

          <div className="form-group">
            <label className="form-label">About the Club *</label>
            <textarea
              required
              className="form-input"
              rows={6}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              style={{ width: '100%' }}
              placeholder="Tell us more about the club, what you do, and why people should join..."
            />
          </div>

          <div className="form-group">
            <label className="form-label">Club Image / Logo</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageSelect}
              className="form-input"
              style={{ width: '100%' }}
            />
            {previewUrl && (
              <div style={{ display: 'flex', gap: '8px', marginTop: '16px', position: 'relative', width: '100px', height: '100px' }}>
                <img 
                  src={previewUrl} 
                  alt="Club Logo Preview" 
                  style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--border)' }}
                />
                <button
                  type="button"
                  onClick={removeImage}
                  aria-label="Remove image"
                  style={{
                    position: 'absolute', top: '-8px', right: '-8px', 
                    background: 'var(--destructive, #ef4444)', color: 'white', border: 'none', borderRadius: '50%',
                    width: '24px', height: '24px', cursor: 'pointer', fontSize: '14px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}
                >
                  &times;
                </button>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '8px', paddingTop: '16px', borderTop: '1px solid var(--border)' }}>
            <button
              type="button"
              onClick={() => router.back()}
              className="btn-secondary px-4 py-2 border rounded-md font-medium"
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Please wait...' : 'Create Club'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

