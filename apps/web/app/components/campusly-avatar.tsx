'use client';

export type AvatarConfig = {
  type?: 'svg' | 'emoji';
  emoji?: string;
  background?: string;
  frame?: string;

  // Legacy SVG properties
  skinTone?: string;
  face?: string;
  hair?: string;
  eyes?: string;
  eyebrows?: string;
  mouth?: string;
  facialHair?: string;
  outfit?: string;
  accessories?: string;
};

const bgColors: Record<string, string> = {
  blue: '#a2d2ff',
  yellow: '#ffc8dd',
  pink: '#ffafcc',
  green: '#b7e4c7',
  purple: '#cdb4db',
  gradient: 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)',
  dark: '#2b2d42',
  light: '#f8f9fa',
};

const frames: Record<string, React.CSSProperties> = {
  circle: { borderRadius: '50%' },
  squircle: { borderRadius: '25%' },
  rounded: { borderRadius: '12px' },
};

export function CampuslyAvatar({
  config,
  size = 64,
}: {
  config: AvatarConfig | null;
  size?: number;
}) {
  if (!config) return null;

  // Fallback for legacy SVG configs or unmigrated configs
  const isEmoji = config.type === 'emoji' || !!config.emoji;

  const bgColorValue = bgColors[config.background || 'blue'] || bgColors.blue;
  const frameStyle = frames[config.frame || 'circle'] || frames.circle;

  if (isEmoji) {
    return (
      <div
        style={{
          width: size,
          height: size,
          background: bgColorValue,
          ...frameStyle,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          flexShrink: 0,
          boxShadow: 'inset 0 2px 4px rgba(255,255,255,0.2), 0 2px 8px rgba(0,0,0,0.1)',
          fontSize: `${size * 0.6}px`,
          lineHeight: 1,
          userSelect: 'none',
        }}
      >
        {config.emoji || '😊'}
      </div>
    );
  }

  // Legacy SVG Fallback rendering
  const skinColors: Record<string, string> = {
    light: '#ffdbac',
    medium: '#f1c27d',
    tan: '#e0ac69',
    dark: '#8d5524',
  };
  const skinColor = skinColors[config.skinTone || 'medium'] || skinColors.medium;
  const isSvgGradient = bgColorValue.includes('gradient');

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      xmlns="http://www.w3.org/2000/svg"
      style={{
        ...frameStyle,
        background: isSvgGradient ? 'url(#bg-gradient-legacy)' : bgColorValue,
        overflow: 'hidden',
        flexShrink: 0,
      }}
    >
      {isSvgGradient && (
        <defs>
          <linearGradient id="bg-gradient-legacy" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ff9a9e" />
            <stop offset="100%" stopColor="#fecfef" />
          </linearGradient>
        </defs>
      )}
      <g id="head">
        <circle cx="60" cy="60" r="32" fill={skinColor} />
      </g>
      <g id="eyes">
        <circle cx="48" cy="55" r="4" fill="#2b2d42" />
        <circle cx="72" cy="55" r="4" fill="#2b2d42" />
      </g>
      <g id="mouth">
        <path
          d="M 48 75 Q 60 85 72 75"
          fill="none"
          stroke="#d62828"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
