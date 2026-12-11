import { useId, type ReactNode } from 'react';
import { EmotionFace, PoseArms, poseLayer, type Emotion, type Pose } from '../social/expressions';
import { withDefaults, type AvatarConfig } from './types';
import { shade, INK, GOLD, GOLD_D, Pair, star, heart, TORSO, Sleeves, isMetal, paint, MetalDefs } from './kit';
import * as X from './extras';

export { shade };


// ---------------------------------------------------------------------------
// Back items (behind everything)
// ---------------------------------------------------------------------------
function BackItem({ type, color }: { type: string; color: string }) {
  if (X.backItems[type]) return <>{X.backItems[type](color)}</>;
  const d = shade(color, -0.25);
  switch (type) {
    case 'cape':
      return <path d="M72 132 L48 238 Q100 252 152 238 L128 132 Z" fill={color} stroke={d} strokeWidth={2} />;
    case 'angel':
      return (
        <Pair>
          <path d="M74 150 C50 112 14 118 12 150 C10 176 40 196 74 178 Z" fill="#fff" stroke="#d9d4ee" strokeWidth={2} />
          <path d="M70 160 C50 150 34 152 24 160 M70 170 C52 166 40 170 32 176" stroke="#d9d4ee" strokeWidth={2} fill="none" />
        </Pair>
      );
    case 'butterfly':
      return (
        <Pair>
          <path d="M84 150 C60 104 14 108 22 146 C26 168 60 170 84 160 Z" fill={color} stroke={d} strokeWidth={2} />
          <path d="M84 166 C56 166 34 184 44 204 C54 220 78 200 86 176 Z" fill={shade(color, 0.3)} stroke={d} strokeWidth={2} />
          <circle cx={46} cy={142} r={7} fill="#fff" opacity={0.7} />
          <circle cx={58} cy={190} r={5} fill="#fff" opacity={0.7} />
        </Pair>
      );
    case 'dragonwings':
      return (
        <Pair>
          <path d="M80 148 L40 108 L30 124 L14 118 L18 146 L6 150 L28 170 L22 182 L80 172 Z" fill={color} stroke={d} strokeWidth={2} strokeLinejoin="round" />
          <path d="M80 152 L32 124 M80 160 L22 150 M80 168 L32 172" stroke={d} strokeWidth={1.5} />
        </Pair>
      );
    case 'backpack':
      return <rect x={60} y={140} width={80} height={64} rx={14} fill={color} stroke={d} strokeWidth={2} />;
    case 'jetpack':
      return (
        <g>
          <Pair>
            <rect x={56} y={138} width={26} height={60} rx={10} fill="#c9c9d4" stroke="#8b8b99" strokeWidth={2} />
            <path d="M60 198 Q69 230 78 198 Z" fill="#ff9f43" />
            <path d="M64 198 Q69 216 74 198 Z" fill="#ffd23f" />
            <rect x={60} y={146} width={18} height={6} rx={3} fill={color} />
          </Pair>
        </g>
      );
    default:
      return null;
  }
}

/** Straps etc. that appear in front of the body. */
function BackItemFront({ type, color }: { type: string; color: string }) {
  if (type === 'backpack') {
    const d = shade(color, -0.25);
    return (
      <Pair>
        <path d="M80 130 Q76 160 74 192" stroke={d} strokeWidth={6} fill="none" strokeLinecap="round" />
      </Pair>
    );
  }
  if (type === 'cape') {
    return (
      <Pair>
        <circle cx={82} cy={136} r={4} fill={GOLD} stroke={GOLD_D} strokeWidth={1.5} />
      </Pair>
    );
  }
  return null;
}

// ---------------------------------------------------------------------------
// Hair (split into a back part, drawn behind the head, and a front part)
// ---------------------------------------------------------------------------
function HairBack({ type, color }: { type: string; color: string }) {
  if (X.hairFront[type]) return X.hairBack[type] ? <>{X.hairBack[type](color)}</> : null;
  const d = shade(color, -0.2);
  const p = { fill: color, stroke: d, strokeWidth: 2 } as const;
  switch (type) {
    case 'bob':
      return <path {...p} d="M56 80 C50 36 80 26 100 26 C120 26 150 36 144 80 L150 120 C136 128 124 122 120 116 L80 116 C76 122 64 128 50 120 Z" />;
    case 'long':
      return <path {...p} d="M56 80 C48 34 80 24 100 24 C120 24 152 34 144 80 L154 170 C130 182 70 182 46 170 Z" />;
    case 'curlylong':
      return <path {...p} d="M56 80 C46 34 80 22 100 22 C120 22 154 34 144 80 C158 98 146 116 158 134 C148 154 162 166 148 180 C120 190 80 190 52 180 C38 166 52 154 42 134 C54 116 42 98 56 80 Z" />;
    case 'ponytail':
      return <path {...p} d="M128 50 C166 52 172 104 156 146 C152 124 146 104 134 86 Z" />;
    case 'pigtails':
      return (
        <Pair>
          <ellipse cx={48} cy={98} rx={15} ry={20} {...p} />
          <circle cx={60} cy={86} r={5} fill="#ff6b6b" />
        </Pair>
      );
    case 'afro': {
      const circles = [];
      for (let i = 0; i < 14; i++) {
        const a = Math.PI * 0.95 + (i / 13) * Math.PI * 1.1;
        circles.push(<circle key={i} cx={100 + 50 * Math.cos(a)} cy={74 + 46 * Math.sin(a)} r={20} {...p} />);
      }
      return (
        <g>
          {circles}
          <ellipse cx={100} cy={70} rx={52} ry={46} fill={color} />
        </g>
      );
    }
    case 'bun':
      return <circle cx={100} cy={24} r={17} {...p} />;
    case 'spacebuns':
      return (
        <Pair>
          <circle cx={68} cy={36} r={15} {...p} />
        </Pair>
      );
    case 'braids': {
      const links = [];
      for (let i = 0; i < 6; i++) links.push(<ellipse key={i} cx={60} cy={100 + i * 14} rx={9} ry={9} {...p} />);
      return (
        <Pair>
          {links}
          <rect x={54} y={180} width={12} height={6} rx={3} fill="#ff8cc6" />
        </Pair>
      );
    }
    default:
      return null;
  }
}

