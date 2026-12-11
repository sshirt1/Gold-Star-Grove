import { Avatar } from '../avatar/Avatar';
import type { AvatarConfig } from '../avatar/types';
import { POSE_FOR, type Emotion, type Pose } from './expressions';

// ---------------------------------------------------------------------
// The cast. Lila (10) is the main character, with her family and classmates.
// ---------------------------------------------------------------------
type Look = Partial<AvatarConfig>;
const base: Look = { blush: false, freckles: false, hat: 'none', glasses: 'none', earrings: 'none', necklace: 'none', bracelet: 'none', back: 'none', pet: 'none', shoes: 'sneakers' };

export const CAST = {
  lila: { name: 'Lila', who: 'Lila (10)', scale: 1, look: { ...base, skin: '#eebb94', hair: 'ponytail', hairColor: '#7a4a2a', eyeColor: '#3f8f5a', top: 'tee', topColor: '#7c5cff', bottom: 'skirt', bottomColor: '#3d5a80', shoesColor: '#ff6b6b' } },
  ella: { name: 'Ella', who: 'Lila’s big sister (14)', scale: 1.14, look: { ...base, skin: '#eebb94', hair: 'long', hairColor: '#a0472a', eyeColor: '#3f8f5a', top: 'hoodie', topColor: '#2ec4b6', bottom: 'jeans', bottomColor: '#3d5a80', shoesColor: '#ffffff', earrings: 'studs' } },
  max: { name: 'Max', who: 'Lila’s little brother (6)', scale: 0.8, look: { ...base, skin: '#eebb94', hair: 'short', hairColor: '#7a4a2a', eyeColor: '#5b3a21', top: 'striped', topColor: '#ff9f43', bottom: 'shorts', bottomColor: '#4fa3ff', shoesColor: '#5bd16b' } },
  rosie: { name: 'Rosie', who: 'Lila’s little sister (4)', scale: 0.72, look: { ...base, skin: '#eebb94', hair: 'pigtails', hairColor: '#d9732f', eyeColor: '#3b7dd8', top: 'dress', topColor: '#ff8cc6', bottom: 'leggings', bottomColor: '#ffd23f', shoesColor: '#c77dff' } },
  mom: { name: 'Mom', who: 'Mom', scale: 1.2, look: { ...base, skin: '#eebb94', hair: 'bob', hairColor: '#4a2f1f', eyeColor: '#5b3a21', top: 'sweater', topColor: '#e63946', bottom: 'pants', bottomColor: '#555566', shoesColor: '#222233', earrings: 'pearls' } },
  dad: { name: 'Dad', who: 'Dad', scale: 1.24, look: { ...base, skin: '#eebb94', hair: 'sidepart', hairColor: '#2b1d16', eyeColor: '#5b3a21', top: 'jacket', topColor: '#3d5a80', bottom: 'jeans', bottomColor: '#222233', shoesColor: '#8d6748', glasses: 'round' } },
  ava: { name: 'Ava', who: 'a girl in Lila’s class', scale: 1, look: { ...base, skin: '#8a5532', hair: 'afro', hairColor: '#2b1d16', eyeColor: '#2b1d16', top: 'tee', topColor: '#ffd23f', bottom: 'jeans', bottomColor: '#3d5a80', shoesColor: '#e63946' } },
  priya: { name: 'Priya', who: 'a girl in Lila’s class', scale: 1.02, look: { ...base, skin: '#c98d5f', hair: 'braids', hairColor: '#2b1d16', eyeColor: '#2b1d16', top: 'sweater', topColor: '#c77dff', bottom: 'skirt', bottomColor: '#555566', shoesColor: '#ffffff' } },
  grace: { name: 'Grace', who: 'a girl in Lila’s class', scale: 0.98, look: { ...base, skin: '#f9d0b0', hair: 'bob', hairColor: '#e8c66a', eyeColor: '#3b7dd8', top: 'striped', topColor: '#e63946', bottom: 'shorts', bottomColor: '#3d5a80', shoesColor: '#4fa3ff' } },
  zoe: { name: 'Zoe', who: 'a girl in Lila’s class', scale: 1, look: { ...base, skin: '#e0a87e', hair: 'curlylong', hairColor: '#2b1d16', eyeColor: '#5b3a21', top: 'jersey', topColor: '#5bd16b', bottom: 'leggings', bottomColor: '#222233', shoesColor: '#ffd23f' } },
  mia: { name: 'Mia', who: 'a new girl at school', scale: 0.97, look: { ...base, skin: '#ffe3cc', hair: 'bun', hairColor: '#2b1d16', eyeColor: '#2b1d16', top: 'dress', topColor: '#4fa3ff', bottom: 'leggings', bottomColor: '#ffffff', shoesColor: '#ff8cc6', glasses: 'round' } },
  noor: { name: 'Noor', who: 'a girl in Lila’s class', scale: 1.01, look: { ...base, skin: '#a96e45', hair: 'long', hairColor: '#2b1d16', eyeColor: '#2b1d16', top: 'tank', topColor: '#ff6b6b', bottom: 'jeans', bottomColor: '#3d5a80', shoesColor: '#ffffff' } },
  jake: { name: 'Jake', who: 'a boy in Lila’s class', scale: 1.02, look: { ...base, skin: '#f9d0b0', hair: 'spiky', hairColor: '#e8c66a', eyeColor: '#3b7dd8', top: 'hoodie', topColor: '#555566', bottom: 'cargo', bottomColor: '#8d6748', shoesColor: '#e63946' } },
  sam: { name: 'Sam', who: 'a boy in Lila’s class', scale: 1, look: { ...base, skin: '#5e3a22', hair: 'buzz', hairColor: '#2b1d16', eyeColor: '#2b1d16', top: 'jersey', topColor: '#4fa3ff', bottom: 'shorts', bottomColor: '#222233', shoesColor: '#ffffff' } },
  grandpa: { name: 'Grandpa', who: 'Grandpa', scale: 1.18, look: { ...base, skin: '#f9d0b0', hair: 'short', hairColor: '#d8d4cf', eyeColor: '#3b7dd8', top: 'sweater', topColor: '#8d6748', bottom: 'pants', bottomColor: '#555566', shoesColor: '#222233', glasses: 'round' } },
  teacher: { name: 'Ms. Kim', who: 'Lila’s teacher', scale: 1.2, look: { ...base, skin: '#ffe3cc', hair: 'bun', hairColor: '#2b1d16', eyeColor: '#2b1d16', top: 'sweater', topColor: '#2ec4b6', bottom: 'skirt', bottomColor: '#555566', shoesColor: '#222233', glasses: 'round' } },
} satisfies Record<string, { name: string; who: string; scale: number; look: Look }>;

