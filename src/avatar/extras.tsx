/* Version 2 avatar items. Each map is looked up by the drawing functions in Avatar.tsx
   before the original items, so adding an item here is all it takes to draw it. */
import type { ReactNode } from 'react';
import { shade, INK, GOLD, GOLD_D, Pair, star, heart, TORSO, Sleeves } from './kit';

type Fn<A extends unknown[]> = Record<string, (...args: A) => ReactNode>;
const RAINBOW = ['#e63946', '#ff9f43', '#ffd23f', '#5bd16b', '#4fa3ff', '#9b6bff'];

// ---------------------------------------------------------------------------
// Eyes  (cx, cy = 82, iris color, side)
// ---------------------------------------------------------------------------
const openEye = (cx: number, cy: number, color: string, dx = 0, r = 5) => (
  <g>
    <ellipse cx={cx} cy={cy} rx={7} ry={8} fill="#fff" />
    <circle cx={cx + dx} cy={cy + 1} r={r} fill={color} />
    <circle cx={cx + dx} cy={cy + 1} r={r * 0.48} fill={INK} />
    <circle cx={cx + dx + 1.8} cy={cy - 1.5} r={1.6} fill="#fff" />
  </g>
);

export const eyes: Fn<[number, number, string, 'l' | 'r']> = {
  hearts: (cx, cy) => <path d={heart(cx, cy, 8)} fill="#ff4f9a" stroke="#c2185b" strokeWidth={1.5} />,
  dots: (cx, cy) => <g><circle cx={cx} cy={cy + 1} r={4} fill={INK} /><circle cx={cx + 1.4} cy={cy - 0.4} r={1.3} fill="#fff" /></g>,
  big: (cx, cy, color) => (
    <g>
      <ellipse cx={cx} cy={cy} rx={9} ry={10.5} fill="#fff" />
      <circle cx={cx} cy={cy + 1.5} r={7.5} fill={color} />
      <circle cx={cx} cy={cy + 1.5} r={3.8} fill={INK} />
      <circle cx={cx + 3} cy={cy - 2.5} r={2.6} fill="#fff" />
      <circle cx={cx - 3} cy={cy + 4.5} r={1.3} fill="#fff" />
    </g>
  ),
  side: (cx, cy, color) => openEye(cx, cy, color, 2.5),
  closed: (cx, cy) => <path d={`M${cx - 7} ${cy} Q${cx} ${cy + 6} ${cx + 7} ${cy}`} stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />,
  cateye: (cx, cy, color, side) => (
    <g>
      <path d={`M${cx - 8} ${cy + 1} Q${cx} ${cy - 9} ${cx + 8} ${cy + 1} Q${cx} ${cy + 7} ${cx - 8} ${cy + 1} Z`} fill="#fff" stroke={INK} strokeWidth={2} />
      <ellipse cx={cx} cy={cy + 0.5} rx={2.5} ry={4.5} fill={color} />
      <ellipse cx={cx} cy={cy + 0.5} rx={1} ry={3.5} fill={INK} />
      <path d={side === 'l' ? `M${cx - 8} ${cy} L${cx - 12} ${cy - 4}` : `M${cx + 8} ${cy} L${cx + 12} ${cy - 4}`} stroke={INK} strokeWidth={2.5} strokeLinecap="round" />
    </g>
  ),
  glam: (cx, cy, color, side) => (
    <g>
      <path d={`M${cx - 9} ${cy - 2} Q${cx} ${cy - 13} ${cx + 9} ${cy - 2} Q${cx} ${cy - 7} ${cx - 9} ${cy - 2} Z`} fill="#c77dff" opacity={0.7} />
      {openEye(cx, cy, color)}
      <path d={side === 'l' ? `M${cx - 7} ${cy - 3} L${cx - 12} ${cy - 6}` : `M${cx + 7} ${cy - 3} L${cx + 12} ${cy - 6}`} stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
    </g>
  ),
};

// ---------------------------------------------------------------------------
// Brows & mouths
// ---------------------------------------------------------------------------
export const brows: Fn<[string]> = {
  arched: (c) => <g stroke={c} strokeWidth={2.8} strokeLinecap="round" fill="none"><path d="M76 70 Q83 60 92 67" /><path d="M108 67 Q117 60 124 70" /></g>,
  angry: (c) => <g stroke={c} strokeWidth={3.5} strokeLinecap="round"><path d="M76 65 L92 71" /><path d="M108 71 L124 65" /></g>,
  worried: (c) => <g stroke={c} strokeWidth={3} strokeLinecap="round"><path d="M76 71 L91 65" /><path d="M109 65 L124 71" /></g>,
  short: (c) => <g stroke={c} strokeWidth={4} strokeLinecap="round"><path d="M80 68 L87 67" /><path d="M113 67 L120 68" /></g>,
};

export const mouths: Fn<[]> = {
  cat: () => <path d="M90 103 Q95 109 100 103 Q105 109 110 103" stroke={INK} strokeWidth={2.8} fill="none" strokeLinecap="round" strokeLinejoin="round" />,
  braces: () => (
    <g>
      <path d="M87 100 Q100 117 113 100 Z" fill="#fff" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
      <path d="M89 103 Q100 108 111 103" stroke="#9aa0b4" strokeWidth={1.6} fill="none" />
      {[92, 97, 103, 108].map((x) => <rect key={x} x={x - 1.3} y={103.5} width={2.6} height={2.6} fill="#7d8496" />)}
    </g>
  ),
  lipstick: () => <path d="M88 102 Q94 99 100 102 Q106 99 112 102 Q100 115 88 102 Z" fill="#e8457a" stroke="#b02a5a" strokeWidth={1.5} strokeLinejoin="round" />,
  gap: () => (
    <g>
      <path d="M88 100 Q100 116 112 100 Z" fill="#fff" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
      <rect x={98.5} y={100.5} width={3} height={4.5} fill="#7a2b3a" />
    </g>
  ),
  kiss: () => <g><path d={heart(100, 105, 5)} fill="#ff6f91" stroke="#c2185b" strokeWidth={1.3} /><path d="M112 96 l3 -3 M114 99 l4 -1" stroke="#ff6f91" strokeWidth={1.5} strokeLinecap="round" /></g>,
  flat: () => <path d="M91 105 H109" stroke={INK} strokeWidth={3} strokeLinecap="round" />,
};

// ---------------------------------------------------------------------------
// Hair
// ---------------------------------------------------------------------------
const hp = (color: string) => ({ fill: color, stroke: shade(color, -0.2), strokeWidth: 2, strokeLinejoin: 'round' as const });
const SIDE_SWEEP = 'M58 92 C50 38 84 28 104 30 C128 32 150 46 142 92 C138 70 132 58 120 52 C104 64 84 70 66 62 C62 72 60 82 58 92 Z';
const CENTER_PART = 'M58 86 C54 40 80 30 100 30 C120 30 146 40 142 86 C138 64 120 50 100 46 C80 50 62 64 58 86 Z';
const SMOOTH = 'M58 84 C54 40 80 30 100 30 C124 30 148 40 142 84 C136 62 120 52 100 52 C80 52 64 62 58 84 Z';
const LONG_BACK = 'M56 80 C48 34 80 24 100 24 C120 24 152 34 144 80 L154 170 C130 182 70 182 46 170 Z';
const MID_BACK = 'M56 80 C50 34 80 24 100 24 C120 24 150 34 144 80 L148 132 C120 140 80 140 52 132 Z';

