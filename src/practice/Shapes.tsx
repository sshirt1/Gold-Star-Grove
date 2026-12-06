import { useId } from 'react';

/** Simple drawings of kindergarten shapes. */
export function ShapePic({ id, size = 90 }: { id: string; size?: number }) {
  const gid = 'sph' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const s = { stroke: '#2d2140', strokeWidth: 3, strokeLinejoin: 'round' as const };
  const body = (() => {
    switch (id) {
      case 'circle': return <circle cx={50} cy={50} r={38} fill="#ff8cc6" {...s} />;
      case 'square': return <rect x={14} y={14} width={72} height={72} rx={3} fill="#4fa3ff" {...s} />;
      case 'triangle': return <path d="M50 12 L90 84 L10 84 Z" fill="#ffd23f" {...s} />;
      case 'rectangle': return <rect x={6} y={26} width={88} height={50} rx={3} fill="#9ee35b" {...s} />;
      case 'hexagon': return <path d="M30 14 L70 14 L92 50 L70 86 L30 86 L8 50 Z" fill="#ff9f43" {...s} />;
      case 'cube': return (
        <g {...s}>
          <path d="M18 34 L58 34 L58 84 L18 84 Z" fill="#7c5cff" />
          <path d="M18 34 L38 16 L80 16 L58 34 Z" fill="#a48bff" />
          <path d="M58 34 L80 16 L80 66 L58 84 Z" fill="#5a3fd6" />
        </g>
      );
      case 'sphere': return (
        <g>
          <defs><radialGradient id={gid} cx="35%" cy="35%" r="70%"><stop offset="0" stopColor="#fff" /><stop offset="0.35" stopColor="#2ec4b6" /><stop offset="1" stopColor="#167a71" /></radialGradient></defs>
          <circle cx={50} cy={50} r={38} fill={`url(#${gid})`} {...s} />
        </g>
      );
      case 'cone': return (
        <g {...s}>
          <path d="M50 10 L84 78 A34 10 0 0 1 16 78 Z" fill="#e63946" />
          <ellipse cx={50} cy={78} rx={34} ry={10} fill="#ff6b6b" />
        </g>
      );
      case 'cylinder': return (
        <g {...s}>
          <path d="M18 24 L18 76 A32 10 0 0 0 82 76 L82 24" fill="#ffb703" />
          <ellipse cx={50} cy={24} rx={32} ry={10} fill="#ffd166" />
        </g>
      );
      default: return <text x={50} y={60} textAnchor="middle">?</text>;
    }
  })();
  return <svg viewBox="0 0 100 100" width={size} height={size} role="img" aria-label={id}>{body}</svg>;
}