export type CastId = keyof typeof CAST;

// ---------------------------------------------------------------------
// Scene description
// ---------------------------------------------------------------------
export type Bg =
  | 'bedroom' | 'living' | 'kitchen' | 'classroom' | 'lunch' | 'playground' | 'hallway'
  | 'park' | 'bus' | 'party' | 'library' | 'gym' | 'plain';

/** [who, feeling, pose?] — pose defaults to one that fits the feeling. 'mask' hides the feeling (a neutral face). */
export type Char = [CastId, Emotion | 'neutral', Pose?];
/** [character index, words, 'say' | 'think'] */
export type Bubble = [number, string, ('say' | 'think')?];
/** [emoji, x (0–400), y (0–250), size?] */
export type Prop = [string, number, number, number?];

export interface Scene {
  bg: Bg;
  chars: Char[];
  say?: Bubble[];
  props?: Prop[];
  /** Big close-up of the first character's face. */
  close?: boolean;
}

const W = 400, H = 250, FLOOR = 244;

function Background({ bg }: { bg: Bg }) {
  const wall = (c: string, floor: string) => <><rect width={W} height={H} fill={c} /><rect y={190} width={W} height={H - 190} fill={floor} /></>;
  const win = (x: number, y: number, w = 70, h = 56) => (
    <g><rect x={x} y={y} width={w} height={h} rx={4} fill="#bfe6ff" stroke="#fff" strokeWidth={5} /><path d={`M${x + w / 2} ${y} V${y + h} M${x} ${y + h / 2} H${x + w}`} stroke="#fff" strokeWidth={3} /></g>
  );
  switch (bg) {
    case 'bedroom':
      return <g>{wall('#fde2ec', '#e8c9a0')}{win(40, 40)}
        <rect x={300} y={150} width={95} height={50} rx={8} fill="#c77dff" /><rect x={300} y={128} width={95} height={30} rx={8} fill="#fff" /><rect x={292} y={110} width={12} height={92} rx={4} fill="#a26d3d" />
        <rect x={150} y={40} width={44} height={56} rx={3} fill="#fff" stroke="#f5b700" strokeWidth={3} /><text x={172} y={76} fontSize={26} textAnchor="middle">🦄</text></g>;
    case 'living':
      return <g>{wall('#e6f0ff', '#c8a57a')}
        <rect x={20} y={130} width={130} height={60} rx={14} fill="#7c8db5" /><rect x={14} y={120} width={22} height={70} rx={10} fill="#6a7aa2" /><rect x={134} y={120} width={22} height={70} rx={10} fill="#6a7aa2" />
        <rect x={290} y={70} width={90} height={56} rx={4} fill="#2d2140" /><rect x={296} y={76} width={78} height={44} fill="#4fa3ff" opacity={0.7} /><rect x={300} y={150} width={70} height={40} fill="#a26d3d" />
        <circle cx={220} cy={60} r={18} fill="#ffe08a" opacity={0.8} /></g>;
    case 'kitchen':
      return <g>{wall('#fff3c4', '#d6e4e8')}
        <rect x={0} y={60} width={140} height={50} fill="#fff" stroke="#e2d3a0" strokeWidth={2} /><rect x={0} y={130} width={160} height={60} fill="#f2e6c2" stroke="#d8c48f" strokeWidth={2} />
        <rect x={250} y={150} width={140} height={10} rx={4} fill="#a26d3d" /><rect x={262} y={160} width={8} height={40} fill="#8a5a30" /><rect x={370} y={160} width={8} height={40} fill="#8a5a30" />
        {win(280, 40)}</g>;
    case 'classroom':
      return <g>{wall('#eaf6ec', '#d9c3a3')}
        <rect x={110} y={28} width={180} height={86} rx={6} fill="#fff" stroke="#9aa3b5" strokeWidth={4} /><text x={130} y={62} fontSize={16} fill="#4fa3ff" fontFamily="system-ui">2 + 3 = 5</text><text x={130} y={90} fontSize={14} fill="#e63946" fontFamily="system-ui">Group work!</text>
        <circle cx={350} cy={50} r={20} fill="#fff" stroke="#2d2140" strokeWidth={3} /><path d="M350 50 V38 M350 50 H360" stroke="#2d2140" strokeWidth={2.5} strokeLinecap="round" />
        <rect x={20} y={40} width={60} height={60} fill="#ffd23f" opacity={0.6} rx={4} /><text x={50} y={80} fontSize={28} textAnchor="middle">🌎</text></g>;
    case 'lunch':
      return <g>{wall('#fff0e0', '#cfd8dc')}
        <rect x={0} y={150} width={W} height={14} rx={4} fill="#4fa3ff" opacity={0.55} />
        <text x={40} y={70} fontSize={30}>🍎</text><text x={330} y={70} fontSize={30}>🥪</text>
        <rect x={140} y={30} width={120} height={36} rx={8} fill="#ff9f43" /><text x={200} y={54} fontSize={16} textAnchor="middle" fill="#fff" fontWeight={800} fontFamily="system-ui">LUNCH</text></g>;
    case 'playground':
      return <g><rect width={W} height={H} fill="#bfe6ff" /><circle cx={350} cy={40} r={22} fill="#ffd23f" /><rect y={185} width={W} height={H - 185} fill="#8fd18a" />
        <path d="M20 190 L40 90 L60 90 L120 190" fill="none" stroke="#e63946" strokeWidth={8} strokeLinejoin="round" /><rect x={30} y={84} width={36} height={10} fill="#ff9f43" />
        <circle cx={320} cy={120} r={40} fill="#5bd16b" /><rect x={312} y={140} width={16} height={50} fill="#8d6748" /></g>;
    case 'hallway':
      return <g>{wall('#e9e4ff', '#cdbfa8')}
        {Array.from({ length: 9 }, (_, i) => <g key={i}><rect x={10 + i * 44} y={60} width={40} height={130} rx={3} fill={i % 2 ? '#4fa3ff' : '#5b8de0'} /><rect x={42 + i * 44} y={110} width={4} height={14} fill="#dfe7ff" /></g>)}</g>;
    case 'park':
      return <g><rect width={W} height={H} fill="#cfefff" /><rect y={180} width={W} height={H - 180} fill="#9ee35b" />
        <circle cx={60} cy={110} r={46} fill="#5bd16b" /><rect x={52} y={140} width={16} height={46} fill="#8d6748" />
        <rect x={270} y={160} width={110} height={10} rx={4} fill="#a26d3d" /><rect x={280} y={170} width={8} height={20} fill="#8a5a30" /><rect x={362} y={170} width={8} height={20} fill="#8a5a30" /></g>;
    case 'bus':
      return <g><rect width={W} height={H} fill="#ffe08a" />{[30, 140, 250].map((x) => <g key={x}>{win(x, 30, 90, 60)}</g>)}
        <rect y={190} width={W} height={H - 190} fill="#8e8e9e" />{[20, 210].map((x) => <rect key={x} x={x} y={140} width={170} height={52} rx={10} fill="#3d5a80" />)}</g>;
    case 'party':
      return <g>{wall('#fff4fb', '#e8c9a0')}
        <path d="M0 30 Q100 60 200 30 Q300 60 400 30" fill="none" stroke="#c77dff" strokeWidth={3} />
        {['#ff6b6b', '#ffd23f', '#4fa3ff', '#5bd16b', '#ff8cc6', '#ff9f43', '#2ec4b6'].map((c, i) => <path key={i} d={`M${20 + i * 56} ${36 + (i % 2) * 4} l12 24 l12 -24 z`} fill={c} />)}
        <text x={20} y={140} fontSize={34}>🎈</text><text x={350} y={130} fontSize={34}>🎈</text></g>;
    case 'library':
      return <g>{wall('#f3ead8', '#b98a5e')}
        {[0, 1, 2].map((r) => <g key={r}><rect x={10} y={30 + r * 50} width={380} height={6} fill="#8a5a30" />
          {Array.from({ length: 26 }, (_, i) => <rect key={i} x={14 + i * 14.5} y={6 + r * 50} width={11} height={24} fill={['#e63946', '#4fa3ff', '#5bd16b', '#ffd23f', '#c77dff', '#ff9f43'][(i + r) % 6]} />)}</g>)}</g>;
    case 'gym':
      return <g>{wall('#fff7e6', '#e8b77a')}<path d="M0 220 H400" stroke="#fff" strokeWidth={3} /><circle cx={200} cy={222} r={30} fill="none" stroke="#fff" strokeWidth={3} />
        <rect x={340} y={40} width={50} height={36} fill="#fff" stroke="#e63946" strokeWidth={3} /><circle cx={365} cy={86} r={10} fill="none" stroke="#ff9f43" strokeWidth={3} /></g>;
    default:
      return <g><defs><radialGradient id="soc-plain"><stop offset="0" stopColor="#fffaf0" /><stop offset="1" stopColor="#f0e8ff" /></radialGradient></defs><rect width={W} height={H} fill="url(#soc-plain)" /></g>;
  }
}