export const hairBack: Fn<[string]> = {
  wavy: (c) => <path {...hp(c)} d="M56 80 C48 34 80 24 100 24 C120 24 152 34 144 80 C152 94 142 106 150 120 C142 134 152 140 146 150 C128 156 72 156 54 150 C48 140 58 134 50 120 C58 106 48 94 56 80 Z" />,
  highpony: (c) => (
    <g>
      <path {...hp(c)} d="M104 28 C130 6 168 30 154 92 C150 120 140 130 146 150 C128 136 138 100 134 78 C132 56 122 40 108 36 Z" />
      <circle cx={110} cy={28} r={6} fill="#ff8cc6" />
    </g>
  ),
  sidebraid: (c) => (
    <g>
      {Array.from({ length: 6 }, (_, i) => <ellipse key={i} cx={62 + i * 1.5} cy={100 + i * 14} rx={9} ry={9} {...hp(c)} />)}
      <rect x={63} y={180} width={14} height={6} rx={3} fill="#4fa3ff" />
    </g>
  ),
  locs: (c) => (
    <g stroke={shade(c, -0.2)} strokeWidth={1.5}>
      {[54, 62, 70, 130, 138, 146].map((x, i) => (
        <path key={x} d={`M${x} 60 Q${x + (i < 3 ? -6 : 6)} 110 ${x + (i < 3 ? -2 : 2)} ${150 + (i % 2) * 14}`} stroke={c} strokeWidth={9} strokeLinecap="round" fill="none" />
      ))}
      <ellipse cx={100} cy={64} rx={48} ry={40} fill={c} stroke="none" />
    </g>
  ),
  curtain: (c) => <path {...hp(c)} d={MID_BACK} />,
  bangs: (c) => <path {...hp(c)} d={LONG_BACK} />,
  halfup: (c) => (
    <g>
      <path {...hp(c)} d={LONG_BACK} />
      <circle cx={100} cy={22} r={13} {...hp(c)} />
    </g>
  ),
  puffs: (c) => (
    <Pair>
      <circle cx={62} cy={36} r={21} {...hp(c)} />
      <circle cx={74} cy={46} r={5} fill="#ffd23f" />
    </Pair>
  ),
  swoop: (c) => <path {...hp(c)} d={MID_BACK} />,
};

export const hairFront: Fn<[string]> = {
  pixie: (c) => <path {...hp(c)} d="M58 82 C54 40 82 30 104 32 C130 34 146 50 142 82 C138 64 130 56 118 54 L112 62 L104 54 C92 60 80 58 70 54 C63 60 60 70 58 82 Z" />,
  wavy: (c) => <path {...hp(c)} d={SIDE_SWEEP} />,
  highpony: (c) => <path {...hp(c)} d={SMOOTH} />,
  sidebraid: (c) => <path {...hp(c)} d={SIDE_SWEEP} />,
  locs: (c) => (
    <g>
      <path {...hp(c)} d="M58 80 C56 40 80 30 100 30 C120 30 144 40 142 80 C132 62 116 56 100 56 C84 56 68 62 58 80 Z" />
      <path d="M72 46 Q70 58 66 66 M86 38 Q86 50 84 58 M114 38 Q114 50 116 58 M128 46 Q130 58 134 66" stroke={shade(c, -0.25)} strokeWidth={2} fill="none" strokeLinecap="round" />
    </g>
  ),
  cornrows: (c) => (
    <g>
      <path {...hp(c)} d="M60 74 C60 42 80 34 100 34 C120 34 140 42 140 74 C128 58 114 52 100 52 C86 52 72 58 60 74 Z" />
      {[-24, -12, 0, 12, 24].map((o) => (
        <path key={o} d={`M${100 + o * 0.6} 36 Q${100 + o * 1.1} 46 ${100 + o * 1.5} ${56 - Math.abs(o) * 0.2}`} stroke={shade(c, -0.35)} strokeWidth={1.6} fill="none" strokeDasharray="2.5 1.5" />
      ))}
    </g>
  ),
  fauxhawk: (c) => (
    <g>
      <path fill={c} opacity={0.4} d="M62 72 C62 44 80 36 100 36 C120 36 138 44 138 72 C126 56 112 52 100 52 C88 52 74 56 62 72 Z" />
      <path {...hp(c)} d="M84 54 C82 40 86 22 100 14 C112 22 118 38 116 54 C108 50 92 50 84 54 Z" />
    </g>
  ),
  curtain: (c) => <path {...hp(c)} d="M58 90 C52 38 80 30 100 30 C120 30 148 38 142 90 C140 70 132 56 118 52 C110 58 104 58 100 48 C96 58 90 58 82 52 C68 56 60 70 58 90 Z" />,
  bowl: (c) => <path {...hp(c)} d="M56 86 C50 30 150 30 144 86 L142 66 Q100 58 58 66 Z" />,
  bangs: (c) => <path {...hp(c)} d="M58 92 C52 36 80 28 100 28 C120 28 148 36 142 92 L140 64 Q100 60 60 64 Z" />,
  messy: (c) => <path {...hp(c)} d="M58 84 L56 58 L66 60 L64 42 L78 48 L82 32 L94 42 L102 26 L110 42 L122 32 L124 48 L138 44 L136 60 L144 58 L142 84 C136 64 120 54 100 54 C80 54 64 64 58 84 Z" />,
  halfup: (c) => <path {...hp(c)} d={SIDE_SWEEP} />,
  puffs: (c) => <g><path {...hp(c)} d={CENTER_PART} /><path d="M100 32 L100 46" stroke={shade(c, -0.2)} strokeWidth={2} /></g>,
  undercut: (c) => (
    <g>
      <path fill={c} opacity={0.35} d="M60 82 C58 60 64 50 72 46 L72 70 Z M140 82 C142 60 136 50 128 46 L128 70 Z" />
      <path {...hp(c)} d="M66 64 C60 34 92 22 118 28 C138 32 146 44 136 62 C124 50 104 48 88 54 C80 56 72 60 66 64 Z" />
    </g>
  ),
  swoop: (c) => <path {...hp(c)} d="M58 90 C50 38 86 26 108 30 C134 34 150 50 142 90 C138 70 132 58 122 54 C112 70 90 82 70 78 C64 80 60 84 58 90 Z" />,
};

// ---------------------------------------------------------------------------
// Tops
// ---------------------------------------------------------------------------
const torsoEl = (color: string) => <path d={TORSO} fill={color} stroke={shade(color, -0.22)} strokeWidth={2} strokeLinejoin="round" />;
const collarEl = (skin: string) => <path d="M89 127 Q100 140 111 127 Z" fill={skin} />;

