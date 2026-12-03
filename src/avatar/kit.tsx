import type { ReactNode } from 'react';

/** Lighten (amt > 0) or darken (amt < 0) a hex color. */
export function shade(hex: string, amt: number) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const t = amt < 0 ? 0 : 255, p = Math.abs(amt);
  r = Math.round((t - r) * p + r); g = Math.round((t - g) * p + g); b = Math.round((t - b) * p + b);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

export const INK = '#2d2140';
export const GOLD = '#f5b700';
export const GOLD_D = '#c98a00';

/** Draw something on the left side and mirror it to the right. */
export const Pair = ({ children }: { children: ReactNode }) => (
  <>
    {children}
    <g transform="translate(200 0) scale(-1 1)">{children}</g>
  </>
);

export const star = (cx: number, cy: number, r: number, inner = 0.45) => {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * inner;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push(`${(cx + rad * Math.cos(a)).toFixed(1)},${(cy + rad * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(' ');
};

export const heart = (cx: number, cy: number, s: number) =>
  `M${cx} ${cy + s * 0.9} C${cx - s * 1.4} ${cy} ${cx - s * 0.9} ${cy - s} ${cx} ${cy - s * 0.35} C${cx + s * 0.9} ${cy - s} ${cx + s * 1.4} ${cy} ${cx} ${cy + s * 0.9} Z`;

export const TORSO = 'M70 134 Q100 122 130 134 L134 196 Q100 202 66 196 Z';

export function Sleeves({ kind, color }: { kind: 'none' | 'short' | 'long' | 'puff'; color: string }) {
  const d = shade(color, -0.22);
  if (kind === 'none') return null;
  if (kind === 'puff')
    return (
      <Pair>
        <circle cx={70} cy={142} r={13} fill={color} stroke={d} strokeWidth={2} />
      </Pair>
    );
  const end = kind === 'short' ? [66, 158] : [59, 180];
  return (
    <Pair>
      <path d={`M73 138 L${end[0]} ${end[1]}`} stroke={d} strokeWidth={17} strokeLinecap="round" />
      <path d={`M73 138 L${end[0]} ${end[1]}`} stroke={color} strokeWidth={13} strokeLinecap="round" />
    </Pair>
  );
}
