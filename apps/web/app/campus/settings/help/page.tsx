'use client';

import { useState } from 'react';

export default function HelpSettings() {
  const [category, setCategory] = useState('Bug Report');
  const [description, setDescription] = useState('');
  const [feature, setFeature] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;

    setStatus('submitting');
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL ?? '/api/v1'}/reports`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category, description, feature }),
        credentials: 'include',
      });
      
      if (!res.ok) {
        throw new Error('Failed to submit report');
      }
      
      setStatus('success');
      setDescription('');
      setFeature('');
    } catch (err: any) {
      console.error(err);
      setStatus('error');
      setErrorMessage(err.message || 'Something went wrong');
    }
  };

  return (
    <div className="ui-card" style={{ padding: '32px' }}>
      <h2 style={{ fontSize: '1.5rem', marginBottom: '24px' }}>Help & About</h2>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
        <section>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '16px' }}>Report a Problem</h3>
          <p style={{ color: 'var(--muted)', marginBottom: '16px' }}>
            Found a bug or have a suggestion? Let our admins know.
          </p>

          {status === 'success' ? (
            <div style={{ padding: '16px', background: '#ecfdf5', color: '#065f46', borderRadius: '8px', border: '1px solid #a7f3d0' }}>
              Your report has been submitted successfully. Thank you for your feedback!
              <button 
                onClick={() => setStatus('idle')}
                style={{ display: 'block', marginTop: '8px', background: 'none', border: 'none', color: '#047857', textDecoration: 'underline', cursor: 'pointer', padding: 0 }}
              >
                Submit another report
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>Category</label>
                <select 
                  value={category} 
                  onChange={(e) => setCategory(e.target.value)}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ddd', background: '#fff' }}
                >
                  <option value="Bug Report">Bug Report</option>
                  <option value="Feature Request">Feature Request</option>
                  <option value="Safety Concern">Safety Concern</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>Relevant Feature/Page (Optional)</label>
                <input 
                  type="text" 
                  value={feature} 
                  onChange={(e) => setFeature(e.target.value)}
                  placeholder="e.g. Discover, Messages, Profile"
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ddd', background: '#fff' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>Description</label>
                <textarea 
                  value={description} 
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Please describe the issue in detail..."
                  rows={4}
                  required
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ddd', background: '#fff', resize: 'vertical' }}
                />
              </div>

              {status === 'error' && (
                <div style={{ color: 'red', fontSize: '0.9rem' }}>{errorMessage}</div>
              )}

              <button 
                type="submit" 
                disabled={status === 'submitting' || !description.trim()}
                className="btn-primary"
                style={{ 
                  padding: '12px', 
                  borderRadius: '8px', 
                  background: 'var(--pink)', 
                  color: 'white',
                  border: 'none',
                  cursor: (status === 'submitting' || !description.trim()) ? 'not-allowed' : 'pointer',
                  opacity: (status === 'submitting' || !description.trim()) ? 0.7 : 1,
                  fontWeight: 600,
                  marginTop: '8px'
                }}
              >
                {status === 'submitting' ? 'Submitting...' : 'Submit Report'}
              </button>
            </form>
          )}
        </section>

        <hr style={{ border: 'none', borderTop: '1px solid #eaeaea' }} />

        <section>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '16px' }}>About Unfold</h3>
          <p style={{ color: 'var(--muted)', fontSize: '0.95rem', lineHeight: '1.5' }}>
            Unfold v1.0<br />
            Connecting verified students across India.
          </p>
          <div style={{ display: 'flex', gap: '16px', marginTop: '16px' }}>
            <a href="#" style={{ color: 'var(--pink)', textDecoration: 'none' }}>Terms of Service</a>
            <a href="#" style={{ color: 'var(--pink)', textDecoration: 'none' }}>Privacy Policy</a>
          </div>
        </section>
      </div>
    </div>
  );
}