export const tops: Fn<[string, string, string]> = {
  polo: (c, skin) => (
    <g>
      <Sleeves kind="short" color={c} />{torsoEl(c)}{collarEl(skin)}
      <path d="M86 126 L96 138 L100 128 L104 138 L114 126" fill={shade(c, 0.3)} stroke={shade(c, -0.22)} strokeWidth={1.5} strokeLinejoin="round" />
      <path d="M100 136 V152" stroke={shade(c, -0.22)} strokeWidth={1.5} /><circle cx={100} cy={142} r={1.5} fill="#fff" /><circle cx={100} cy={149} r={1.5} fill="#fff" />
    </g>
  ),
  buttonup: (c) => (
    <g>
      <Sleeves kind="long" color={c} />{torsoEl(c)}
      <path d="M88 126 L96 138 L100 130 L104 138 L112 126" fill="#fff" stroke={shade(c, -0.22)} strokeWidth={1.5} strokeLinejoin="round" />
      <path d="M100 132 V198" stroke={shade(c, -0.25)} strokeWidth={1.5} />
      {[146, 160, 174, 188].map((y) => <circle key={y} cx={100} cy={y} r={1.8} fill="#fff" stroke={shade(c, -0.3)} strokeWidth={0.6} />)}
      <rect x={110} y={146} width={12} height={10} rx={2} fill="none" stroke={shade(c, -0.25)} strokeWidth={1.5} />
    </g>
  ),
  cardigan: (c, skin) => (
    <g>
      <Sleeves kind="long" color={c} />{torsoEl(c)}
      <path d="M90 128 L100 150 L110 128 L106 198 L94 198 Z" fill="#fff" />{collarEl(skin)}
      <path d="M90 128 L96 198 M110 128 L104 198" stroke={shade(c, -0.25)} strokeWidth={2} />
      {[160, 174, 188].map((y) => <circle key={y} cx={92} cy={y} r={2} fill={shade(c, -0.35)} />)}
      <path d="M67 192 Q100 198 133 192" stroke={shade(c, -0.22)} strokeWidth={5} fill="none" />
    </g>
  ),
  raglan: (c, skin) => (
    <g>
      <Sleeves kind="long" color={c} />
      <path d={TORSO} fill="#fff" stroke="#d6d6e0" strokeWidth={2} />
      <path d="M86 127 Q100 142 114 127" stroke={c} strokeWidth={5} fill={skin} />
      <path d="M72 134 L86 128 M128 134 L114 128" stroke={c} strokeWidth={6} />
    </g>
  ),
  vest: (c, skin) => (
    <g>
      <Sleeves kind="long" color="#ffffff" /><path d={TORSO} fill="#fff" stroke="#d6d6e0" strokeWidth={2} />
      <path d="M74 136 L92 132 L100 158 L108 132 L126 136 L132 196 Q100 202 68 196 Z" fill={c} stroke={shade(c, -0.22)} strokeWidth={2} strokeLinejoin="round" />
      <polygon points="90,172 96,164 102,172 96,180" fill={shade(c, 0.35)} /><polygon points="104,184 110,176 116,184 110,192" fill={shade(c, 0.35)} />
      <polygon points="80,186 86,178 92,186 86,194" fill={shade(c, -0.2)} />{collarEl(skin)}
    </g>
  ),
  flannel: (c, skin, clip) => (
    <g>
      <Sleeves kind="long" color={c} />{torsoEl(c)}
      <clipPath id={`${clip}f`}><path d={TORSO} /></clipPath>
      <g clipPath={`url(#${clip}f)`} opacity={0.45}>
        {[74, 92, 110, 128].map((x) => <rect key={x} x={x} y={120} width={6} height={90} fill={shade(c, -0.45)} />)}
        {[142, 160, 178].map((y) => <rect key={y} x={60} y={y} width={80} height={6} fill={shade(c, -0.45)} />)}
        {[82, 118].map((x) => <rect key={x} x={x} y={120} width={2} height={90} fill="#fff" />)}
      </g>
      {collarEl(skin)}
      <path d="M100 132 V198" stroke={shade(c, -0.35)} strokeWidth={1.5} />
    </g>
  ),
  tiedye: (_c, skin, clip) => (
    <g>
      <Sleeves kind="short" color={RAINBOW[4]} />{torsoEl('#fff')}
      <clipPath id={`${clip}t`}><path d={TORSO} /></clipPath>
      <g clipPath={`url(#${clip}t)`} opacity={0.85}>
        {RAINBOW.map((col, i) => <circle key={col} cx={100} cy={166} r={52 - i * 8} fill={col} />)}
        <circle cx={100} cy={166} r={6} fill="#fff" />
      </g>
      {collarEl(skin)}
    </g>
  ),
  puffer: (c) => (
    <g>
      <Pair><path d="M73 138 L59 180" stroke={shade(c, -0.22)} strokeWidth={21} strokeLinecap="round" /><path d="M73 138 L59 180" stroke={c} strokeWidth={17} strokeLinecap="round" /></Pair>
      <path d="M66 134 Q100 120 134 134 L138 198 Q100 204 62 198 Z" fill={c} stroke={shade(c, -0.22)} strokeWidth={2} />
      {[150, 166, 182].map((y) => <path key={y} d={`M65 ${y} Q100 ${y + 5} 135 ${y}`} stroke={shade(c, -0.2)} strokeWidth={2} fill="none" />)}
      <path d="M100 128 V200" stroke={shade(c, -0.35)} strokeWidth={2.5} />
      <path d="M84 126 Q100 120 116 126 L114 136 Q100 132 86 136 Z" fill={shade(c, -0.15)} />
    </g>
  ),
  labcoat: (c, skin) => (
    <g>
      <Sleeves kind="long" color="#fafafe" />
      <path d={TORSO} fill="#fafafe" stroke="#c9c9d8" strokeWidth={2} />
      <path d="M90 128 L100 160 L110 128 L106 198 L94 198 Z" fill={c} />{collarEl(skin)}
      <path d="M88 128 L98 160 L92 198 M112 128 L102 160 L108 198" stroke="#c9c9d8" strokeWidth={2} fill="none" />
      <rect x={112} y={156} width={14} height={14} rx={2} fill="none" stroke="#c9c9d8" strokeWidth={1.5} />
      <path d="M116 150 V158 M121 148 V158" stroke="#4fa3ff" strokeWidth={2} /><path d="M118.5 149 V158" stroke="#e63946" strokeWidth={2} />
    </g>
  ),
  karate: (c) => (
    <g>
      <Sleeves kind="long" color="#fbfbff" />
      <path d={TORSO} fill="#fbfbff" stroke="#cfcfdf" strokeWidth={2} />
      <path d="M88 126 L112 176 M112 126 L96 160" stroke="#cfcfdf" strokeWidth={3} />
      <rect x={66} y={174} width={68} height={9} fill={c} />
      <path d="M92 182 L86 198 M104 182 L110 198" stroke={c} strokeWidth={5} strokeLinecap="round" />
    </g>
  ),
  dino: (c) => (
    <g>
      <Pair>{[0, 1, 2].map((i) => <path key={i} d={`M${70 - i * 3} ${150 + i * 14} l-8 6 l8 4 Z`} fill="#ffd23f" />)}</Pair>
      <Sleeves kind="long" color={c} />{torsoEl(c)}
      <ellipse cx={100} cy={174} rx={18} ry={20} fill={shade(c, 0.45)} />
      <path d="M76 136 Q100 152 124 136 Q120 124 100 124 Q80 124 76 136 Z" fill={shade(c, -0.2)} />
      {[90, 100, 110].map((x) => <path key={x} d={`M${x - 4} 128 L${x} 118 L${x + 4} 128 Z`} fill="#ffd23f" />)}
    </g>
  ),
  rainbow: (_c, skin, clip) => (
    <g>
      <Sleeves kind="long" color={RAINBOW[5]} />{torsoEl(RAINBOW[0])}
      <clipPath id={`${clip}r`}><path d={TORSO} /></clipPath>
      <g clipPath={`url(#${clip}r)`}>{RAINBOW.map((col, i) => <rect key={col} x={60} y={124 + i * 13} width={80} height={13} fill={col} />)}</g>
      {collarEl(skin)}
    </g>
  ),
};

