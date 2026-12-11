// Expressive faces and body poses for the social-skills scenes.
// Drawn in the avatar's coordinate space (viewBox 0 0 200 260; eyes at y≈82, mouth at y≈104).

export type Emotion =
  | 'happy' | 'excited' | 'proud' | 'calm' | 'grateful'
  | 'sad' | 'hurt' | 'lonely' | 'disappointed'
  | 'angry' | 'frustrated' | 'annoyed'
  | 'worried' | 'nervous' | 'scared'
  | 'surprised' | 'embarrassed' | 'confused' | 'bored' | 'jealous' | 'shy' | 'guilty';

export type Pose = 'down' | 'wave' | 'cheer' | 'crossed' | 'hips' | 'face' | 'cover' | 'chin' | 'shrug' | 'hold' | 'point' | 'slump';

const INK = '#2d2140';

type EyeStyle = 'open' | 'wide' | 'happy' | 'half' | 'narrow' | 'squeeze' | 'closed';
type BrowStyle = 'neutral' | 'angry' | 'sad' | 'raised' | 'flat' | 'oneUp' | 'slightAngry' | 'slightSad';
type MouthStyle = 'smile' | 'big' | 'small' | 'frown' | 'flat' | 'wavy' | 'o' | 'bigO' | 'grimace' | 'pout' | 'side' | 'tight' | 'wobble';
type Extra = 'tear' | 'tears' | 'sweat' | 'blush' | 'anger' | 'sparkle' | 'sigh' | 'question' | 'steam';

interface Spec { eyes: EyeStyle; look?: [number, number]; brows: BrowStyle; mouth: MouthStyle; extras?: Extra[] }

const SPECS: Record<Emotion, Spec> = {
  happy: { eyes: 'open', brows: 'neutral', mouth: 'smile' },
  excited: { eyes: 'wide', brows: 'raised', mouth: 'big', extras: ['sparkle'] },
  proud: { eyes: 'happy', brows: 'neutral', mouth: 'smile', extras: ['blush'] },
  calm: { eyes: 'closed', brows: 'neutral', mouth: 'small' },
  grateful: { eyes: 'happy', brows: 'slightSad', mouth: 'smile', extras: ['blush'] },
  sad: { eyes: 'open', look: [0, 2.5], brows: 'sad', mouth: 'frown' },
  hurt: { eyes: 'open', look: [0, 2], brows: 'sad', mouth: 'wobble', extras: ['tears'] },
  lonely: { eyes: 'half', look: [-2, 2], brows: 'slightSad', mouth: 'frown' },
  disappointed: { eyes: 'half', look: [0, 2.5], brows: 'slightSad', mouth: 'tight', extras: ['sigh'] },
  angry: { eyes: 'narrow', brows: 'angry', mouth: 'tight', extras: ['anger'] },
  frustrated: { eyes: 'squeeze', brows: 'angry', mouth: 'grimace', extras: ['steam'] },
  annoyed: { eyes: 'half', look: [3, -1], brows: 'slightAngry', mouth: 'side' },
  worried: { eyes: 'open', brows: 'sad', mouth: 'wavy', extras: ['sweat'] },
  nervous: { eyes: 'open', look: [-3, 0], brows: 'sad', mouth: 'grimace', extras: ['sweat'] },
  scared: { eyes: 'wide', brows: 'sad', mouth: 'bigO', extras: ['sweat'] },
  surprised: { eyes: 'wide', brows: 'raised', mouth: 'o' },
  embarrassed: { eyes: 'squeeze', brows: 'sad', mouth: 'wavy', extras: ['blush', 'sweat'] },
  confused: { eyes: 'open', look: [2, -2], brows: 'oneUp', mouth: 'side', extras: ['question'] },
  bored: { eyes: 'half', look: [0, 0], brows: 'flat', mouth: 'flat' },
  jealous: { eyes: 'narrow', look: [-3.5, 0], brows: 'slightAngry', mouth: 'pout' },
  shy: { eyes: 'open', look: [-2, 3], brows: 'slightSad', mouth: 'small', extras: ['blush'] },
  guilty: { eyes: 'half', look: [-3, 2], brows: 'sad', mouth: 'wavy' },
};

