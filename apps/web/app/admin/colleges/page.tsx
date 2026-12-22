'use client';

export default function AdminColleges() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 700, margin: '0 0 8px 0' }}>
          Colleges & Institutions
        </h1>
        <p style={{ color: '#888', margin: 0 }}>Manage approved colleges and email domains.</p>
      </div>

      <div
        style={{
          background: '#111',
          borderRadius: '12px',
          border: '1px solid #333',
          padding: '32px',
          textAlign: 'center',
          color: '#888',
        }}
      >
        College management interface is under construction.
      </div>
    </div>
  );
}