// ---------------------------------------------------------------------------
// Bottoms
// ---------------------------------------------------------------------------
const PANTS = 'M70 188 H130 L127 242 H104 L100 212 L96 242 H73 Z';
const SKIRT = 'M70 188 H130 L142 224 Q100 232 58 224 Z';
const bp = (c: string) => ({ fill: c, stroke: shade(c, -0.22), strokeWidth: 2, strokeLinejoin: 'round' as const });

export const bottoms: Fn<[string, string]> = {
  joggers: (c) => <g><path {...bp(c)} d={PANTS} /><Pair><rect x={73} y={234} width={24} height={8} rx={3} fill={shade(c, -0.25)} /></Pair><path d="M96 190 l-2 8 M104 190 l2 8" stroke="#fff" strokeWidth={1.5} /></g>,
  plaidskirt: (c, clip) => (
    <g>
      <path {...bp(c)} d={SKIRT} />
      <clipPath id={`${clip}p`}><path d={SKIRT} /></clipPath>
      <g clipPath={`url(#${clip}p)`} opacity={0.4}>
        {[72, 88, 104, 120, 136].map((x) => <rect key={x} x={x} y={186} width={4} height={50} fill={shade(c, -0.5)} />)}
        {[198, 212].map((y) => <rect key={y} x={56} y={y} width={90} height={4} fill={shade(c, -0.5)} />)}
      </g>
    </g>
  ),
  ripped: (c) => (
    <g>
      <path {...bp(c)} d={PANTS} />
      <Pair><path d="M78 220 Q84 216 90 221 Q84 226 78 220 Z" fill="var(--skin)" /><path d="M78 220 l3 -1 m3 2 l3 -1" stroke="#fff" strokeWidth={1} /></Pair>
    </g>
  ),
  track: (c) => <g><path {...bp(c)} d={PANTS} /><Pair><path d="M73 190 L75 242" stroke="#fff" strokeWidth={3.5} /></Pair></g>,
  bikeshorts: (c) => <path {...bp(c)} d="M74 188 H126 L125 214 H104 L100 204 L96 214 H75 Z" />,
  flares: (c) => <path {...bp(c)} d="M70 188 H130 L128 222 L134 244 H104 L100 214 L96 244 H66 L72 222 Z" />,
  sparkleskirt: (c) => (
    <g>
      <path {...bp(c)} d={SKIRT} />
      {[[80, 204], [96, 216], [112, 206], [126, 218], [70, 218], [102, 196]].map(([x, y], i) => <polygon key={i} points={star(x, y, 3.5)} fill="#fff" opacity={0.9} />)}
    </g>
  ),
};

// ---------------------------------------------------------------------------
// Shoes (left foot; mirrored by the caller)
// ---------------------------------------------------------------------------
export const shoes: Fn<[string]> = {
  maryjanes: (c) => <g><path d="M73 243 Q73 238 80 238 H92 Q99 238 99 245 V249 H73 Z" fill={c} stroke={shade(c, -0.25)} strokeWidth={2} /><path d="M80 238 L90 243" stroke={shade(c, -0.3)} strokeWidth={2.5} /><circle cx={90} cy={243} r={1.6} fill={GOLD} /></g>,
  cleats: (c) => (
    <g>
      <path d="M73 243 Q73 236 80 236 H92 Q99 236 99 244 V248 H73 Z" fill={c} stroke={shade(c, -0.25)} strokeWidth={2} />
      <rect x={72} y={247} width={28} height={3} fill="#333" />{[76, 84, 92].map((x) => <rect key={x} x={x} y={250} width={3} height={3} fill="#333" />)}
    </g>
  ),
  lightup: (c) => (
    <g>
      <path d="M73 243 Q73 236 80 236 H92 Q99 236 99 244 V248 H73 Z" fill={c} stroke={shade(c, -0.25)} strokeWidth={2} />
      <rect x={72} y={247} width={28} height={5} rx={2.5} fill="#fff" stroke="#ccc" />
      {['#ff4f9a', '#4fa3ff', '#5bd16b', '#ffd23f'].map((col, i) => <circle key={col} cx={77 + i * 6} cy={249.5} r={1.6} fill={col} />)}
    </g>
  ),
  cowboy: (c) => (
    <g>
      <path d="M78 222 H95 V240 Q104 242 104 248 V251 H72 V246 Q72 240 78 240 Z" fill={c} stroke={shade(c, -0.3)} strokeWidth={2} />
      <path d="M80 228 Q86 234 92 228" stroke={GOLD} strokeWidth={1.5} fill="none" /><rect x={72} y={249} width={6} height={4} fill={shade(c, -0.35)} />
    </g>
  ),
  ballet: (c) => <g><path d="M74 245 Q74 240 82 240 H92 Q98 240 98 246 V249 H74 Z" fill={c} stroke={shade(c, -0.2)} strokeWidth={1.5} /><path d="M80 240 L92 226 M92 240 L80 228" stroke={c} strokeWidth={2} /></g>,
  clogs: (c) => (
    <g>
      <path d="M72 246 Q70 236 82 235 H90 Q101 236 100 246 V250 H72 Z" fill={c} stroke={shade(c, -0.25)} strokeWidth={2} />
      {[[80, 240], [87, 239], [94, 241], [83, 245], [91, 245]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={1.5} fill={shade(c, -0.3)} />)}
    </g>
  ),
  bunnyslippers: () => (
    <g>
      <ellipse cx={76} cy={232} rx={3} ry={8} fill="#fff" stroke="#ddd" /><ellipse cx={83} cy={231} rx={3} ry={8} fill="#fff" stroke="#ddd" />
      <ellipse cx={86} cy={245} rx={15} ry={8} fill="#fff" stroke="#ddd" strokeWidth={1.5} />
      <circle cx={92} cy={243} r={1.4} fill={INK} /><circle cx={86} cy={243} r={1.4} fill={INK} /><circle cx={89} cy={246} r={1.4} fill="#ff8aa8" />
    </g>
  ),
};