function Eye({ side, style, color, look = [0, 0] }: { side: 'l' | 'r'; style: EyeStyle; color: string; look?: [number, number] }) {
  const cx = side === 'l' ? 84 : 116, cy = 82;
  const [dx, dy] = look;
  const ball = (rx: number, ry: number, pr: number) => (
    <g>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#fff" stroke={INK} strokeWidth={0.8} />
      <circle cx={cx + dx} cy={cy + 1 + dy} r={pr} fill={color} />
      <circle cx={cx + dx} cy={cy + 1 + dy} r={pr * 0.48} fill={INK} />
      <circle cx={cx + dx + pr * 0.35} cy={cy - 1.5 + dy} r={pr * 0.32} fill="#fff" />
    </g>
  );
  switch (style) {
    case 'wide': return ball(9, 10, 4);
    case 'happy': return <path d={`M${cx - 7} ${cy + 2} Q${cx} ${cy - 7} ${cx + 7} ${cy + 2}`} stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />;
    case 'closed': return <path d={`M${cx - 7} ${cy} Q${cx} ${cy + 5} ${cx + 7} ${cy}`} stroke={INK} strokeWidth={2.6} fill="none" strokeLinecap="round" />;
    case 'squeeze': {
      const k = side === 'l' ? 1 : -1;
      return <path d={`M${cx - 6 * k} ${cy - 5} L${cx + 5 * k} ${cy} L${cx - 6 * k} ${cy + 5}`} stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
    }
    case 'half':
      return (
        <g>
          {ball(7, 8, 5)}
          <path d={`M${cx - 8} ${cy + 1} H${cx + 8} V${cy - 10} H${cx - 8} Z`} fill="var(--skin)" />
          <path d={`M${cx - 7.5} ${cy + 1} H${cx + 7.5}`} stroke={INK} strokeWidth={2.4} strokeLinecap="round" />
        </g>
      );
    case 'narrow': {
      // a lid slanting down toward the nose
      const inner = side === 'l' ? cx + 8 : cx - 8, outer = side === 'l' ? cx - 8 : cx + 8;
      return (
        <g>
          {ball(7, 8, 5)}
          <path d={`M${outer} ${cy - 10} L${outer} ${cy - 5} L${inner} ${cy + 1} L${inner} ${cy - 10} Z`} fill="var(--skin)" />
          <path d={`M${outer} ${cy - 5} L${inner} ${cy + 1}`} stroke={INK} strokeWidth={2.4} strokeLinecap="round" />
        </g>
      );
    }
    default: return ball(7, 8, 5);
  }
}

function Brows({ style, color }: { style: BrowStyle; color: string }) {
  // [outer y, inner y, curve] per side
  const m: Record<BrowStyle, [number, number, number, number?, number?]> = {
    neutral: [70, 69, -4],
    angry: [64, 75, 0],
    slightAngry: [67, 72, -1],
    sad: [73, 63, -1],
    slightSad: [71, 66, -2],
    raised: [62, 61, -5],
    flat: [70, 70, 0],
    oneUp: [70, 69, -2, 60, 61], // left normal, right raised
  };
  const [o, i, c, ro, ri] = m[style];
  const l = `M76 ${o} Q84 ${(o + i) / 2 + c} 92 ${i}`;
  const r = `M108 ${ri ?? i} Q116 ${((ro ?? o) + (ri ?? i)) / 2 + c} 124 ${ro ?? o}`;
  return (
    <g stroke={color} strokeWidth={3.2} strokeLinecap="round" fill="none">
      <path d={l} /><path d={r} />
    </g>
  );
}