function HairFront({ type, color }: { type: string; color: string }) {
  if (X.hairFront[type]) return <>{X.hairFront[type](color)}</>;
  const d = shade(color, -0.2);
  const p = { fill: color, stroke: d, strokeWidth: 2, strokeLinejoin: 'round' as const };
  const smooth = 'M58 84 C54 40 80 30 100 30 C124 30 148 40 142 84 C136 62 120 52 100 52 C80 52 64 62 58 84 Z';
  const centerPart = 'M58 86 C54 40 80 30 100 30 C120 30 146 40 142 86 C138 64 120 50 100 46 C80 50 62 64 58 86 Z';
  switch (type) {
    case 'short':
      return <path {...p} d="M58 84 C54 40 80 30 100 30 C124 30 148 40 142 84 C138 66 132 58 122 54 C112 62 92 64 78 56 C68 62 62 70 58 84 Z" />;
    case 'buzz':
      return <path {...p} opacity={0.9} d="M62 72 C62 44 80 36 100 36 C120 36 138 44 138 72 C126 56 112 52 100 52 C88 52 74 56 62 72 Z" />;
    case 'sidepart':
      return <path {...p} d="M58 88 C52 38 84 28 104 30 C130 32 150 48 142 88 C140 70 136 60 128 52 C112 60 86 56 70 48 C62 58 60 72 58 88 Z" />;
    case 'bob':
      return <path {...p} d="M58 90 C50 40 78 30 100 30 C122 30 150 40 142 90 C140 72 136 60 126 54 C120 64 108 66 96 62 C86 66 74 62 70 56 C62 64 60 76 58 90 Z" />;
    case 'long':
      return <path {...p} d="M58 94 C50 38 84 28 104 30 C128 32 150 46 142 94 C138 70 132 58 120 52 C104 64 84 70 66 62 C62 72 60 82 58 94 Z" />;
    case 'curlylong':
    case 'afro':
      return <path {...p} d="M60 78 Q60 38 100 34 Q140 38 140 78 Q134 62 124 66 Q118 52 106 60 Q98 50 88 60 Q76 52 72 66 Q64 64 60 78 Z" />;
    case 'ponytail':
    case 'bun':
      return <path {...p} d={smooth} />;
    case 'pigtails':
    case 'spacebuns':
    case 'braids':
      return (
        <g>
          <path {...p} d={centerPart} />
          <path d="M100 32 L100 46" stroke={d} strokeWidth={2} />
        </g>
      );
    case 'spiky':
      return <path {...p} d="M58 84 L54 48 L70 54 L70 30 L86 44 L96 22 L106 42 L122 26 L124 48 L142 42 L142 84 C136 62 120 54 100 54 C80 54 64 62 58 84 Z" />;
    case 'mohawk':
      return (
        <g>
          <path fill={color} opacity={0.35} d="M62 72 C62 44 80 36 100 36 C120 36 138 44 138 72 C126 56 112 52 100 52 C88 52 74 56 62 72 Z" />
          <path {...p} d="M88 54 L82 14 L94 26 L100 6 L106 26 L118 14 L112 54 Z" />
        </g>
      );
    default:
      return null;
  }
}

// ---------------------------------------------------------------------------
// Clothing
// ---------------------------------------------------------------------------

function Bottom({ type, color, clipId = 'b' }: { type: string; color: string; clipId?: string }) {
  if (X.bottoms[type]) return <>{X.bottoms[type](color, clipId)}</>;
  const d = shade(color, -0.22);
  const p = { fill: color, stroke: d, strokeWidth: 2, strokeLinejoin: 'round' as const };
  switch (type) {
    case 'shorts':
      return <path {...p} d="M70 188 H130 L129 218 H103 L100 206 L97 218 H71 Z" />;
    case 'skirt':
      return (
        <g>
          <path {...p} d="M70 188 H130 L142 224 Q100 232 58 224 Z" />
          <path d="M88 192 L82 226 M112 192 L118 226 M100 192 V229" stroke={d} strokeWidth={1.5} />
        </g>
      );
    case 'tutu':
      return (
        <g>
          <path {...p} d="M70 188 H130 L148 214 Q100 226 52 214 Z" opacity={0.9} />
          <path d="M60 214 Q66 222 72 214 Q78 222 84 214 Q90 222 96 214 Q102 222 108 214 Q114 222 120 214 Q126 222 132 214 Q138 222 142 214" stroke={d} strokeWidth={2} fill="none" />
          <path d="M66 204 L134 204" stroke="#fff" strokeWidth={2} opacity={0.5} />
        </g>
      );
    case 'leggings':
      return <path {...p} d="M74 188 H126 L123 242 H106 L100 212 L94 242 H77 Z" />;
    case 'jeans':
      return (
        <g>
          <path {...p} d="M70 188 H130 L127 242 H104 L100 212 L96 242 H73 Z" />
          <path d="M76 196 Q84 202 90 194 M124 196 Q116 202 110 194 M100 192 V210" stroke={shade(color, 0.35)} strokeWidth={1.5} fill="none" strokeDasharray="3 2" />
        </g>
      );
    case 'cargo':
      return (
        <g>
          <path {...p} d="M70 188 H130 L127 242 H104 L100 212 L96 242 H73 Z" />
          <Pair>
            <rect x={72} y={212} width={14} height={14} rx={2} fill={d} opacity={0.6} />
          </Pair>
        </g>
      );
    default: // pants
      return <path {...p} d="M70 188 H130 L127 242 H104 L100 212 L96 242 H73 Z" />;
  }
}