// ---------------------------------------------------------------------------
// Hats
// ---------------------------------------------------------------------------
export const hats: Fn<[string]> = {
  bucket: (c) => <g><path d="M62 52 Q64 24 100 24 Q136 24 138 52 Z" fill={c} stroke={shade(c, -0.22)} strokeWidth={2} /><path d="M48 56 Q100 44 152 56 L146 66 Q100 56 54 66 Z" fill={shade(c, -0.15)} stroke={shade(c, -0.25)} strokeWidth={2} /></g>,
  sunhat: (c) => (
    <g>
      <ellipse cx={100} cy={52} rx={66} ry={13} fill={c} stroke={shade(c, -0.22)} strokeWidth={2} />
      <path d="M68 50 Q70 22 100 22 Q130 22 132 50 Z" fill={c} stroke={shade(c, -0.22)} strokeWidth={2} />
      <path d="M69 44 Q100 50 131 44" stroke="#ff8cc6" strokeWidth={6} fill="none" /><circle cx={124} cy={44} r={5} fill="#ffd23f" />
    </g>
  ),
  cowboy: (c) => (
    <g>
      <path d="M40 50 Q50 64 100 60 Q150 64 160 50 Q150 58 100 54 Q50 58 40 50 Z" fill={shade(c, -0.1)} stroke={shade(c, -0.3)} strokeWidth={2} />
      <path d="M70 56 Q66 20 86 22 Q100 30 114 22 Q134 20 130 56 Z" fill={c} stroke={shade(c, -0.3)} strokeWidth={2} />
      <path d="M71 48 Q100 54 129 48" stroke={shade(c, -0.4)} strokeWidth={4} fill="none" />
    </g>
  ),
  pirate: () => (
    <g>
      <path d="M46 52 Q60 18 100 16 Q140 18 154 52 Q100 40 46 52 Z" fill="#222233" stroke="#000" strokeWidth={2} />
      <path d="M50 50 Q100 38 150 50" stroke={GOLD} strokeWidth={2.5} fill="none" />
      <circle cx={100} cy={32} r={6} fill="#fff" /><circle cx={98} cy={31} r={1.3} fill="#222" /><circle cx={102} cy={31} r={1.3} fill="#222" />
      <path d="M92 40 L108 44 M108 40 L92 44" stroke="#fff" strokeWidth={2} />
    </g>
  ),
  chef: () => (
    <g>
      {[[80, 24], [100, 16], [120, 24], [90, 30], [110, 30]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={14} fill="#fff" stroke="#ddd" strokeWidth={1.5} />)}
      <rect x={70} y={34} width={60} height={20} rx={4} fill="#fff" stroke="#ddd" strokeWidth={1.5} />
    </g>
  ),
  gradcap: (c) => (
    <g>
      <path d="M68 44 Q100 54 132 44 L130 58 Q100 66 70 58 Z" fill={c} />
      <polygon points="100,18 158,36 100,52 42,36" fill={c} stroke={shade(c, -0.3)} strokeWidth={2} />
      <path d="M100 35 L140 42 L142 66" stroke={GOLD} strokeWidth={2.5} fill="none" /><rect x={139} y={64} width={6} height={10} rx={2} fill={GOLD} />
    </g>
  ),
  propeller: (c) => (
    <g>
      <path d="M58 64 C56 30 80 22 100 22 C120 22 144 30 142 64 Z" fill={c} stroke={shade(c, -0.22)} strokeWidth={2} />
      <path d="M58 64 C70 52 80 26 100 22 C90 40 86 54 84 64 Z" fill="#ffd23f" opacity={0.85} /><path d="M142 64 C130 52 120 26 100 22 C110 40 114 54 116 64 Z" fill="#4fa3ff" opacity={0.85} />
      <path d="M100 22 V12" stroke="#555" strokeWidth={2} />
      <ellipse cx={86} cy={10} rx={14} ry={4} fill="#e63946" /><ellipse cx={114} cy={10} rx={14} ry={4} fill="#5bd16b" /><circle cx={100} cy={10} r={3} fill="#555" />
    </g>
  ),
  unicorn: () => (
    <g>
      <path d="M60 72 C60 40 82 32 100 32 C118 32 140 40 140 72" stroke="#ff8cc6" strokeWidth={6} fill="none" strokeLinecap="round" />
      <path d="M93 36 L100 4 L107 36 Z" fill="#ffd23f" stroke={GOLD_D} strokeWidth={1.5} strokeLinejoin="round" />
      <path d="M95 28 L105 24 M96 20 L104 17" stroke={GOLD_D} strokeWidth={1.5} />
      <Pair><path d="M72 42 L70 26 L82 36 Z" fill="#fff" stroke="#ddd" /></Pair>
      <circle cx={118} cy={36} r={4} fill="#c77dff" /><circle cx={126} cy={42} r={3.5} fill="#ff8cc6" />
    </g>
  ),
  viking: () => (
    <g>
      <Pair><path d="M64 50 C48 46 40 30 44 14 C50 28 58 34 70 38 Z" fill="#fffaf0" stroke="#d9d2c0" strokeWidth={2} /></Pair>
      <path d="M58 60 C56 30 80 22 100 22 C120 22 144 30 142 60 Z" fill="#a7abc2" stroke="#7d8196" strokeWidth={2} />
      <rect x={56} y={54} width={88} height={10} rx={4} fill="#8d6748" /><path d="M100 22 V54" stroke="#7d8196" strokeWidth={4} />
    </g>
  ),
  beret: (c) => <g><ellipse cx={92} cy={38} rx={46} ry={16} fill={c} stroke={shade(c, -0.22)} strokeWidth={2} transform="rotate(-10 92 38)" /><path d="M96 22 l2 -7" stroke={shade(c, -0.3)} strokeWidth={3} strokeLinecap="round" /></g>,
  tophat: (c) => (
    <g>
      <rect x={72} y={0} width={56} height={46} rx={3} fill={c} stroke={shade(c, -0.3)} strokeWidth={2} />
      <rect x={72} y={32} width={56} height={9} fill="#e63946" />
      <ellipse cx={100} cy={48} rx={44} ry={8} fill={c} stroke={shade(c, -0.3)} strokeWidth={2} />
    </g>
  ),
  halo: () => <ellipse cx={100} cy={18} rx={28} ry={7} fill="none" stroke="#ffd23f" strokeWidth={5} style={{ filter: 'drop-shadow(0 0 3px #ffe680)' }} />,
  clips: () => (
    <g>
      <polygon points={star(70, 54, 6)} fill="#ffd23f" stroke={GOLD_D} />
      <path d={heart(130, 52, 6)} fill="#ff4f9a" />
      <rect x={60} y={64} width={14} height={4} rx={2} fill="#4fa3ff" transform="rotate(-30 67 66)" />
      <rect x={126} y={64} width={14} height={4} rx={2} fill="#5bd16b" transform="rotate(30 133 66)" />
    </g>
  ),
  antennae: (c) => (
    <g>
      <path d="M60 72 C60 40 82 32 100 32 C118 32 140 40 140 72" stroke={c} strokeWidth={6} fill="none" strokeLinecap="round" />
      <Pair><path d="M78 38 Q70 26 76 18 Q82 12 74 4" stroke="#555" strokeWidth={2} fill="none" /><circle cx={74} cy={4} r={6} fill={c} stroke={shade(c, -0.3)} /></Pair>
    </g>
  ),
};

