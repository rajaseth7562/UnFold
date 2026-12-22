'use client';

import { useState } from 'react';

export default function NotificationsSettings() {
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(false);
  const [messageAlerts, setMessageAlerts] = useState(true);

  return (
    <div className="ui-card" style={{ padding: '32px' }}>
      <h2 style={{ fontSize: '1.5rem', marginBottom: '24px' }}>Notifications</h2>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
        <section>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <div>
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Email Notifications</h3>
              <p style={{ color: 'var(--muted)', margin: '4px 0 0 0', fontSize: '0.9rem' }}>
                Receive updates and important alerts via email.
              </p>
            </div>
            <label className="toggle-switch">
              <input 
                type="checkbox" 
                checked={emailNotifications} 
                onChange={(e) => setEmailNotifications(e.target.checked)} 
              />
              <span className="slider round"></span>
            </label>
          </div>
        </section>

        <section>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <div>
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Push Notifications</h3>
              <p style={{ color: 'var(--muted)', margin: '4px 0 0 0', fontSize: '0.9rem' }}>
                Receive push notifications on this device.
              </p>
            </div>
            <label className="toggle-switch">
              <input 
                type="checkbox" 
                checked={pushNotifications} 
                onChange={(e) => setPushNotifications(e.target.checked)} 
              />
              <span className="slider round"></span>
            </label>
          </div>
        </section>

        <hr style={{ border: 'none', borderTop: '1px solid #eaeaea' }} />

        <section>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <div>
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>New Messages</h3>
              <p style={{ color: 'var(--muted)', margin: '4px 0 0 0', fontSize: '0.9rem' }}>
                Get notified when you receive a new message.
              </p>
            </div>
            <label className="toggle-switch">
              <input 
                type="checkbox" 
                checked={messageAlerts} 
                onChange={(e) => setMessageAlerts(e.target.checked)} 
              />
              <span className="slider round"></span>
            </label>
          </div>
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
