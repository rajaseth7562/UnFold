'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { getClubs, Club } from '../../../lib/api/clubs';

function stripMarkdown(text: string) {
  if (!text) return '';
  return text.replace(/[*_~`#\[\]]/g, '').trim();
}

export default function ClubsPage() {
  const [clubs, setClubs] = useState<Club[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadClubs() {
      setLoading(true);
      try {
        const data = await getClubs(search, category);
        const uniqueClubs = Array.from(new Map(data.map((c: Club) => [c.name, c])).values());
        setClubs(uniqueClubs);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    const timeoutId = setTimeout(loadClubs, 300);
    return () => clearTimeout(timeoutId);
  }, [search, category]);

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '30px 20px 70px', paddingTop: '48px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <div>
          <h1 style={{ fontSize: '30px', fontWeight: 'bold', margin: '0 0 4px', letterSpacing: '-1px' }}>Clubs & Communities</h1>
          <p style={{ color: 'var(--muted)', margin: 0 }}>Discover and join campus organizations.</p>
        </div>
        <Link
          href="/campus/clubs/create"
          className="btn-primary"
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', padding: '8px 16px' }}
        >
          <span style={{ marginRight: '8px', fontWeight: 'bold' }}>+</span> Create Club
        </Link>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}>
        <input
          type="text"
          placeholder="Search clubs..."
          style={{ flex: '1 1 300px', padding: '10px 16px', border: '1px solid #d9ccd2', borderRadius: '8px', fontSize: '15px' }}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          style={{ flex: '0 1 200px', padding: '10px 16px', border: '1px solid #d9ccd2', borderRadius: '8px', background: '#fff', fontSize: '15px' }}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="ALL">All Categories</option>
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

      {loading ? (
        <div className="text-center py-16 text-muted-foreground animate-pulse">Loading clubs...</div>
      ) : clubs.length === 0 ? (
        <div className="text-center py-16 px-4 ui-card flex flex-col items-center justify-center" style={{ minHeight: '300px' }}>
          <div className="text-4xl mb-4 opacity-50">👥</div>
          <h3 className="text-xl font-semibold mb-2">
            {search || category !== 'ALL' ? 'No clubs match your search' : 'No clubs found'}
          </h3>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">
            {search || category !== 'ALL' 
              ? 'Try adjusting your filters or search terms to find what you are looking for.' 
              : 'Be the first to create a club and build your campus community.'}
          </p>
          {search || category !== 'ALL' ? (
            <button 
              onClick={() => { setSearch(''); setCategory('ALL'); }}
              className="btn-secondary px-6 py-2"
            >
              Clear Filters
            </button>
          ) : (
            <Link href="/campus/clubs/create" className="btn-primary px-6 py-2">
              Create Club
            </Link>
          )}
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '24px' }}>
          {clubs.map((club) => (
            <Link
              key={club.id}
              href={`/campus/clubs/${club.id}`}
              className="ui-card"
              style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', textDecoration: 'none', color: 'inherit' }}
            >
              {club.coverId ? (
                <div style={{ height: '128px', background: 'var(--lilac)', width: '100%', position: 'relative' }}>
                  <img src={club.coverId} alt="Cover" style={{ objectFit: 'cover', width: '100%', height: '100%', opacity: 0.9 }} />
                </div>
              ) : (
                <div style={{ height: '128px', background: 'linear-gradient(to right, #d8c3ea, #f5b0ad)', width: '100%' }} />
              )}
              
              <div style={{ padding: '20px', position: 'relative', marginTop: '-48px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: '12px', marginBottom: '12px' }}>
                  <div style={{ width: '96px', height: '96px', flexShrink: 0, borderRadius: '12px', background: '#fff', border: '2px solid #eee3e8', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                    {club.logoId ? (
                      <img src={club.logoId} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <span style={{ fontSize: '30px', fontWeight: 'bold', color: 'var(--muted)' }}>{club.name.substring(0, 2).toUpperCase()}</span>
                    )}
                  </div>
                </div>
                <h3 style={{ fontWeight: 700, fontSize: '18px', margin: '0 0 4px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{club.name}</h3>
                <p style={{ fontSize: '12px', color: 'var(--pink)', fontWeight: 600, margin: '0 0 12px' }}>{club.category}</p>
                <p style={{ fontSize: '14px', color: 'var(--muted)', flex: 1, margin: 0, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{stripMarkdown(club.shortDescription || '')}</p>
                
                <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid #f0e7eb', display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: '8px', fontSize: '14px', fontWeight: 500, color: 'var(--muted)' }}>
                  <span style={{ whiteSpace: 'nowrap' }}>{club._count?.members || 0} members</span>
                  <span style={{ color: '#d9ccd2' }}>•</span>
                  <span style={{ whiteSpace: 'nowrap' }}>{club._count?.events || 0} events</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
