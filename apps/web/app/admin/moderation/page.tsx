'use client';

import { useEffect, useState } from 'react';

type Report = {
  id: string;
  reporter: { id: string; email: string; profile?: { displayName: string } };
  targetType: string;
  reason: string;
  status: string;
  createdAt: string;
};

export default function AdminModeration() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/v1/admin/moderation/reports');
      if (res.ok) {
        const { data } = await res.json();
        setReports(data);
      }
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const handleAction = async (id: string, action: 'resolve' | 'dismiss') => {
    const note = prompt('Enter resolution note (optional):');
    if (note === null) return;
    try {
      const res = await fetch(`/api/v1/admin/moderation/reports/${id}/${action}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resolutionNote: note }),
      });
      if (res.ok) fetchReports();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 700, margin: '0 0 8px 0' }}>
          Moderation & Reports
        </h1>
        <p style={{ color: '#888', margin: 0 }}>Review and resolve community reports.</p>
      </div>

      {loading ? (
        <div style={{ color: '#888' }}>Loading reports...</div>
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
                <th style={{ padding: '16px', fontWeight: 500, color: '#888' }}>Date</th>
                <th style={{ padding: '16px', fontWeight: 500, color: '#888' }}>Reporter</th>
                <th style={{ padding: '16px', fontWeight: 500, color: '#888' }}>Target Type</th>
                <th style={{ padding: '16px', fontWeight: 500, color: '#888' }}>Reason</th>
                <th style={{ padding: '16px', fontWeight: 500, color: '#888' }}>Status</th>
                <th style={{ padding: '16px', fontWeight: 500, color: '#888' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((report) => (
                <tr key={report.id} style={{ borderBottom: '1px solid #222' }}>
                  <td style={{ padding: '16px', color: '#888' }}>
                    {new Date(report.createdAt).toLocaleDateString()}
                  </td>
                  <td style={{ padding: '16px' }}>
                    {report.reporter.profile?.displayName || report.reporter.email}
                  </td>
                  <td style={{ padding: '16px', color: '#888' }}>{report.targetType}</td>
                  <td style={{ padding: '16px' }}>{report.reason}</td>
                  <td style={{ padding: '16px' }}>
                    <span
                      style={{
                        padding: '4px 8px',
                        borderRadius: '4px',
                        fontSize: '0.8rem',
                        background: report.status === 'OPEN' ? '#7f1d1d' : '#064e3b',
                        color: report.status === 'OPEN' ? '#f87171' : '#34d399',
                      }}
                    >
                      {report.status}
                    </span>
                  </td>
                  <td style={{ padding: '16px', display: 'flex', gap: '8px' }}>
                    {report.status === 'OPEN' && (
                      <>
                        <button
                          onClick={() => handleAction(report.id, 'resolve')}
                          style={{
                            padding: '6px 12px',
                            background: '#064e3b',
                            border: 'none',
                            color: '#fff',
                            borderRadius: '4px',
                            cursor: 'pointer',
                          }}
                        >
                          Resolve
                        </button>
                        <button
                          onClick={() => handleAction(report.id, 'dismiss')}
                          style={{
                            padding: '6px 12px',
                            background: '#111',
                            border: '1px solid #333',
                            color: '#888',
                            borderRadius: '4px',
                            cursor: 'pointer',
                          }}
                        >
                          Dismiss
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {reports.length === 0 && (
            <div style={{ padding: '32px', textAlign: 'center', color: '#888' }}>
              No reports found.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
