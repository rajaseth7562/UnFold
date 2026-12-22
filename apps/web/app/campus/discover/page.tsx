'use client';

import { useState } from 'react';
import DiscoverAll from './components/discover-all';
import DiscoverPeople from './components/discover-people';
import DiscoverEvents from './components/discover-events';
import Discoverclubs from './components/discover-clubs';

type Tab = 'ALL' | 'PEOPLE' | 'EVENTS' | 'clubs';

export default function DiscoverPage() {
  const [activeTab, setActiveTab] = useState<Tab>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  // Debounce search query
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    // Simple debounce approach without external libraries
    clearTimeout((window as unknown as { searchTimeout: number }).searchTimeout);
    (window as unknown as { searchTimeout: number }).searchTimeout = window.setTimeout(() => {
      setDebouncedQuery(e.target.value);
    }, 400);
  };

  return (
    <div className="home-dashboard">
      <div className="section-header">
        <h2>Discover</h2>
      </div>

      <div style={{ marginBottom: '24px' }}>
        <input
          type="text"
          placeholder="Search people, events, clubs and clubs..."
          value={searchQuery}
          onChange={handleSearch}
          className="form-input"
          style={{ width: '100%', padding: '12px', fontSize: '16px' }}
        />
      </div>

      <div
        className="settings-tabs"
        style={{
          marginBottom: '24px',
          display: 'flex',
          gap: '16px',
          borderBottom: '1px solid #eee',
          paddingBottom: '8px',
        }}
      >
        <button
          className={activeTab === 'ALL' ? 'active' : ''}
          style={
            activeTab === 'ALL'
              ? { fontWeight: 'bold', borderBottom: '2px solid var(--brand)' }
              : { background: 'none', border: 'none', cursor: 'pointer' }
          }
          onClick={() => setActiveTab('ALL')}
        >
          All
        </button>
        <button
          className={activeTab === 'PEOPLE' ? 'active' : ''}
          style={
            activeTab === 'PEOPLE'
              ? { fontWeight: 'bold', borderBottom: '2px solid var(--brand)' }
              : { background: 'none', border: 'none', cursor: 'pointer' }
          }
          onClick={() => setActiveTab('PEOPLE')}
        >
          People
        </button>
        <button
          className={activeTab === 'EVENTS' ? 'active' : ''}
          style={
            activeTab === 'EVENTS'
              ? { fontWeight: 'bold', borderBottom: '2px solid var(--brand)' }
              : { background: 'none', border: 'none', cursor: 'pointer' }
          }
          onClick={() => setActiveTab('EVENTS')}
        >
          Events
        </button>
        <button
          className={activeTab === 'clubs' ? 'active' : ''}
          style={
            activeTab === 'clubs'
              ? { fontWeight: 'bold', borderBottom: '2px solid var(--brand)' }
              : { background: 'none', border: 'none', cursor: 'pointer' }
          }
          onClick={() => setActiveTab('clubs')}
        >
          Clubs & clubs
        </button>
      </div>

      <div className="discover-content">
        {activeTab === 'ALL' && <DiscoverAll query={debouncedQuery} onSelectTab={setActiveTab} />}
        {activeTab === 'PEOPLE' && <DiscoverPeople query={debouncedQuery} />}
        {activeTab === 'EVENTS' && <DiscoverEvents query={debouncedQuery} />}
        {activeTab === 'clubs' && <Discoverclubs query={debouncedQuery} />}
      </div>
    </div>
  );
}