function Top({ type, color, skin, clipId }: { type: string; color: string; skin: string; clipId: string }) {
  if (X.tops[type]) return <>{X.tops[type](color, skin, clipId)}</>;
  const d = shade(color, -0.22);
  const light = shade(color, 0.35);
  const torso = <path d={TORSO} fill={color} stroke={d} strokeWidth={2} strokeLinejoin="round" />;
  const collar = <path d="M89 127 Q100 140 111 127 Z" fill={skin} />;
  switch (type) {
    case 'striped':
      return (
        <g>
          <Sleeves kind="short" color={color} />
          {torso}
          <clipPath id={clipId}><path d={TORSO} /></clipPath>
          <g clipPath={`url(#${clipId})`}>
            {[144, 160, 176, 192].map((y) => <rect key={y} x={60} y={y} width={80} height={7} fill="#fff" opacity={0.85} />)}
          </g>
          {collar}
        </g>
      );
    case 'hoodie':
      return (
        <g>
          <Sleeves kind="long" color={color} />
          {torso}
          <path d="M76 136 Q100 152 124 136 Q120 124 100 124 Q80 124 76 136 Z" fill={d} />
          <path d="M82 172 H118 L114 192 H86 Z" fill={d} opacity={0.7} />
          <path d="M94 140 L93 160 M106 140 L107 160" stroke="#fff" strokeWidth={2} strokeLinecap="round" />
        </g>
      );
    case 'tank':
      return (
        <g>
          <path d="M80 136 L120 136 L132 196 Q100 202 68 196 Z" fill={color} stroke={d} strokeWidth={2} />
          <Pair><path d="M84 128 L84 138" stroke={color} strokeWidth={6} strokeLinecap="round" /></Pair>
        </g>
      );
    case 'dress':
      return (
        <g>
          <Sleeves kind="short" color={color} />
          <path d="M70 134 Q100 122 130 134 L131 172 L146 228 Q100 238 54 228 L69 172 Z" fill={color} stroke={d} strokeWidth={2} strokeLinejoin="round" />
          <path d="M69 172 Q100 178 131 172" stroke={light} strokeWidth={5} fill="none" />
          <circle cx={84} cy={206} r={3} fill="#fff" opacity={0.8} />
          <circle cx={112} cy={214} r={3} fill="#fff" opacity={0.8} />
          <circle cx={98} cy={196} r={3} fill="#fff" opacity={0.8} />
          {collar}
        </g>
      );
    case 'gown':
      return (
        <g>
          <Sleeves kind="puff" color={light} />
          <path d="M72 134 Q100 124 128 134 L128 170 L156 246 Q100 258 44 246 L72 170 Z" fill={color} stroke={d} strokeWidth={2} strokeLinejoin="round" />
          <path d="M72 170 Q100 180 128 170" stroke={GOLD} strokeWidth={4} fill="none" />
          {[[70, 220], [92, 236], [118, 226], [134, 240], [100, 206], [80, 196]].map(([x, y], i) => (
            <polygon key={i} points={star(x, y, 4)} fill="#fff" opacity={0.85} />
          ))}
          {collar}
        </g>
      );
    case 'sweater':
      return (
        <g>
          <Sleeves kind="long" color={color} />
          {torso}
          <path d="M67 192 Q100 198 133 192" stroke={d} strokeWidth={6} fill="none" />
          <polygon points={star(100, 162, 13)} fill="#ffd23f" stroke={GOLD_D} strokeWidth={1.5} />
          {collar}
        </g>
      );
    case 'jacket':
      return (
        <g>
          <Sleeves kind="long" color={color} />
          {torso}
          <path d="M92 128 L108 128 L108 198 L92 198 Z" fill="#fff" />
          <path d="M92 128 L92 198 M108 128 L108 198" stroke={d} strokeWidth={2.5} />
          <path d="M86 128 L94 146 L92 128 Z M114 128 L106 146 L108 128 Z" fill={d} />
        </g>
      );
    case 'jersey':
      return (
        <g>
          <path d="M76 134 Q100 124 124 134 L134 196 Q100 202 66 196 Z" fill={color} stroke={d} strokeWidth={2} />
          <Pair><path d="M74 140 L68 194" stroke="#fff" strokeWidth={4} /></Pair>
          <text x={100} y={180} textAnchor="middle" fontSize={30} fontWeight={800} fill="#fff" fontFamily="Arial, sans-serif">7</text>
          <path d="M88 128 Q100 142 112 128" stroke="#fff" strokeWidth={4} fill={skin} />
        </g>
      );
    case 'overalls':
      return (
        <g>
          <Sleeves kind="short" color="#ffffff" />
          <path d={TORSO} fill="#fff" stroke="#cfcfe0" strokeWidth={2} />
          <path d="M78 156 H122 L130 198 Q100 204 70 198 Z" fill={color} stroke={d} strokeWidth={2} />
          <Pair><path d="M80 134 L82 158" stroke={color} strokeWidth={6} /><circle cx={82} cy={158} r={2.5} fill={GOLD} /></Pair>
          <rect x={90} y={166} width={20} height={14} rx={3} fill={d} opacity={0.6} />
          {collar}
        </g>
      );
    case 'hero':
      return (
        <g>
          <Sleeves kind="long" color={color} />
          {torso}
          <circle cx={100} cy={160} r={14} fill="#ffd23f" stroke={GOLD_D} strokeWidth={2} />
          <path d="M103 148 L94 162 H101 L97 172 L107 157 H100 Z" fill={color} />
          <rect x={67} y={186} width={66} height={8} fill="#ffd23f" />
          {collar}
        </g>
      );
    case 'space':
      return (
        <g>
          <Sleeves kind="long" color="#f2f2f7" />
          <path d={TORSO} fill="#f2f2f7" stroke="#b8b8c8" strokeWidth={2} />
          <rect x={84} y={150} width={32} height={24} rx={4} fill="#d9d9e6" stroke="#b8b8c8" strokeWidth={1.5} />
          <circle cx={92} cy={160} r={3} fill="#e63946" />
          <circle cx={100} cy={160} r={3} fill="#ffd23f" />
          <circle cx={108} cy={160} r={3} fill="#2ec4b6" />
          <rect x={90} y={166} width={20} height={4} rx={2} fill={color} />
          <path d="M76 136 Q100 148 124 136" stroke={color} strokeWidth={5} fill="none" />
        </g>
      );
    default: // tee
      return (
        <g>
          <Sleeves kind="short" color={color} />
          {torso}
          {collar}
        </g>
      );
  }
}

