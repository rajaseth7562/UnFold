'use client';

import { useState, useEffect } from 'react';
import { getPrivacySettings, updatePrivacySettings } from '../../../../lib/api/privacy';

export default function PrivacySettings() {
  const [loading, setLoading] = useState(true);
  const [discoveryEnabled, setDiscoveryEnabled] = useState(false);
  const [myCampusVisible, setMyCampusVisible] = useState(true);
  const [exploreIndiaVisible, setExploreIndiaVisible] = useState(false);

  useEffect(() => {
    let active = true;
    const fetchSettings = async () => {
      try {
        const res = await getPrivacySettings();
        if (active && res.data) {
          setDiscoveryEnabled(res.data.discoveryEnabled);
          setMyCampusVisible(res.data.myCampusVisible);
          setExploreIndiaVisible(res.data.exploreIndiaVisible);
        }
      } catch (err) {
        console.error('Failed to load privacy settings', err);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchSettings();
    return () => { active = false; };
  }, []);

  const handleToggle = async (field: string, value: boolean) => {
    try {
      await updatePrivacySettings({ [field]: value });
    } catch (err) {
      console.error('Failed to update setting', err);
    }
  };

  if (loading) return <div className="ui-card" style={{ padding: '32px' }}>Loading...</div>;

  return (
    <div className="ui-card" style={{ padding: '32px' }}>
      <h2 style={{ fontSize: '1.5rem', marginBottom: '24px' }}>Privacy & Discovery</h2>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
        <section>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <div>
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Enable Discovery</h3>
              <p style={{ color: 'var(--muted)', margin: '4px 0 0 0', fontSize: '0.9rem' }}>
                Allow other users to find you in Discover.
              </p>
            </div>
            <label className="toggle-switch">
              <input 
                type="checkbox" 
                checked={discoveryEnabled} 
                onChange={(e) => {
                  setDiscoveryEnabled(e.target.checked);
                  handleToggle('discoveryEnabled', e.target.checked);
                }} 
              />
              <span className="slider round"></span>
            </label>
          </div>
        </section>

        <section>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <div>
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Visible in My Campus</h3>
              <p style={{ color: 'var(--muted)', margin: '4px 0 0 0', fontSize: '0.9rem' }}>
                Show your profile to students in your verified college.
              </p>
            </div>
            <label className="toggle-switch">
              <input 
                type="checkbox" 
                checked={myCampusVisible} 
                onChange={(e) => {
                  setMyCampusVisible(e.target.checked);
                  handleToggle('myCampusVisible', e.target.checked);
                }} 
              />
              <span className="slider round"></span>
            </label>
          </div>
        </section>

        <section>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <div>
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Visible in Explore India</h3>
              <p style={{ color: 'var(--muted)', margin: '4px 0 0 0', fontSize: '0.9rem' }}>
                Show your profile to verified students from other colleges.
              </p>
            </div>
            <label className="toggle-switch">
              <input 
                type="checkbox" 
                checked={exploreIndiaVisible} 
                onChange={(e) => {
                  setExploreIndiaVisible(e.target.checked);
                  handleToggle('exploreIndiaVisible', e.target.checked);
                }} 
              />
              <span className="slider round"></span>
            </label>
          </div>
        </section>
        
        <hr style={{ border: 'none', borderTop: '1px solid #eaeaea' }} />

        <section>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '16px' }}>Blocked Users</h3>
          <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
            You haven't blocked anyone yet.
          </p>
        </section>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        .toggle-switch {
          position: relative;
          display: inline-block;
          width: 50px;
          height: 28px;
        }
        .toggle-switch input {
          opacity: 0;
          width: 0;
          height: 0;
        }
        .slider {
          position: absolute;
          cursor: pointer;
          top: 0; left: 0; right: 0; bottom: 0;
          background-color: #ccc;
          transition: .4s;
        }
        .slider:before {
          position: absolute;
          content: "";
          height: 20px;
          width: 20px;
          left: 4px;
          bottom: 4px;
          background-color: white;
          transition: .4s;
        }
        input:checked + .slider {
          background-color: var(--pink, #e91e63);
        }
        input:checked + .slider:before {
          transform: translateX(22px);
        }
        .slider.round {
          border-radius: 28px;
        }
        .slider.round:before {
          border-radius: 50%;
        }
      `}} />
    </div>
  );
}