/** Splits text into lines of about n characters. */
function wrap(text: string, n: number) {
  const out: string[] = []; let line = '';
  for (const word of text.split(' ')) {
    if ((line + ' ' + word).trim().length > n && line) { out.push(line); line = word; } else line = (line + ' ' + word).trim();
  }
  if (line) out.push(line);
  return out;
}

function BubbleView({ x, y, text, kind, flip }: { x: number; y: number; text: string; kind: 'say' | 'think'; flip: boolean }) {
  const lines = wrap(text, 20);
  const w = Math.min(170, Math.max(...lines.map((l) => l.length)) * 6.6 + 20), h = lines.length * 14 + 12;
  let bx = flip ? x - w + 20 : x - 20;
  bx = Math.max(4, Math.min(W - w - 4, bx));
  const by = Math.max(4, y - h - 14);
  const tx = Math.max(bx + 12, Math.min(bx + w - 12, x));
  return (
    <g>
      {kind === 'think'
        ? <g fill="#fff" stroke="#9aa3b5" strokeWidth={1.5}><circle cx={tx} cy={by + h + 6} r={4} /><circle cx={tx + (flip ? 4 : -4)} cy={by + h + 13} r={2.5} /></g>
        : <path d={`M${tx - 7} ${by + h - 1} L${tx} ${by + h + 12} L${tx + 7} ${by + h - 1} Z`} fill="#fff" stroke="#2d2140" strokeWidth={1.5} strokeLinejoin="round" />}
      <rect x={bx} y={by} width={w} height={h} rx={kind === 'think' ? h / 2.2 : 10} fill="#fff" stroke={kind === 'think' ? '#9aa3b5' : '#2d2140'} strokeWidth={1.5} strokeDasharray={kind === 'think' ? '4 3' : undefined} />
      {kind === 'say' && <path d={`M${tx - 6} ${by + h - 1.5} H${tx + 6}`} stroke="#fff" strokeWidth={3} />}
      {lines.map((l, i) => <text key={i} x={bx + w / 2} y={by + 18 + i * 14} fontSize={12} textAnchor="middle" fill="#2d2140" fontFamily="Nunito, system-ui, sans-serif" fontWeight={700} fontStyle={kind === 'think' ? 'italic' : undefined}>{l}</text>)}
    </g>
  );
}