// ---------------------------------------------------------------------------
// Glasses
// ---------------------------------------------------------------------------
export const glasses: Fn<[string]> = {
  aviator: () => (
    <g stroke={GOLD_D} strokeWidth={2}>
      <path d="M70 76 H96 Q96 94 84 94 Q70 94 70 76 Z M104 76 H130 Q130 94 116 94 Q104 94 104 76 Z" fill="#5a6b8c" opacity={0.85} />
      <path d="M96 78 Q100 74 104 78 M70 76 H130" fill="none" />
      <path d="M74 80 L80 86" stroke="#fff" opacity={0.6} />
    </g>
  ),
  goggles: () => (
    <g>
      <path d="M58 80 H142" stroke="#2ec4b6" strokeWidth={5} />
      <ellipse cx={84} cy={82} rx={12} ry={10} fill="rgba(79,163,255,.55)" stroke="#2ec4b6" strokeWidth={4} />
      <ellipse cx={116} cy={82} rx={12} ry={10} fill="rgba(79,163,255,.55)" stroke="#2ec4b6" strokeWidth={4} />
    </g>
  ),
  monocle: () => <g><circle cx={116} cy={82} r={11} fill="rgba(255,255,255,.2)" stroke={GOLD} strokeWidth={2.5} /><path d="M126 88 Q132 110 124 130" stroke={GOLD} strokeWidth={1.2} fill="none" /></g>,
  '3d': () => (
    <g>
      <rect x={70} y={73} width={60} height={20} rx={3} fill="#fff" stroke="#ddd" />
      <rect x={74} y={76} width={21} height={14} rx={2} fill="#ff3b3b" opacity={0.75} />
      <rect x={105} y={76} width={21} height={14} rx={2} fill="#2f8bff" opacity={0.75} />
    </g>
  ),
  rainbow: (clip) => (
    <g>
      <clipPath id={`${clip}g`}><path d="M70 76 H96 Q96 92 84 92 Q70 92 70 76 Z M104 76 H130 Q130 92 116 92 Q104 92 104 76 Z" /></clipPath>
      <g clipPath={`url(#${clip}g)`}>{RAINBOW.map((col, i) => <rect key={col} x={68} y={76 + i * 2.8} width={64} height={2.9} fill={col} />)}</g>
      <path d="M66 76 H134" stroke="#fff" strokeWidth={3} /><path d="M66 76 H134" stroke={INK} strokeWidth={1.2} />
    </g>
  ),
  thick: () => <g fill="none" stroke="#1d1d2b" strokeWidth={5}><rect x={71} y={73} width={25} height={18} rx={3} /><rect x={104} y={73} width={25} height={18} rx={3} /><path d="M96 80 H104" /></g>,
  eyepatch: () => <g><path d="M60 66 L140 92" stroke="#222" strokeWidth={2.5} /><ellipse cx={116} cy={83} rx={11} ry={10} fill="#222" /></g>,
};

// ---------------------------------------------------------------------------
// Jewelry (earrings drawn at the left ear and mirrored)
// ---------------------------------------------------------------------------
export const earrings: Fn<[]> = {
  moons: () => <path d="M62 96 A5 5 0 1 0 62 104 A4 4 0 1 1 62 96 Z" fill="#ffd23f" stroke={GOLD_D} strokeWidth={0.8} />,
  bolts: () => <path d="M61 93 L57 100 H61 L59 106 L65 98 H61 L63 93 Z" fill="#ffd23f" stroke={GOLD_D} strokeWidth={0.8} />,
  cherries: () => <g><path d="M60 92 Q62 96 58 100 M60 92 Q62 96 64 101" stroke="#3fae5a" strokeWidth={1.2} fill="none" /><circle cx={58} cy={101} r={2.6} fill="#e63946" /><circle cx={64} cy={102} r={2.6} fill="#e63946" /></g>,
  flowers: () => <g>{[0, 72, 144, 216, 288].map((r) => <circle key={r} cx={60 + 2.6 * Math.cos((r * Math.PI) / 180)} cy={96 + 2.6 * Math.sin((r * Math.PI) / 180)} r={1.9} fill="#ff8cc6" />)}<circle cx={60} cy={96} r={1.3} fill="#ffd23f" /></g>,
  rainbows: () => <g>{RAINBOW.slice(0, 4).map((col, i) => <path key={col} d={`M${54 + i * 1.3} 101 A${6 - i * 1.3} ${6 - i * 1.3} 0 0 1 ${66 - i * 1.3} 101`} stroke={col} strokeWidth={1.3} fill="none" />)}</g>,
  drops: () => <g><path d="M60 92 V95" stroke={GOLD} strokeWidth={1.2} /><path d="M60 95 Q65 101 60 104 Q55 101 60 95 Z" fill="#7cd6ff" stroke="#3aa0d0" strokeWidth={0.8} /></g>,
  feathers: () => <g><path d="M60 92 V95" stroke={GOLD} strokeWidth={1.2} /><path d="M60 95 Q66 102 60 112 Q55 102 60 95 Z" fill="#2ec4b6" /><path d="M60 97 V111" stroke="#1a8a80" strokeWidth={0.8} /></g>,
};

export const necklaces: Fn<[]> = {
  bowtie: () => <g><path d="M100 130 L88 123 L88 137 Z M100 130 L112 123 L112 137 Z" fill="#e63946" stroke="#a8232f" strokeWidth={1.5} strokeLinejoin="round" /><circle cx={100} cy={130} r={3.5} fill="#a8232f" /></g>,
  tie: () => <g><path d="M96 128 H104 L102 134 H98 Z" fill="#3d5a80" /><path d="M98 134 H102 L106 176 L100 184 L94 176 Z" fill="#3d5a80" stroke="#263a55" strokeWidth={1.2} /><path d="M96 150 L104 146 M95 162 L105 158" stroke="#ffd23f" strokeWidth={2} /></g>,
  scarf: () => <g><path d="M82 124 Q100 140 118 124 L120 134 Q100 150 80 134 Z" fill="#e63946" /><path d="M108 138 L112 170 L102 172 L100 140 Z" fill="#e63946" stroke="#a8232f" strokeWidth={1} /><path d="M104 166 v6 M108 165 v6" stroke="#fff" strokeWidth={1.5} /></g>,
  bandana: () => <g><path d="M84 126 Q100 134 116 126 L100 152 Z" fill="#e63946" stroke="#a8232f" strokeWidth={1.2} strokeLinejoin="round" />{[[96, 134], [104, 134], [100, 142]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={1.4} fill="#fff" />)}</g>,
  choker: () => <g><path d="M91 120 Q100 124 109 120" stroke="#222233" strokeWidth={3.5} fill="none" /><circle cx={100} cy={124} r={2.4} fill="#c77dff" /></g>,
  whistle: () => <g><path d="M86 128 Q100 150 114 128" stroke="#e63946" strokeWidth={1.8} fill="none" /><rect x={94} y={142} width={12} height={8} rx={3} fill="#c9c9d4" stroke="#8b8b99" /><circle cx={98} cy={146} r={1.6} fill="#555" /></g>,
  lei: () => <g>{Array.from({ length: 9 }, (_, i) => { const t = i / 8; return <circle key={i} cx={84 + 32 * t} cy={128 + 20 * 4 * t * (1 - t)} r={4} fill={['#ff8cc6', '#ffd23f', '#ff6b6b'][i % 3]} stroke="#fff" strokeWidth={0.8} />; })}</g>,
};

