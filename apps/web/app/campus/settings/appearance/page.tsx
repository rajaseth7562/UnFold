'use client';

import { useState, useEffect } from 'react';
import { getPrivacySettings, updatePrivacySettings } from '../../../../lib/api/privacy';

export default function AppearanceSettings() {
  const [theme, setTheme] = useState<'system' | 'light' | 'dark'>('system');

  useEffect(() => {
    // Read from preferences if available
    const fetchSettings = async () => {
      try {
        const res = await getPrivacySettings();
        if (res.data?.preferences?.theme) {
          setTheme(res.data.preferences.theme);
        }
      } catch (err) {
        console.error('Failed to load appearance settings', err);
      }
    };
    fetchSettings();
  }, []);

  const handleThemeChange = async (newTheme: 'system' | 'light' | 'dark') => {
    setTheme(newTheme);
    
    // Apply theme
    if (newTheme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else if (newTheme === 'light') {
      document.documentElement.setAttribute('data-theme', 'light');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }

    try {
      // Get current to merge preferences
      const res = await getPrivacySettings();
      const currentPrefs = res.data?.preferences || {};
      await updatePrivacySettings({
        preferences: { ...currentPrefs, theme: newTheme }
      });
    } catch (err) {
      console.error('Failed to save theme preference', err);
    }
  };

  return (
    <div className="ui-card" style={{ padding: '32px' }}>
      <h2 style={{ fontSize: '1.5rem', marginBottom: '24px' }}>Appearance</h2>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
        <section>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '16px' }}>Theme</h3>
          <p style={{ color: 'var(--muted)', marginBottom: '16px' }}>
            Choose how Unfold looks to you.
          </p>
          
          <div style={{ display: 'flex', gap: '16px' }}>
            <button
              onClick={() => handleThemeChange('light')}
              style={{
                flex: 1,
                padding: '16px',
                borderRadius: '12px',
                border: `2px solid ${theme === 'light' ? 'var(--pink)' : '#eaeaea'}`,
                background: '#fff',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#f5f5f5', border: '1px solid #ddd' }} />
              <span style={{ fontWeight: 600, color: '#333' }}>Light</span>
            </button>
            
            <button
              onClick={() => handleThemeChange('dark')}
              style={{
                flex: 1,
                padding: '16px',
                borderRadius: '12px',
                border: `2px solid ${theme === 'dark' ? 'var(--pink)' : '#333'}`,
                background: '#1a1a1a',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#333', border: '1px solid #555' }} />
              <span style={{ fontWeight: 600, color: '#fff' }}>Dark</span>
            </button>
            
            <button
              onClick={() => handleThemeChange('system')}
              style={{
                flex: 1,
                padding: '16px',
                borderRadius: '12px',
                border: `2px solid ${theme === 'system' ? 'var(--pink)' : '#eaeaea'}`,
                background: 'linear-gradient(135deg, #fff 50%, #1a1a1a 50%)',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '8px',
                position: 'relative'
              }}
            >
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--muted)', border: '1px solid #999', zIndex: 1 }} />
              <span style={{ fontWeight: 600, color: '#666', zIndex: 1, textShadow: '0 0 2px white' }}>System</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