function Shoe({ type, color }: { type: string; color: string }) {
  if (X.shoes[type]) return <>{X.shoes[type](color)}</>;
  const d = shade(color, -0.25);
  switch (type) {
    case 'boots':
      return <path d="M77 226 H95 V244 Q98 244 98 248 V252 H72 V246 Q72 240 77 240 Z" fill={color} stroke={d} strokeWidth={2} />;
    case 'rainboots':
      return (
        <g>
          <path d="M76 222 H96 V246 Q99 246 99 250 V253 H71 V246 Q71 240 76 240 Z" fill={color} stroke={d} strokeWidth={2} />
          <rect x={76} y={224} width={20} height={4} fill="#fff" opacity={0.6} />
        </g>
      );
    case 'sandals':
      return (
        <g>
          <ellipse cx={85} cy={250} rx={13} ry={3.5} fill={d} />
          <path d="M77 246 Q85 240 93 246" stroke={color} strokeWidth={4} fill="none" />
        </g>
      );
    case 'hightops':
      return (
        <g>
          <path d="M77 232 H95 V242 Q100 242 100 248 V250 H72 V244 Q72 238 77 238 Z" fill={color} stroke={d} strokeWidth={2} />
          <rect x={72} y={248} width={28} height={5} rx={2} fill="#fff" stroke="#ccc" />
          <circle cx={86} cy={240} r={4} fill="#fff" />
        </g>
      );
    case 'sparkly':
      return (
        <g>
          <path d="M73 243 Q73 237 80 237 H92 Q99 237 99 244 V250 H73 Z" fill={color} stroke={d} strokeWidth={2} />
          <polygon points={star(80, 243, 3)} fill="#fff" />
          <polygon points={star(91, 245, 2.5)} fill="#fff" />
          <polygon points={star(86, 240, 2)} fill="#fff" />
        </g>
      );
    case 'skates':
      return (
        <g>
          <path d="M76 230 H95 V242 Q100 242 100 246 V248 H72 V242 Q72 236 76 236 Z" fill={color} stroke={d} strokeWidth={2} />
          <rect x={72} y={248} width={28} height={3} fill="#888" />
          <circle cx={78} cy={254} r={4} fill="#ffd23f" stroke="#c9a400" />
          <circle cx={94} cy={254} r={4} fill="#ffd23f" stroke="#c9a400" />
        </g>
      );
    default: // sneakers
      return (
        <g>
          <path d="M73 243 Q73 236 80 236 H92 Q99 236 99 244 V248 H73 Z" fill={color} stroke={d} strokeWidth={2} />
          <rect x={72} y={247} width={28} height={5} rx={2.5} fill="#fff" stroke="#ccc" />
          <path d="M82 238 L88 242 M84 236 L90 240" stroke="#fff" strokeWidth={1.5} />
        </g>
      );
  }
}

// ---------------------------------------------------------------------------
// Face
// ---------------------------------------------------------------------------
function Eye({ type, color, side }: { type: string; color: string; side: 'l' | 'r' }) {
  if (X.eyes[type]) return <>{X.eyes[type](side === 'l' ? 84 : 116, 82, color, side)}</>;
  const cx = side === 'l' ? 84 : 116;
  const cy = 82;
  const open = (
    <g>
      <ellipse cx={cx} cy={cy} rx={7} ry={8} fill="#fff" />
      <circle cx={cx} cy={cy + 1} r={5} fill={color} />
      <circle cx={cx} cy={cy + 1} r={2.4} fill={INK} />
      <circle cx={cx + 1.8} cy={cy - 1.5} r={1.6} fill="#fff" />
    </g>
  );
  switch (type) {
    case 'happy':
      return <path d={`M${cx - 7} ${cy + 2} Q${cx} ${cy - 7} ${cx + 7} ${cy + 2}`} stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />;
    case 'sleepy':
      return (
        <g>
          {open}
          <path d={`M${cx - 8} ${cy - 1} H${cx + 8} V${cy - 9} H${cx - 8} Z`} fill="var(--skin)" />
          <path d={`M${cx - 7.5} ${cy - 1} H${cx + 7.5}`} stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
        </g>
      );
    case 'wink':
      return side === 'r'
        ? <path d={`M${cx - 7} ${cy + 1} Q${cx} ${cy - 6} ${cx + 7} ${cy + 1}`} stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />
        : open;
    case 'lashes':
      return (
        <g>
          {open}
          <path
            d={side === 'l'
              ? `M${cx - 7} ${cy - 4} L${cx - 11} ${cy - 8} M${cx - 4} ${cy - 7} L${cx - 6} ${cy - 12}`
              : `M${cx + 7} ${cy - 4} L${cx + 11} ${cy - 8} M${cx + 4} ${cy - 7} L${cx + 6} ${cy - 12}`}
            stroke={INK} strokeWidth={2} strokeLinecap="round"
          />
        </g>
      );
    case 'sparkle':
      return (
        <g>
          <ellipse cx={cx} cy={cy} rx={8} ry={9} fill="#fff" />
          <circle cx={cx} cy={cy + 1} r={6.5} fill={color} />
          <circle cx={cx} cy={cy + 1} r={3} fill={INK} />
          <circle cx={cx + 2.5} cy={cy - 2} r={2.4} fill="#fff" />
          <circle cx={cx - 2.5} cy={cy + 3.5} r={1.2} fill="#fff" />
        </g>
      );
    case 'stars':
      return <polygon points={star(cx, cy, 8, 0.5)} fill="#ffd23f" stroke={GOLD_D} strokeWidth={1.5} />;
    default:
      return open;
  }
}

function Brows({ type, color }: { type: string; color: string }) {
  if (X.brows[type]) return <>{X.brows[type](color)}</>;
  if (type === 'none') return null;
  const w = type === 'thick' ? 4.5 : 2.6;
  const lift = type === 'raised' ? -5 : 0;
  return (
    <g stroke={color} strokeWidth={w} strokeLinecap="round" fill="none">
      <path d={`M76 ${70 + lift} Q84 ${65 + lift} 92 ${69 + lift}`} />
      <path d={`M108 ${69 + lift} Q116 ${65 + lift} 124 ${70 + lift}`} />
    </g>
  );
}

function Mouth({ type }: { type: string }) {
  if (X.mouths[type]) return <>{X.mouths[type]()}</>;
  switch (type) {
    case 'grin':
      return (
        <g>
          <path d="M88 100 Q100 116 112 100 Z" fill="#fff" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
        </g>
      );
    case 'open':
      return (
        <g>
          <path d="M88 100 Q100 120 112 100 Z" fill="#7a2b3a" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
          <path d="M93 109 Q100 104 107 109 Q100 114 93 109 Z" fill="#ff8a9a" />
        </g>
      );
    case 'smirk':
      return <path d="M90 104 Q102 108 110 99" stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />;
    case 'tongue':
      return (
        <g>
          <path d="M104 106 Q106 116 112 113 Q114 107 110 104 Z" fill="#ff8a9a" stroke={INK} strokeWidth={1.5} />
          <path d="M88 102 Q100 112 112 102" stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />
        </g>
      );
    case 'o':
      return <ellipse cx={100} cy={106} rx={5} ry={6} fill="#7a2b3a" stroke={INK} strokeWidth={2.5} />;
    default:
      return <path d="M89 102 Q100 112 111 102" stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />;
  }
}