export const bracelets: Fn<[]> = {
  beads: () => <g>{[-6, -3, 0, 3, 6].map((o, i) => <circle key={o} cx={59 + o} cy={180 + Math.abs(o) * 0.2} r={2} fill={RAINBOW[i]} />)}</g>,
  sweatband: () => <rect x={51} y={175} width={16} height={9} rx={4} fill="#ff6b6b" stroke="#c94b4b" transform="rotate(-15 59 180)" />,
  silver: () => <ellipse cx={59} cy={180} rx={8.5} ry={4} fill="none" stroke="#c9ccd8" strokeWidth={4} />,
  pearls: () => <g>{[-6, -3, 0, 3, 6].map((o) => <circle key={o} cx={59 + o} cy={181} r={2} fill="#fffaf0" stroke="#d9d2c0" strokeWidth={0.6} />)}</g>,
  glow: () => <ellipse cx={59} cy={180} rx={8} ry={3.5} fill="none" stroke="#7dff8a" strokeWidth={3} style={{ filter: 'drop-shadow(0 0 3px #7dff8a)' }} />,
};

// ---------------------------------------------------------------------------
// Back items
// ---------------------------------------------------------------------------
export const backItems: Fn<[string]> = {
  fairy: (c) => (
    <Pair>
      <path d="M84 146 C66 100 26 98 30 132 C32 150 60 156 84 152 Z" fill={c} opacity={0.45} stroke={shade(c, -0.2)} strokeWidth={1.5} />
      <path d="M84 158 C64 160 44 178 54 196 C62 208 80 190 86 168 Z" fill={c} opacity={0.35} stroke={shade(c, -0.2)} strokeWidth={1.5} />
      <circle cx={48} cy={124} r={3} fill="#fff" opacity={0.9} /><circle cx={62} cy={182} r={2} fill="#fff" opacity={0.9} />
    </Pair>
  ),
  bat: () => (
    <Pair>
      <path d="M80 146 L44 112 Q40 128 26 128 Q30 142 18 148 Q32 154 30 166 Q46 160 52 172 Q62 160 80 168 Z" fill="#3a2d4f" stroke="#1f1730" strokeWidth={2} strokeLinejoin="round" />
    </Pair>
  ),
  guitar: () => (
    <g transform="rotate(-35 100 160)">
      <rect x={96} y={60} width={8} height={70} fill="#8d6748" />
      <rect x={93} y={52} width={14} height={12} rx={2} fill="#5a3f2a" />
      <ellipse cx={100} cy={150} rx={26} ry={22} fill="#e07a2e" stroke="#9a4d14" strokeWidth={2} />
      <ellipse cx={100} cy={176} rx={30} ry={24} fill="#e07a2e" stroke="#9a4d14" strokeWidth={2} />
    </g>
  ),
  skateboard: (c) => (
    <g transform="rotate(25 100 165)">
      <rect x={90} y={96} width={20} height={130} rx={10} fill={c} stroke={shade(c, -0.3)} strokeWidth={2} />
      {[110, 210].map((y) => <g key={y}><circle cx={86} cy={y} r={5} fill="#ffd23f" /><circle cx={114} cy={y} r={5} fill="#ffd23f" /></g>)}
    </g>
  ),
  balloons: () => (
    <g>
      <path d="M143 186 Q150 120 160 64 M143 186 Q160 130 182 82 M143 186 Q140 120 136 90" stroke="#888" strokeWidth={1} fill="none" />
      <ellipse cx={160} cy={50} rx={14} ry={17} fill="#ff4f9a" /><ellipse cx={183} cy={68} rx={12} ry={15} fill="#4fa3ff" /><ellipse cx={136} cy={76} rx={12} ry={15} fill="#ffd23f" />
      <path d="M155 42 Q157 38 161 37" stroke="#fff" strokeWidth={2} fill="none" />
    </g>
  ),
  shell: () => (
    <g>
      <ellipse cx={100} cy={158} rx={54} ry={50} fill="#3fae5a" stroke="#287a3c" strokeWidth={3} />
      {[[56, 140], [144, 140], [52, 172], [148, 172], [100, 112]].map(([x, y], i) => <polygon key={i} points={`${x - 8},${y} ${x - 4},${y - 7} ${x + 4},${y - 7} ${x + 8},${y} ${x + 4},${y + 7} ${x - 4},${y + 7}`} fill="#7ccf6b" />)}
    </g>
  ),
  kite: () => (
    <g>
      <path d="M143 186 Q168 130 168 52" stroke="#888" strokeWidth={1} fill="none" />
      <polygon points="168,10 190,40 168,70 146,40" fill="#ff6b6b" stroke="#c94b4b" strokeWidth={1.5} />
      <path d="M168 10 V70 M146 40 H190" stroke="#fff" strokeWidth={1.5} />
      <path d="M168 70 Q160 80 170 88 Q178 96 168 104" stroke="#ffd23f" strokeWidth={2} fill="none" />
    </g>
  ),
};

// ---------------------------------------------------------------------------
// Pets (at the avatar's feet, right side; center x = 168)
// ---------------------------------------------------------------------------
const cx = 168, hy = 220, by = 244;
const face = (light = false) => (
  <g>
    <circle cx={cx - 5.5} cy={hy} r={2.4} fill={light ? '#fff' : INK} /><circle cx={cx + 5.5} cy={hy} r={2.4} fill={light ? '#fff' : INK} />
    <ellipse cx={cx - 10} cy={hy + 6} rx={3} ry={2} fill="#ff8aa8" opacity={0.5} /><ellipse cx={cx + 10} cy={hy + 6} rx={3} ry={2} fill="#ff8aa8" opacity={0.5} />
  </g>
);
const blob = (c: string, d: string, belly?: string) => (
  <g>
    <ellipse cx={cx} cy={by} rx={17} ry={13} fill={c} stroke={d} strokeWidth={1.5} />
    {belly && <ellipse cx={cx} cy={by + 2} rx={9} ry={8} fill={belly} />}
  </g>
);
const head = (c: string, d: string, r = 15) => <circle cx={cx} cy={hy} r={r} fill={c} stroke={d} strokeWidth={1.5} />;