/** Draws a scene: background, people with feelings and body language, props and speech bubbles. */
export function SceneView({ scene, className, label }: { scene: Scene; className?: string; label?: string }) {
  if (scene.close) {
    const [id, feel] = scene.chars[0];
    return (
      <svg viewBox="0 0 400 250" className={`scene ${className || ''}`} role="img" aria-label={label || `${CAST[id].name}'s face`}>
        <Background bg={scene.bg} />
        <g transform="translate(85 0)"><Avatar config={CAST[id].look} size={230} headOnly emotion={feel === 'neutral' ? undefined : feel} /></g>
      </svg>
    );
  }
  const n = scene.chars.length;
  const placed = scene.chars.map(([id, feel, pose], i) => {
    const c = CAST[id];
    const size = 126 * c.scale * (n >= 4 ? 0.8 : n === 3 ? 0.92 : 1);
    const h = (size * 260) / 200;
    const x = n === 1 ? 200 : 60 + (i * 280) / (n - 1);
    return { id, feel, pose: pose ?? (feel === 'neutral' ? 'down' : POSE_FOR[feel] || 'down'), size, h, x, top: FLOOR - h };
  });
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={`scene ${className || ''}`} role="img" aria-label={label || 'Picture'}>
      <Background bg={scene.bg} />
      {placed.map((p, i) => (
        <g key={i} transform={`translate(${p.x - p.size / 2} ${p.top})`}>
          <Avatar config={CAST[p.id].look} size={p.size} emotion={p.feel === 'neutral' ? undefined : p.feel} pose={p.pose} />
        </g>
      ))}
      {(scene.props || []).map(([e, x, y, s], i) => <text key={i} x={x} y={y} fontSize={s || 26} textAnchor="middle" dominantBaseline="central">{e}</text>)}
      {(scene.say || []).map(([ci, text, kind], i) => {
        const p = placed[ci]; if (!p) return null;
        return <BubbleView key={i} x={p.x} y={p.top + p.h * 0.05} text={text} kind={kind || 'say'} flip={p.x > 200} />;
      })}
    </svg>
  );
}