// ---------------------------------------------------------------------------
// Accessories
// ---------------------------------------------------------------------------
function Glasses({ type, clipId = 'g' }: { type: string; clipId?: string }) {
  if (X.glasses[type]) return <>{X.glasses[type](clipId)}</>;
  const s = { stroke: INK, strokeWidth: 2.5, fill: 'rgba(255,255,255,0.15)' };
  switch (type) {
    case 'round':
      return <g {...s}><circle cx={84} cy={82} r={11} /><circle cx={116} cy={82} r={11} /><path d="M95 81 Q100 77 105 81" fill="none" /></g>;
    case 'square':
      return <g {...s}><rect x={72} y={73} width={24} height={18} rx={4} /><rect x={104} y={73} width={24} height={18} rx={4} /><path d="M96 80 H104" /></g>;
    case 'cateye':
      return (
        <g stroke="#c2185b" strokeWidth={2.5} fill="rgba(255,255,255,0.15)">
          <path d="M70 74 Q84 72 96 78 Q94 92 84 92 Q72 92 70 74 Z" />
          <path d="M130 74 Q116 72 104 78 Q106 92 116 92 Q128 92 130 74 Z" />
          <path d="M96 80 H104" />
        </g>
      );
    case 'hearts':
      return (
        <g>
          <path d={heart(84, 83, 11)} fill="#ff4f9a" stroke="#c2185b" strokeWidth={2} />
          <path d={heart(116, 83, 11)} fill="#ff4f9a" stroke="#c2185b" strokeWidth={2} />
          <path d="M95 80 H105" stroke="#c2185b" strokeWidth={2.5} />
        </g>
      );
    case 'stars':
      return (
        <g>
          <polygon points={star(84, 83, 13, 0.55)} fill="#ffd23f" stroke={GOLD_D} strokeWidth={2} />
          <polygon points={star(116, 83, 13, 0.55)} fill="#ffd23f" stroke={GOLD_D} strokeWidth={2} />
          <path d="M95 80 H105" stroke={GOLD_D} strokeWidth={2.5} />
        </g>
      );
    case 'cool':
      return (
        <g>
          <path d="M70 76 H96 Q96 92 84 92 Q70 92 70 76 Z M104 76 H130 Q130 92 116 92 Q104 92 104 76 Z" fill="#1d1d2b" />
          <path d="M66 76 H134" stroke="#1d1d2b" strokeWidth={3} />
          <path d="M76 80 L82 86 M110 80 L116 86" stroke="#fff" strokeWidth={2} opacity={0.6} />
        </g>
      );
    default:
      return null;
  }
}

function Earrings({ type }: { type: string }) {
  if (X.earrings[type]) return <Pair>{X.earrings[type]()}</Pair>;
  let el: ReactNode = null;
  switch (type) {
    case 'studs': el = <circle cx={60} cy={94} r={2.8} fill={GOLD} stroke={GOLD_D} />; break;
    case 'pearls': el = <circle cx={60} cy={94} r={3.2} fill="#fffaf0" stroke="#d9d2c0" />; break;
    case 'diamonds': el = <polygon points="60,89 64,94 60,99 56,94" fill="#bdf2ff" stroke="#6cc7e0" />; break;
    case 'hoops': el = <circle cx={60} cy={99} r={6} fill="none" stroke={GOLD} strokeWidth={2} />; break;
    case 'stars': el = <g><path d="M60 92 V96" stroke={GOLD} strokeWidth={1.5} /><polygon points={star(60, 100, 5)} fill="#ffd23f" stroke={GOLD_D} /></g>; break;
    case 'hearts': el = <g><path d="M60 92 V96" stroke={GOLD} strokeWidth={1.5} /><path d={heart(60, 100, 4.5)} fill="#ff4f9a" /></g>; break;
  }
  return el ? <Pair>{el}</Pair> : null;
}

function Necklace({ type }: { type: string }) {
  if (X.necklaces[type]) return <>{X.necklaces[type]()}</>;
  switch (type) {
    case 'chain':
      return <path d="M86 128 Q100 146 114 128" stroke={GOLD} strokeWidth={2.2} fill="none" />;
    case 'pearls':
      return (
        <g>
          {Array.from({ length: 9 }, (_, i) => {
            const t = i / 8;
            const x = 86 + 28 * t;
            const y = 128 + 4 * 16 * t * (1 - t) * 0.9;
            return <circle key={i} cx={x} cy={y} r={2.6} fill="#fffaf0" stroke="#d9d2c0" strokeWidth={0.8} />;
          })}
        </g>
      );
    case 'beads': {
      const cols = ['#e63946', '#ff9f43', '#ffd23f', '#5bd16b', '#4fa3ff', '#9b6bff'];
      return (
        <g>
          {Array.from({ length: 9 }, (_, i) => {
            const t = i / 8;
            return <circle key={i} cx={86 + 28 * t} cy={128 + 14 * 4 * t * (1 - t)} r={2.6} fill={cols[i % cols.length]} />;
          })}
        </g>
      );
    }
    case 'star':
      return (
        <g>
          <path d="M86 128 Q100 142 114 128" stroke={GOLD} strokeWidth={1.5} fill="none" />
          <polygon points={star(100, 142, 6)} fill="#ffd23f" stroke={GOLD_D} />
        </g>
      );
    case 'heart':
      return (
        <g>
          <path d="M86 128 Q100 142 114 128" stroke={GOLD} strokeWidth={1.5} fill="none" />
          <path d={heart(100, 142, 6)} fill="#ff4f9a" stroke="#c2185b" />
        </g>
      );
    case 'medal':
      return (
        <g>
          <path d="M88 126 L98 150 M112 126 L102 150" stroke="#4fa3ff" strokeWidth={4} />
          <circle cx={100} cy={154} r={8} fill="#ffd23f" stroke={GOLD_D} strokeWidth={2} />
          <polygon points={star(100, 154, 4)} fill={GOLD_D} />
        </g>
      );
    default:
      return null;
  }
}

