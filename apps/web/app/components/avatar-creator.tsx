'use client';

import { useState } from 'react';
import EmojiPicker, { Theme, EmojiStyle } from 'emoji-picker-react';
import { CampuslyAvatar, AvatarConfig } from './campusly-avatar';

const defaultAvatar: AvatarConfig = {
  type: 'emoji',
  emoji: '🎓',
  background: 'blue',
  frame: 'circle',
};

const options = {
  background: ['blue', 'yellow', 'pink', 'green', 'purple', 'gradient', 'dark', 'light'],
  frame: ['circle', 'squircle', 'rounded'],
};

export function AvatarCreator({
  initialConfig,
  onSave,
  onCancel,
}: {
  initialConfig: AvatarConfig | null | undefined;
  onSave: (config: AvatarConfig) => void;
  onCancel: () => void;
}) {
  // Normalize initial config to ensure it has emoji format
  const normalizedConfig =
    initialConfig && initialConfig.type === 'emoji' ? initialConfig : defaultAvatar;
  const [config, setConfig] = useState<AvatarConfig>(normalizedConfig);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const updateConfig = (key: keyof AvatarConfig, value: string) => {
    setConfig({ ...config, [key]: value });
  };

  return (
    <div
      className="avatar-creator"
      style={{
        background: '#fff',
        borderRadius: '16px',
        boxShadow: '0 8px 32px rgba(0,0,0,0.15)',
        display: 'flex',
        flexDirection: 'column',
        maxHeight: '90vh',
        width: '100%',
        maxWidth: '450px',
        overflow: 'hidden',
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      <div
        style={{
          padding: '20px 24px',
          borderBottom: '1px solid #eaeaea',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 600 }}>Create your Unfold Avatar</h2>
        <button
          type="button"
          onClick={onCancel}
          style={{
            background: 'none',
            border: 'none',
            fontSize: '24px',
            cursor: 'pointer',
            color: '#888',
          }}
        >
          &times;
        </button>
      </div>

      <div
        className="avatar-preview"
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          padding: '32px',
          background: '#f8f9fa',
          borderBottom: '1px solid #eaeaea',
          position: 'relative',
        }}
      >
        <CampuslyAvatar config={config} size={140} />
        <button
          type="button"
          onClick={() => setShowEmojiPicker(!showEmojiPicker)}
          style={{
            marginTop: '20px',
            padding: '8px 16px',
            borderRadius: '20px',
            border: '1px solid #ddd',
            background: '#fff',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: 500,
            boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
          }}
        >
          {showEmojiPicker ? 'Close Emoji Picker' : 'Change Character ✏️'}
        </button>
      </div>

      <div
        className="avatar-controls"
        style={{
          padding: '24px',
          overflowY: 'auto',
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          gap: '24px',
          background: '#fff',
        }}
      >
        {showEmojiPicker ? (
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <EmojiPicker
              onEmojiClick={(emojiData) => {
                updateConfig('emoji', emojiData.emoji);
                setShowEmojiPicker(false);
              }}
              theme={Theme.LIGHT}
              emojiStyle={EmojiStyle.NATIVE}
              width="100%"
              height={350}
              previewConfig={{ showPreview: false }}
              skinTonesDisabled={false}
            />
          </div>
        ) : (
          <>
            {Object.entries(options).map(([key, vals]) => (
              <div
                key={key}
                className="control-group"
                style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}
              >
                <label
                  style={{
                    fontSize: '12px',
                    fontWeight: 600,
                    color: '#666',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                  }}
                >
                  {key}
                </label>
                <div
                  className="control-options"
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '8px',
                  }}
                >
                  {vals.map((val) => (
                    <button
                      key={val}
                      type="button"
                      className={`control-btn ${config[key as keyof AvatarConfig] === val ? 'selected' : ''}`}
                      onClick={() => updateConfig(key as keyof AvatarConfig, val)}
                      style={{
                        padding: '8px 16px',
                        borderRadius: '8px',
                        border:
                          config[key as keyof AvatarConfig] === val
                            ? '2px solid #000'
                            : '1px solid #e0e0e0',
                        background: config[key as keyof AvatarConfig] === val ? '#000' : '#fff',
                        color: config[key as keyof AvatarConfig] === val ? '#fff' : '#333',
                        fontSize: '14px',
                        fontWeight: 500,
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      {val.charAt(0).toUpperCase() + val.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </>
        )}
      </div>

      <div
        className="avatar-actions"
        style={{
          padding: '16px 24px',
          borderTop: '1px solid #eaeaea',
          display: 'flex',
          justifyContent: 'space-between',
          background: '#fff',
        }}
      >
        <button
          type="button"
          onClick={onCancel}
          style={{
            padding: '12px 24px',
            borderRadius: '8px',
            border: '1px solid #ddd',
            background: '#fff',
            color: '#333',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={() => onSave(config)}
          style={{
            padding: '12px 24px',
            borderRadius: '8px',
            border: 'none',
            background: '#000',
            color: '#fff',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Save Avatar
        </button>
      </div>
    </div>
  );
}
