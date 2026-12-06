import type { ReactNode } from 'react';

/** Lighten (amt > 0) or darken (amt < 0) a hex color. */
/** Metallic colors: stored as 'metal:<name>', drawn with a shiny gradient. */
export const METALS: Record<string, { name: string; base: string; stops: string[] }> = {
  gold: { name: 'Gold', base: '#d4a017', stops: ['#fff3b0', '#f5c842', '#b8860b', '#ffe680', '#a8780a'] },
  silver: { name: 'Silver', base: '#a8adb5', stops: ['#ffffff', '#d5d9de', '#8e959e', '#eef0f3', '#7d838c'] },
  bronze: { name: 'Bronze', base: '#b0703a', stops: ['#f6c28b', '#cd7f32', '#8a4f1d', '#e8a465', '#7a4318'] },
  rosegold: { name: 'Rose gold', base: '#d8958a', stops: ['#ffe1dc', '#e8a598', '#b76e64', '#f7c6bd', '#a65f56'] },
};
export const METAL_COLORS = Object.keys(METALS).map((k) => `metal:${k}`);
export const METAL_PACK = 'pack:metallic';
export const METAL_PACK_PRICE = 75;
const metalName = (c: string) => c.match(/^metal:([a-z]+)$/)?.[1] || c.match(/#m-([a-z]+)-/)?.[1];
export const isMetal = (c?: string) => !!c && !!metalName(c) && !!METALS[metalName(c)!];
/** CSS background for a swatch (works for hex and metal colors). */
export const swatchBg = (c: string) => {
  const m = isMetal(c) ? METALS[metalName(c)!] : null;
  return m ? `linear-gradient(135deg, ${m.stops.join(', ')})` : c;
};
/** SVG paint for a color; metals point at the gradient defs in that avatar. */
export const paint = (c: string, uid: string) => (isMetal(c) ? `url(#m-${metalName(c)}-${uid})` : c);
export function MetalDefs({ uid }: { uid: string }) {
  return (
    <defs>
      {Object.entries(METALS).map(([k, m]) => (
        <linearGradient key={k} id={`m-${k}-${uid}`} x1="0" y1="0" x2="1" y2="1">
          {m.stops.map((s, i) => <stop key={i} offset={i / (m.stops.length - 1)} stopColor={s} />)}
        </linearGradient>
      ))}
    </defs>
  );
}

export function shade(hex: string, amt: number) {
  if (isMetal(hex)) hex = METALS[metalName(hex)!].base;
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
