'use client';

import { useState } from 'react';

export default function MessagesSettings() {
  const [enterToSend, setEnterToSend] = useState(true);

  return (
    <div className="ui-card" style={{ padding: '32px' }}>
      <h2 style={{ fontSize: '1.5rem', marginBottom: '24px' }}>Messages Settings</h2>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
        <section>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <div>
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Enter to Send</h3>
              <p style={{ color: 'var(--muted)', margin: '4px 0 0 0', fontSize: '0.9rem' }}>
                Pressing Enter will send the message instead of creating a new line.
              </p>
            </div>
            <label className="toggle-switch">
              <input 
                type="checkbox" 
                checked={enterToSend} 
                onChange={(e) => setEnterToSend(e.target.checked)} 
              />
              <span className="slider round"></span>
            </label>
          </div>
        </section>

        <hr style={{ border: 'none', borderTop: '1px solid #eaeaea' }} />

        <section>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '16px' }}>Media Gallery</h3>
          <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
            View all media (images, GIFs) you've sent and received.
          </p>
          <div style={{ padding: '24px', textAlign: 'center', background: '#f5f5f5', borderRadius: '8px', marginTop: '16px' }}>
            No media found.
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