function Bracelet({ type }: { type: string }) {
  if (X.bracelets[type]) return <>{X.bracelets[type]()}</>;
  switch (type) {
    case 'gold':
      return <ellipse cx={59} cy={180} rx={8} ry={3.5} fill="none" stroke={GOLD} strokeWidth={3} />;
    case 'friendship':
      return (
        <g>
          <ellipse cx={59} cy={180} rx={8} ry={3.5} fill="none" stroke="#ff8cc6" strokeWidth={3} />
          <ellipse cx={59} cy={180} rx={8} ry={3.5} fill="none" stroke="#4fa3ff" strokeWidth={3} strokeDasharray="3 3" />
        </g>
      );
    case 'watch':
      return (
        <g>
          <ellipse cx={141} cy={180} rx={8} ry={3.5} fill="none" stroke="#222233" strokeWidth={3} />
          <rect x={136} y={175} width={10} height={9} rx={2} fill="#222233" />
          <rect x={138} y={177} width={6} height={5} rx={1} fill="#4fa3ff" />
        </g>
      );
    case 'charm':
      return (
        <g>
          <ellipse cx={59} cy={180} rx={8} ry={3.5} fill="none" stroke={GOLD} strokeWidth={2} />
          <polygon points={star(54, 186, 3)} fill="#ffd23f" />
          <path d={heart(60, 187, 2.6)} fill="#ff4f9a" />
          <circle cx={65} cy={185} r={2} fill="#4fa3ff" />
        </g>
      );
    default:
      return null;
  }
}

function Hat({ type, color }: { type: string; color: string }) {
  if (X.hats[type]) return <>{X.hats[type](color)}</>;
  const d = shade(color, -0.22);
  switch (type) {
    case 'cap':
      return (
        <g>
          <path d="M56 70 C56 34 80 24 100 24 C120 24 144 34 144 70 Z" fill={color} stroke={d} strokeWidth={2} />
          <path d="M54 68 H150 Q162 70 158 78 H52 Q46 72 54 68 Z" fill={d} />
          <circle cx={100} cy={25} r={4} fill={d} />
        </g>
      );
    case 'beanie':
      return (
        <g>
          <path d="M56 70 C54 28 80 20 100 20 C120 20 146 28 144 70 Z" fill={color} stroke={d} strokeWidth={2} />
          <rect x={53} y={60} width={94} height={16} rx={7} fill={d} />
          <circle cx={100} cy={17} r={9} fill={shade(color, 0.4)} />
        </g>
      );
    case 'headband':
      return <path d="M60 72 C60 40 82 32 100 32 C118 32 140 40 140 72" stroke={color} strokeWidth={7} fill="none" strokeLinecap="round" />;
    case 'bow':
      return (
        <g transform="translate(128 40) rotate(20)">
          <path d="M0 0 L-18 -12 L-18 12 Z M0 0 L18 -12 L18 12 Z" fill={color} stroke={d} strokeWidth={2} strokeLinejoin="round" />
          <circle cx={0} cy={0} r={5} fill={d} />
        </g>
      );
    case 'catears':
      return (
        <Pair>
          <path d="M62 56 L64 20 L90 40 Z" fill={color} stroke={d} strokeWidth={2} strokeLinejoin="round" />
          <path d="M67 48 L68 30 L82 41 Z" fill="#ffb3c7" />
        </Pair>
      );
    case 'bunnyears':
      return (
        <Pair>
          <ellipse cx={80} cy={10} rx={10} ry={28} fill="#fff" stroke="#ddd" strokeWidth={2} transform="rotate(-10 80 30)" />
          <ellipse cx={80} cy={12} rx={5} ry={20} fill="#ffb3c7" transform="rotate(-10 80 30)" />
        </Pair>
      );
    case 'headphones':
      return (
        <g>
          <path d="M58 84 C56 30 144 30 142 84" stroke="#333344" strokeWidth={6} fill="none" />
          <Pair><rect x={50} y={72} width={14} height={26} rx={6} fill={color} stroke={d} strokeWidth={2} /></Pair>
        </g>
      );
    case 'flowers': {
      const cols = ['#ff8cc6', '#ffd23f', '#c77dff', '#ff6b6b', '#4fa3ff'];
      const pts = Array.from({ length: 7 }, (_, i) => {
        const a = Math.PI + (i / 6) * Math.PI;
        return [100 + 42 * Math.cos(a), 72 + 38 * Math.sin(a)];
      });
      return (
        <g>
          {pts.map(([x, y], i) => (
            <g key={i}>
              {[0, 72, 144, 216, 288].map((r) => (
                <circle key={r} cx={x + 4.5 * Math.cos((r * Math.PI) / 180)} cy={y + 4.5 * Math.sin((r * Math.PI) / 180)} r={3.6} fill={cols[i % cols.length]} />
              ))}
              <circle cx={x} cy={y} r={2.6} fill="#fff6b0" />
            </g>
          ))}
        </g>
      );
    }
    case 'party':
      return (
        <g>
          <path d="M82 40 L100 0 L118 40 Z" fill={color} stroke={d} strokeWidth={2} strokeLinejoin="round" />
          <path d="M89 26 L111 26 M85 34 L115 34 M94 14 L106 14" stroke="#fff" strokeWidth={3} />
          <circle cx={100} cy={2} r={5} fill="#ffd23f" />
        </g>
      );
    case 'wizard':
      return (
        <g>
          <path d="M60 58 L106 0 L140 58 Z" fill={color} stroke={d} strokeWidth={2} strokeLinejoin="round" />
          <ellipse cx={100} cy={58} rx={52} ry={9} fill={d} />
          <polygon points={star(98, 36, 6)} fill="#ffd23f" />
          <polygon points={star(114, 20, 4)} fill="#ffd23f" />
          <circle cx={84} cy={48} r={2} fill="#fff" />
        </g>
      );
    case 'tiara':
      return (
        <g>
          <path d="M70 46 Q100 30 130 46 L126 40 L116 42 L108 28 L100 36 L92 28 L84 42 L74 40 Z" fill="#e6e8f2" stroke="#a7abc2" strokeWidth={1.5} />
          <circle cx={100} cy={38} r={4} fill="#ff4f9a" />
          <circle cx={86} cy={41} r={2.4} fill="#4fa3ff" />
          <circle cx={114} cy={41} r={2.4} fill="#4fa3ff" />
        </g>
      );
    case 'crown':
      return (
        <g>
          <path d="M66 50 L64 18 L82 34 L92 12 L100 30 L108 12 L118 34 L136 18 L134 50 Z" fill="#ffd23f" stroke={GOLD_D} strokeWidth={2} strokeLinejoin="round" />
          <circle cx={100} cy={42} r={4.5} fill="#e63946" />
          <circle cx={80} cy={43} r={3} fill="#4fa3ff" />
          <circle cx={120} cy={43} r={3} fill="#5bd16b" />
        </g>
      );
    case 'helmet':
      return (
        <g>
          <circle cx={100} cy={78} r={58} fill="rgba(190,230,255,0.25)" stroke="#d9d9e6" strokeWidth={5} />
          <path d="M60 50 Q74 30 96 26" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.8} />
          <rect x={70} y={126} width={60} height={12} rx={6} fill="#d9d9e6" />
        </g>
      );
    default:
      return null;
  }
}