function Mouth({ style }: { style: MouthStyle }) {
  const s = { stroke: INK, strokeWidth: 3, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  switch (style) {
    case 'big': return <g><path d="M86 99 Q100 120 114 99 Z" fill="#7a2b3a" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" /><path d="M92 109 Q100 104 108 109 Q100 115 92 109 Z" fill="#ff8a9a" /></g>;
    case 'small': return <path d="M94 104 Q100 108 106 104" {...s} />;
    case 'frown': return <path d="M89 109 Q100 99 111 109" {...s} />;
    case 'flat': return <path d="M91 105 H109" {...s} />;
    case 'tight': return <path d="M92 107 Q100 103 108 107" {...s} />;
    case 'wavy': return <path d="M88 106 Q92 102 96 106 Q100 110 104 106 Q108 102 112 106" {...s} strokeWidth={2.6} />;
    case 'wobble': return <path d="M89 109 Q93 102 97 106 Q100 103 103 106 Q107 102 111 109" {...s} strokeWidth={2.6} />;
    case 'o': return <ellipse cx={100} cy={106} rx={5} ry={6} fill="#7a2b3a" stroke={INK} strokeWidth={2.5} />;
    case 'bigO': return <ellipse cx={100} cy={107} rx={7} ry={9} fill="#7a2b3a" stroke={INK} strokeWidth={2.5} />;
    case 'grimace':
      return (
        <g>
          <rect x={88} y={100} width={24} height={10} rx={4} fill="#fff" stroke={INK} strokeWidth={2.4} />
          <path d="M88 105 H112 M94 100 V110 M100 100 V110 M106 100 V110" stroke={INK} strokeWidth={1.2} />
        </g>
      );
    case 'pout': return <g><path d="M93 107 Q100 102 107 107" {...s} /><path d="M95 109 Q100 112 105 109" stroke={INK} strokeWidth={1.6} fill="none" strokeLinecap="round" /></g>;
    case 'side': return <path d="M90 107 Q100 106 110 101" {...s} />;
    default: return <path d="M89 102 Q100 112 111 102" {...s} />;
  }
}

function Extras({ list }: { list: Extra[] }) {
  return (
    <g>
      {list.map((e) => {
        switch (e) {
          case 'tear':
          case 'tears':
            return (
              <g key={e} fill="#7cc6ff" stroke="#3b8fd6" strokeWidth={1}>
                <path d="M80 92 Q77 100 80 103 Q84 100 80 92 Z" />
                {e === 'tears' && <path d="M120 92 Q117 100 120 103 Q124 100 120 92 Z" />}
              </g>
            );
          case 'sweat': return <path key={e} d="M138 58 Q133 68 138 71 Q143 68 138 58 Z" fill="#a8dcff" stroke="#3b8fd6" strokeWidth={1.2} />;
          case 'blush': return <g key={e} fill="#ff5d7d" opacity={0.55}><ellipse cx={74} cy={97} rx={9} ry={5} /><ellipse cx={126} cy={97} rx={9} ry={5} /></g>;
          case 'anger': return <g key={e} stroke="#e5484d" strokeWidth={2.6} strokeLinecap="round"><path d="M132 44 Q138 48 136 54 M144 44 Q138 48 140 54 M132 56 Q138 52 144 56" /></g>;
          case 'sparkle': return <g key={e} fill="#ffd23f" stroke="#e0a800" strokeWidth={1}><path d="M150 50 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z" /><path d="M46 60 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" /></g>;
          case 'sigh': return <g key={e} fill="#e9eef7" stroke="#b9c4d8" strokeWidth={1.2}><circle cx={122} cy={112} r={4} /><circle cx={131} cy={116} r={5.5} /></g>;
          case 'question': return <text key={e} x={146} y={50} fontSize={26} fontWeight={900} fill="#7c5cff" fontFamily="system-ui, sans-serif">?</text>;
          case 'steam': return <g key={e} stroke="#9aa3b5" strokeWidth={2.4} fill="none" strokeLinecap="round"><path d="M72 30 q-5 -6 0 -12 q5 -6 0 -12" /><path d="M128 30 q5 -6 0 -12 q-5 -6 0 -12" /></g>;
          default: return null;
        }
      })}
    </g>
  );
}

/** Eyes, brows, mouth and little extras (tears, sweat, blush…) for one emotion. */
export function EmotionFace({ emotion, eyeColor, browColor }: { emotion: Emotion; eyeColor: string; browColor: string }) {
  const sp = SPECS[emotion] || SPECS.happy;
  return (
    <g>
      <Eye side="l" style={sp.eyes} color={eyeColor} look={sp.look} />
      <Eye side="r" style={sp.eyes} color={eyeColor} look={sp.look} />
      <Brows style={sp.brows} color={browColor} />
      <Mouth style={sp.mouth} />
      <Extras list={sp.extras || []} />
    </g>
  );
}

/** Which layer a pose's arms go in: 'mid' = over the shirt, 'front' = over the face too. */
export const poseLayer = (p: Pose) => (p === 'face' || p === 'cover' || p === 'chin' ? 'front' : 'mid');

const POSES: Record<Exclude<Pose, 'down'>, { l: number[]; r: number[] }> = {
  wave: { l: [72, 138, 58, 184], r: [128, 138, 150, 120, 154, 90] },
  cheer: { l: [72, 138, 54, 112, 48, 82], r: [128, 138, 146, 112, 152, 82] },
  crossed: { l: [72, 138, 68, 168, 120, 160], r: [128, 138, 132, 166, 82, 154] },
  hips: { l: [72, 138, 48, 160, 72, 178], r: [128, 138, 152, 160, 128, 178] },
  face: { l: [72, 138, 62, 150, 76, 104], r: [128, 138, 138, 150, 124, 104] },
  cover: { l: [72, 138, 64, 150, 88, 86], r: [128, 138, 136, 150, 112, 86] },
  chin: { l: [72, 138, 58, 184], r: [128, 138, 132, 162, 106, 114] },
  shrug: { l: [72, 138, 50, 158, 42, 136], r: [128, 138, 150, 158, 158, 136] },
  hold: { l: [72, 138, 68, 166, 90, 172], r: [128, 138, 132, 166, 110, 172] },
  point: { l: [72, 138, 58, 184], r: [128, 138, 152, 136, 180, 132] },
  slump: { l: [72, 140, 70, 188], r: [128, 140, 130, 188] },
};

/** Arms for a pose (replaces the avatar's own arms). */
export function PoseArms({ pose, skin, skinD, sleeve }: { pose: Exclude<Pose, 'down'>; skin: string; skinD: string; sleeve: string }) {
  const p = POSES[pose];
  const arm = (pts: number[], k: string) => {
    const d = `M${pts[0]} ${pts[1]} ` + pts.slice(2).reduce((acc, n, i) => acc + (i % 2 === 0 ? `L${n} ` : `${n} `), '');
    const hx = pts[pts.length - 2], hy = pts[pts.length - 1];
    // a short sleeve: from the shoulder toward the first bend
    const sx = pts[0] + (pts[2] - pts[0]) * 0.35, sy = pts[1] + (pts[3] - pts[1]) * 0.35;
    return (
      <g key={k}>
        <path d={d} stroke={skinD} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d={d} stroke={skin} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d={`M${pts[0]} ${pts[1]} L${sx} ${sy}`} stroke={sleeve} strokeWidth={17} strokeLinecap="round" />
        <circle cx={hx} cy={hy} r={8} fill={skin} stroke={skinD} strokeWidth={2} />
      </g>
    );
  };
  return <g>{arm(p.l, 'l')}{arm(p.r, 'r')}</g>;
}

/** A matching pose for an emotion, used when a scene doesn't say. */
export const POSE_FOR: Partial<Record<Emotion, Pose>> = {
  excited: 'cheer', proud: 'hips', angry: 'crossed', frustrated: 'hips', annoyed: 'crossed', worried: 'hold',
  nervous: 'hold', scared: 'face', surprised: 'face', embarrassed: 'cover', confused: 'shrug', bored: 'chin',
  jealous: 'crossed', shy: 'hold', sad: 'slump', lonely: 'slump', disappointed: 'slump', hurt: 'slump', guilty: 'hold',
};

/** How each feeling usually looks, for hints and answers. */
export const LOOKS: Record<Emotion, string> = {
  happy: 'a smile and relaxed eyebrows',
  excited: 'big open eyes, raised eyebrows, a big open smile, maybe arms up',
  proud: 'a closed-eye smile, chin up, hands on hips',
  calm: 'soft closed eyes and a small smile',
  grateful: 'a warm smile and pink cheeks',
  sad: 'eyebrows up in the middle, eyes looking down, mouth turned down',
  hurt: 'tears, eyebrows up in the middle, a wobbly mouth',
  lonely: 'droopy eyes looking away, a small frown, shoulders down',
  disappointed: 'droopy eyelids, a tight mouth, a little sigh',
  angry: 'eyebrows pulled down in the middle, narrow eyes, a tight mouth, crossed arms',
  frustrated: 'squeezed eyes, eyebrows pulled down, teeth showing, hands on hips',
  annoyed: 'half-closed eyes looking away, a sideways mouth, crossed arms',
  worried: 'eyebrows up in the middle, a wavy mouth, a sweat drop',
  nervous: 'eyes looking away, a stiff grin, a sweat drop',
  scared: 'very wide eyes, an open mouth, hands up by the face',
  surprised: 'wide eyes, eyebrows way up, an “O” mouth',
  embarrassed: 'pink cheeks, squeezed eyes, hiding the face',
  confused: 'one eyebrow up, a twisted mouth, a shrug',
  bored: 'half-closed eyes, a flat mouth, head on a hand',
  jealous: 'narrow eyes looking sideways, a pouty mouth, crossed arms',
  shy: 'looking down, a small smile, pink cheeks',
  guilty: 'looking away and down, a wavy mouth, eyebrows up in the middle',
};