export const pets: Fn<[]> = {
  turtle: () => (
    <g>
      <ellipse cx={cx - 18} cy={by + 6} rx={6} ry={4} fill="#9be37f" /><ellipse cx={cx + 18} cy={by + 6} rx={6} ry={4} fill="#9be37f" />
      <ellipse cx={cx} cy={by} rx={20} ry={13} fill="#3fae5a" stroke="#287a3c" strokeWidth={2} />
      <path d={`M${cx - 10} ${by - 4} h20 M${cx} ${by - 12} v16`} stroke="#287a3c" strokeWidth={1.5} />
      {head('#9be37f', '#5ca84a', 12)}{face()}<path d={`M${cx - 3} ${hy + 6} Q${cx} ${hy + 8} ${cx + 3} ${hy + 6}`} stroke={INK} strokeWidth={1.2} fill="none" />
    </g>
  ),
  owl: () => (
    <g>
      {blob('#a87b50', '#7a5536', '#f2dcc0')}
      <path d={`M${cx - 14} ${hy - 8} L${cx - 12} ${hy - 20} L${cx - 4} ${hy - 12} Z M${cx + 14} ${hy - 8} L${cx + 12} ${hy - 20} L${cx + 4} ${hy - 12} Z`} fill="#a87b50" />
      {head('#a87b50', '#7a5536')}
      <circle cx={cx - 6} cy={hy} r={6} fill="#fff" /><circle cx={cx + 6} cy={hy} r={6} fill="#fff" />
      <circle cx={cx - 6} cy={hy} r={3} fill={INK} /><circle cx={cx + 6} cy={hy} r={3} fill={INK} />
      <path d={`M${cx - 2.5} ${hy + 6} L${cx + 2.5} ${hy + 6} L${cx} ${hy + 10} Z`} fill="#ff9f43" />
    </g>
  ),
  frog: () => (
    <g>
      {blob('#5bd16b', '#2f9a40', '#c8f5b0')}
      <ellipse cx={cx} cy={hy + 2} rx={17} ry={12} fill="#5bd16b" stroke="#2f9a40" strokeWidth={1.5} />
      <circle cx={cx - 8} cy={hy - 9} r={6} fill="#5bd16b" stroke="#2f9a40" strokeWidth={1.5} /><circle cx={cx + 8} cy={hy - 9} r={6} fill="#5bd16b" stroke="#2f9a40" strokeWidth={1.5} />
      <circle cx={cx - 8} cy={hy - 9} r={3} fill={INK} /><circle cx={cx + 8} cy={hy - 9} r={3} fill={INK} />
      <path d={`M${cx - 8} ${hy + 4} Q${cx} ${hy + 10} ${cx + 8} ${hy + 4}`} stroke={INK} strokeWidth={1.5} fill="none" />
    </g>
  ),
  pig: () => (
    <g>
      {blob('#ffb3c7', '#e0849e')}
      <path d={`M${cx - 13} ${hy - 8} L${cx - 13} ${hy - 20} L${cx - 3} ${hy - 13} Z M${cx + 13} ${hy - 8} L${cx + 13} ${hy - 20} L${cx + 3} ${hy - 13} Z`} fill="#ffb3c7" stroke="#e0849e" />
      {head('#ffb3c7', '#e0849e')}{face()}
      <ellipse cx={cx} cy={hy + 6} rx={6} ry={4} fill="#ff8fab" /><circle cx={cx - 2} cy={hy + 6} r={1} fill="#b0506a" /><circle cx={cx + 2} cy={hy + 6} r={1} fill="#b0506a" />
    </g>
  ),
  koala: () => (
    <g>
      {blob('#a9adbd', '#7d8196', '#e6e8f0')}
      <circle cx={cx - 14} cy={hy - 6} r={8} fill="#a9adbd" stroke="#7d8196" /><circle cx={cx + 14} cy={hy - 6} r={8} fill="#a9adbd" stroke="#7d8196" />
      <circle cx={cx - 14} cy={hy - 6} r={4} fill="#ffd6e0" /><circle cx={cx + 14} cy={hy - 6} r={4} fill="#ffd6e0" />
      {head('#a9adbd', '#7d8196')}{face()}<ellipse cx={cx} cy={hy + 5} rx={3.5} ry={4.5} fill="#3a3a48" />
    </g>
  ),
  lion: () => (
    <g>
      {blob('#f5b84a', '#c98a1a', '#ffe7b3')}
      {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return <circle key={i} cx={cx + 16 * Math.cos(a)} cy={hy + 16 * Math.sin(a)} r={7} fill="#c96b1a" />; })}
      {head('#f5b84a', '#c98a1a', 14)}{face()}<ellipse cx={cx} cy={hy + 5} rx={2.4} ry={1.7} fill="#7a3a1a" />
    </g>
  ),
  mouse: () => (
    <g>
      <path d={`M${cx + 15} ${by + 4} Q${cx + 34} ${by + 6} ${cx + 28} ${by - 12}`} stroke="#ffb3c7" strokeWidth={2.5} fill="none" />
      {blob('#c9c9d4', '#9a9aaa', '#eeeef4')}
      <circle cx={cx - 13} cy={hy - 10} r={8} fill="#c9c9d4" stroke="#9a9aaa" /><circle cx={cx + 13} cy={hy - 10} r={8} fill="#c9c9d4" stroke="#9a9aaa" />
      <circle cx={cx - 13} cy={hy - 10} r={4.5} fill="#ffc0d0" /><circle cx={cx + 13} cy={hy - 10} r={4.5} fill="#ffc0d0" />
      {head('#c9c9d4', '#9a9aaa', 13)}{face()}<circle cx={cx} cy={hy + 5} r={2} fill="#ff7a9a" />
    </g>
  ),
  bear: () => (
    <g>
      {blob('#9a6a43', '#6e4a2c', '#d9b48c')}
      <circle cx={cx - 12} cy={hy - 12} r={5.5} fill="#9a6a43" stroke="#6e4a2c" /><circle cx={cx + 12} cy={hy - 12} r={5.5} fill="#9a6a43" stroke="#6e4a2c" />
      {head('#9a6a43', '#6e4a2c')}{face()}<ellipse cx={cx} cy={hy + 6} rx={6} ry={4.5} fill="#d9b48c" /><ellipse cx={cx} cy={hy + 4.5} rx={2.4} ry={1.7} fill={INK} />
    </g>
  ),
  axolotl: () => (
    <g>
      {blob('#ffb8d9', '#e07bb0')}
      {[-1, 1].map((k) => [-6, 0, 6].map((o) => <path key={`${k}${o}`} d={`M${cx + k * 13} ${hy + o * 0.8} l${k * 9} ${o - 3}`} stroke="#ff6fae" strokeWidth={3.2} strokeLinecap="round" />))}
      <ellipse cx={cx} cy={hy + 2} rx={16} ry={13} fill="#ffb8d9" stroke="#e07bb0" strokeWidth={1.5} />{face()}
      <path d={`M${cx - 5} ${hy + 6} Q${cx} ${hy + 10} ${cx + 5} ${hy + 6}`} stroke={INK} strokeWidth={1.4} fill="none" />
    </g>
  ),
  robot: () => (
    <g>
      <rect x={cx - 15} y={by - 11} width={30} height={22} rx={5} fill="#c9ccd8" stroke="#8b8fa3" strokeWidth={1.5} />
      <circle cx={cx} cy={by} r={4} fill="#4fa3ff" />
      <path d={`M${cx} ${hy - 13} V${hy - 20}`} stroke="#8b8fa3" strokeWidth={2} /><circle cx={cx} cy={hy - 21} r={3} fill="#e63946" />
      <rect x={cx - 14} y={hy - 13} width={28} height={24} rx={6} fill="#dfe2ec" stroke="#8b8fa3" strokeWidth={1.5} />
      <rect x={cx - 9} y={hy - 5} width={6} height={6} rx={1.5} fill="#2ec4b6" /><rect x={cx + 3} y={hy - 5} width={6} height={6} rx={1.5} fill="#2ec4b6" />
      <path d={`M${cx - 5} ${hy + 6} H${cx + 5}`} stroke={INK} strokeWidth={1.5} />
    </g>
  ),
  octopus: () => (
    <g>
      {[-14, -7, 0, 7, 14].map((o) => <path key={o} d={`M${cx + o} ${hy + 10} Q${cx + o * 1.4} ${by + 6} ${cx + o * 1.2 + 4} ${by + 10}`} stroke="#c77dff" strokeWidth={5} fill="none" strokeLinecap="round" />)}
      <ellipse cx={cx} cy={hy + 2} rx={16} ry={15} fill="#c77dff" stroke="#9a4fd8" strokeWidth={1.5} />{face()}
      <path d={`M${cx - 4} ${hy + 6} Q${cx} ${hy + 9} ${cx + 4} ${hy + 6}`} stroke={INK} strokeWidth={1.4} fill="none" />
    </g>
  ),
};