// ---------------------------------------------------------------------------
// Pets (sit at the avatar's feet, on the right)
// ---------------------------------------------------------------------------
function Pet({ type }: { type: string }) {
  if (X.pets[type]) return <>{X.pets[type]()}</>;
  if (type === 'none') return null;
  const cx = 168, hy = 220, by = 244;
  const looks: Record<string, { c: string; d: string; belly?: string }> = {
    cat: { c: '#ff9f43', d: '#d9772a', belly: '#ffe0b8' },
    dog: { c: '#c8955b', d: '#8d6440', belly: '#f2dcc0' },
    bunny: { c: '#f4f4f8', d: '#c9c9d8', belly: '#ffffff' },
    hamster: { c: '#f2c38b', d: '#c99560', belly: '#fff3e0' },
    fox: { c: '#ff7a3d', d: '#c9531f', belly: '#ffffff' },
    panda: { c: '#ffffff', d: '#2b2b38', belly: '#ffffff' },
    penguin: { c: '#2b2b38', d: '#15151f', belly: '#ffffff' },
    chick: { c: '#ffd23f', d: '#e0a800' },
    dragon: { c: '#5bd16b', d: '#2f9a40', belly: '#d8f5b0' },
    unicorn: { c: '#ffffff', d: '#d6cdea', belly: '#ffffff' },
  };
  const L = looks[type] || looks.cat;
  const ears: ReactNode = (() => {
    switch (type) {
      case 'cat': case 'fox':
        return <path d={`M${cx - 14} ${hy - 6} L${cx - 12} ${hy - 23} L${cx - 2} ${hy - 13} Z M${cx + 14} ${hy - 6} L${cx + 12} ${hy - 23} L${cx + 2} ${hy - 13} Z`} fill={L.c} stroke={L.d} strokeWidth={1.5} strokeLinejoin="round" />;
      case 'dog':
        return <><ellipse cx={cx - 14} cy={hy + 2} rx={6} ry={11} fill={L.d} /><ellipse cx={cx + 14} cy={hy + 2} rx={6} ry={11} fill={L.d} /></>;
      case 'bunny':
        return <><ellipse cx={cx - 7} cy={hy - 22} rx={5} ry={14} fill={L.c} stroke={L.d} strokeWidth={1.5} /><ellipse cx={cx + 7} cy={hy - 22} rx={5} ry={14} fill={L.c} stroke={L.d} strokeWidth={1.5} /><ellipse cx={cx - 7} cy={hy - 22} rx={2.4} ry={9} fill="#ffb3c7" /><ellipse cx={cx + 7} cy={hy - 22} rx={2.4} ry={9} fill="#ffb3c7" /></>;
      case 'hamster':
        return <><circle cx={cx - 11} cy={hy - 12} r={5} fill={L.d} /><circle cx={cx + 11} cy={hy - 12} r={5} fill={L.d} /></>;
      case 'panda':
        return <><circle cx={cx - 12} cy={hy - 12} r={6} fill={L.d} /><circle cx={cx + 12} cy={hy - 12} r={6} fill={L.d} /></>;
      case 'dragon':
        return <><path d={`M${cx - 8} ${hy - 14} L${cx - 12} ${hy - 26} L${cx - 3} ${hy - 16} Z M${cx + 8} ${hy - 14} L${cx + 12} ${hy - 26} L${cx + 3} ${hy - 16} Z`} fill="#ffd23f" /><path d={`M${cx - 16} ${by - 6} L${cx - 32} ${by - 18} L${cx - 26} ${by - 4} Z`} fill={L.d} /></>;
      case 'unicorn':
        return <><path d={`M${cx - 3} ${hy - 14} L${cx} ${hy - 32} L${cx + 3} ${hy - 14} Z`} fill="#ffd23f" stroke={GOLD_D} strokeWidth={1} /><path d={`M${cx + 10} ${hy - 12} Q${cx + 22} ${hy - 4} ${cx + 18} ${hy + 10}`} stroke="#ff8cc6" strokeWidth={5} fill="none" strokeLinecap="round" /><path d={`M${cx + 6} ${hy - 14} Q${cx + 16} ${hy - 8} ${cx + 14} ${hy + 4}`} stroke="#9b6bff" strokeWidth={4} fill="none" strokeLinecap="round" /></>;
      default:
        return null;
    }
  })();
  return (
    <g>
      {/* tail */}
      {(type === 'cat' || type === 'fox' || type === 'dog') && (
        <path d={`M${cx + 14} ${by + 2} Q${cx + 30} ${by - 4} ${cx + 26} ${by - 20}`} stroke={L.c} strokeWidth={type === 'fox' ? 9 : 6} fill="none" strokeLinecap="round" />
      )}
      {type === 'fox' && <circle cx={cx + 26} cy={by - 21} r={4} fill="#fff" />}
      <ellipse cx={cx} cy={by} rx={type === 'penguin' ? 15 : 17} ry={13} fill={L.c} stroke={L.d} strokeWidth={1.5} />
      {L.belly && <ellipse cx={cx} cy={by + 2} rx={9} ry={8} fill={L.belly} />}
      {ears}
      <circle cx={cx} cy={hy} r={15} fill={L.c} stroke={L.d} strokeWidth={1.5} />
      {type === 'penguin' && <ellipse cx={cx} cy={hy + 3} rx={10} ry={9} fill="#fff" />}
      {type === 'panda' && <><ellipse cx={cx - 6} cy={hy} rx={4.5} ry={5.5} fill={L.d} /><ellipse cx={cx + 6} cy={hy} rx={4.5} ry={5.5} fill={L.d} /></>}
      {type === 'fox' && <path d={`M${cx - 14} ${hy + 2} Q${cx} ${hy + 18} ${cx + 14} ${hy + 2} Q${cx} ${hy + 8} ${cx - 14} ${hy + 2} Z`} fill="#fff" />}
      <circle cx={cx - 5.5} cy={hy} r={2.4} fill={type === 'panda' || type === 'penguin' ? '#fff' : INK} />
      <circle cx={cx + 5.5} cy={hy} r={2.4} fill={type === 'panda' || type === 'penguin' ? '#fff' : INK} />
      {type === 'chick' || type === 'penguin'
        ? <path d={`M${cx - 3.5} ${hy + 5} L${cx + 3.5} ${hy + 5} L${cx} ${hy + 9} Z`} fill="#ff9f43" />
        : <ellipse cx={cx} cy={hy + 5} rx={2.2} ry={1.6} fill={type === 'dog' ? INK : '#ff7a9a'} />}
      <ellipse cx={cx - 10} cy={hy + 6} rx={3} ry={2} fill="#ff8aa8" opacity={0.5} />
      <ellipse cx={cx + 10} cy={hy + 6} rx={3} ry={2} fill="#ff8aa8" opacity={0.5} />
      {type === 'cat' && <path d={`M${cx - 8} ${hy + 5} L${cx - 18} ${hy + 3} M${cx + 8} ${hy + 5} L${cx + 18} ${hy + 3}`} stroke={L.d} strokeWidth={1} />}
      {type === 'chick' && <path d={`M${cx - 2} ${hy - 15} Q${cx} ${hy - 22} ${cx + 3} ${hy - 15}`} stroke={L.d} strokeWidth={2} fill="none" />}
    </g>
  );
}

// ---------------------------------------------------------------------------
// The avatar
// ---------------------------------------------------------------------------
export function Avatar({
  config, size = 200, headOnly = false, className, bounce = false, emotion, pose = 'down',
}: {
  config?: Partial<AvatarConfig> | null;
  size?: number;
  headOnly?: boolean;
  className?: string;
  bounce?: boolean;
  /** Social-skills scenes: an expressive face instead of the chosen eyes/brows/mouth. */
  emotion?: Emotion;
  /** Social-skills scenes: body language (arm position). */
  pose?: Pose;
}) {
  const c = withDefaults(config);
  const uid = useId().replace(/:/g, '');
  const skinD = shade(c.skin, -0.15);
  const viewBox = headOnly ? '40 10 120 120' : '0 0 200 260';
  const height = headOnly ? size : (size * 260) / 200;
  const isDress = c.top === 'dress' || c.top === 'gown';
  const metal = [c.hairColor, c.topColor, c.bottomColor, c.shoesColor, c.hatColor, c.backColor].some(isMetal);
  for (const f of ['hairColor', 'topColor', 'bottomColor', 'shoesColor', 'hatColor', 'backColor'] as const) c[f] = paint(c[f], uid);

  return (
    <svg
      viewBox={viewBox}
      width={size}
      height={height}
      className={`${className || ''} ${bounce ? 'avatar-bounce' : ''}`}
      style={{ ['--skin' as string]: c.skin, overflow: headOnly ? 'hidden' : 'visible' }}
      role="img"
      aria-label="Avatar"
    >
      {metal && <MetalDefs uid={uid} />}
      {!headOnly && <BackItem type={c.back} color={c.backColor} />}
      <HairBack type={c.hair} color={c.hairColor} />

      {!headOnly && (
        <g>
          {/* legs */}
          <path d="M86 196 V242" stroke={skinD} strokeWidth={17} strokeLinecap="round" />
          <path d="M114 196 V242" stroke={skinD} strokeWidth={17} strokeLinecap="round" />
          <path d="M86 196 V242" stroke={c.skin} strokeWidth={13} strokeLinecap="round" />
          <path d="M114 196 V242" stroke={c.skin} strokeWidth={13} strokeLinecap="round" />
          {!isDress || c.top === 'dress' ? <Bottom type={c.bottom} color={c.bottomColor} clipId={`bclip${uid}`} /> : null}
          <Shoe type={c.shoes} color={c.shoesColor} />
          <g transform="translate(200 0) scale(-1 1)"><Shoe type={c.shoes} color={c.shoesColor} /></g>
          {/* arms */}
          {pose === 'down' && <Pair>
            <path d="M72 138 L58 184" stroke={skinD} strokeWidth={15} strokeLinecap="round" />
            <path d="M72 138 L58 184" stroke={c.skin} strokeWidth={11} strokeLinecap="round" />
          </Pair>}
          <rect x={92} y={108} width={16} height={24} rx={6} fill={skinD} />
          <Top type={c.top} color={c.topColor} skin={c.skin} clipId={`clip${uid}`} />
          <BackItemFront type={c.back} color={c.backColor} />
          {pose === 'down' && <Bracelet type={c.bracelet} />}
          {pose === 'down' && <Pair>
            <circle cx={57} cy={189} r={8} fill={c.skin} stroke={skinD} strokeWidth={2} />
          </Pair>}
          {pose !== 'down' && poseLayer(pose) === 'mid' && <PoseArms pose={pose} skin={c.skin} skinD={skinD} sleeve={c.topColor} />}
          <Necklace type={c.necklace} />
        </g>
      )}

      {/* head */}
      <Pair><ellipse cx={61} cy={84} rx={7} ry={10} fill={c.skin} stroke={skinD} strokeWidth={2} /></Pair>
      <ellipse cx={100} cy={78} rx={40} ry={42} fill={c.skin} stroke={skinD} strokeWidth={2} />
      <Earrings type={c.earrings} />
      {c.blush && (
        <Pair><ellipse cx={74} cy={98} rx={7} ry={4.5} fill="#ff8aa8" opacity={0.45} /></Pair>
      )}
      {c.freckles && (
        <Pair>
          <circle cx={74} cy={93} r={1.2} fill={shade(c.skin, -0.4)} />
          <circle cx={79} cy={96} r={1.2} fill={shade(c.skin, -0.4)} />
          <circle cx={72} cy={98} r={1.2} fill={shade(c.skin, -0.4)} />
        </Pair>
      )}
      {emotion ? <EmotionFace emotion={emotion} eyeColor={c.eyeColor} browColor={shade(c.hairColor, -0.15)} /> : <>
        <Eye type={c.eyes} color={c.eyeColor} side="l" />
        <Eye type={c.eyes} color={c.eyeColor} side="r" />
        <Brows type={c.brows} color={shade(c.hairColor, -0.15)} />
      </>}
      <path d="M98 92 Q100 95 102 92" stroke={skinD} strokeWidth={2} fill="none" strokeLinecap="round" />
      {!emotion && <Mouth type={c.mouth} />}
      <HairFront type={c.hair} color={c.hairColor} />
      <Glasses type={c.glasses} clipId={`gclip${uid}`} />
      <Hat type={c.hat} color={c.hatColor} />
      {!headOnly && pose !== 'down' && poseLayer(pose) === 'front' && <PoseArms pose={pose} skin={c.skin} skinD={skinD} sleeve={c.topColor} />}
      {!headOnly && <Pet type={c.pet} />}
    </svg>
  );
}
