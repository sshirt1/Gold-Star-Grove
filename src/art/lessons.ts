// Step-by-step drawing lessons. Guides are SVG paths in a 400×400 box.

export type ArtLevel = 'easy' | 'medium' | 'hard';
export interface ArtStep {
  say: string;
  d: string[];
  /** A light sketch line: draw it softly (Hard lessons). Not part of the finished picture. */
  light?: boolean;
}
export interface ArtLesson {
  id: string;
  name: string;
  emoji: string;
  level: ArtLevel;
  steps: ArtStep[];
  /** Coloring idea shown at the end. */
  color: string;
  /** One art tip for this lesson. */
  tip?: string;
}

// ---- tiny path helpers (0..400 space) ----
const circ = (cx: number, cy: number, r: number) => `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0`;
const ell = (cx: number, cy: number, rx: number, ry: number) => `M${cx - rx} ${cy} a${rx} ${ry} 0 1 0 ${2 * rx} 0 a${rx} ${ry} 0 1 0 ${-2 * rx} 0`;
const rays = (cx: number, cy: number, r1: number, r2: number, n: number) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i * 2 * Math.PI) / n;
    return `M${Math.round(cx + r1 * Math.cos(a))} ${Math.round(cy + r1 * Math.sin(a))} L${Math.round(cx + r2 * Math.cos(a))} ${Math.round(cy + r2 * Math.sin(a))}`;
  }).join(' ');
const petals = (cx: number, cy: number, dist: number, r: number, n: number) =>
  Array.from({ length: n }, (_, i) => { const a = (i * 2 * Math.PI) / n - Math.PI / 2; return circ(Math.round(cx + dist * Math.cos(a)), Math.round(cy + dist * Math.sin(a)), r); });

const HORSE_BASE: ArtStep[] = [
  { say: 'Lightly draw two circles: a big one for the cheek and a small one for the nose.', d: [circ(235, 165, 50), circ(140, 285, 35)], light: true },
  { say: 'Connect them. Draw the front of the face, the round nose, and the jaw underneath.', d: ['M204 126 Q164 188 110 262', 'M110 262 Q100 304 140 314 Q166 318 178 302', 'M178 302 Q232 258 284 200'] },
  { say: 'Add the ears on top, then the long neck going down.', d: ['M215 122 L222 70 L248 118', 'M248 118 Q315 160 335 380', 'M282 205 Q285 300 262 380'] },
  { say: 'Draw the eye, the nostril and the mouth.', d: [ell(222, 160, 11, 7), ell(128, 282, 6, 10), 'M118 308 Q140 320 165 310'] },
];

export const ART_LESSONS: ArtLesson[] = [
  // ------------------------------------------------------------- EASY
  {
    id: 'draw-sun', name: 'Happy sun', emoji: '☀️', level: 'easy', color: 'Try yellow inside and orange rays!',
    steps: [
      { say: 'Draw a big circle in the middle.', d: [circ(200, 200, 90)] },
      { say: 'Add short lines all around. These are the sun’s rays.', d: [rays(200, 200, 110, 155, 12)] },
      { say: 'Give the sun two eyes.', d: [circ(170, 180, 9), circ(230, 180, 9)] },
      { say: 'Now a big smile!', d: ['M150 220 Q200 268 250 220'] },
    ],
  },
  {
    id: 'draw-cat-face', name: 'Cat face', emoji: '🐱', level: 'easy', color: 'Orange, gray or black cats are all cute. Pink inside the ears!',
    steps: [
      { say: 'Draw a big circle for the cat’s head.', d: [circ(200, 220, 100)] },
      { say: 'Add two pointy triangle ears on top.', d: ['M118 168 L122 72 L182 125', 'M282 168 L278 72 L218 125'] },
      { say: 'Draw two oval eyes.', d: [ell(165, 205, 14, 18), ell(235, 205, 14, 18)] },
      { say: 'Draw a little triangle nose and a mouth like a “w”.', d: ['M188 238 L212 238 L200 252 Z', 'M200 252 Q190 272 174 262', 'M200 252 Q210 272 226 262'] },
      { say: 'Add whiskers, three on each side… or two!', d: ['M150 245 L92 233', 'M150 257 L92 262', 'M250 245 L308 233', 'M250 257 L308 262'] },
    ],
  },
  {
    id: 'draw-fish', name: 'Little fish', emoji: '🐟', level: 'easy', color: 'Make your fish any colors you like. Blue water all around!',
    steps: [
      { say: 'Draw a big oval for the fish’s body.', d: [ell(180, 200, 110, 70)] },
      { say: 'Add a triangle tail on the side.', d: ['M287 200 L350 140 L350 260 Z'] },
      { say: 'Draw an eye and a smile.', d: [circ(122, 185, 12), 'M85 222 Q100 234 118 222'] },
      { say: 'Draw a fin on top and two curvy stripes.', d: ['M160 132 Q195 90 235 138', 'M200 140 Q218 200 200 262', 'M238 150 Q252 200 238 252'] },
      { say: 'Add bubbles going up!', d: [circ(60, 120, 10), circ(45, 85, 7), circ(68, 55, 5)] },
    ],
  },
  {
    id: 'draw-house', name: 'My house', emoji: '🏠', level: 'easy', color: 'Color the roof red or brown, and make the windows light blue.',
    steps: [
      { say: 'Draw a big square.', d: ['M110 190 L290 190 L290 340 L110 340 Z'] },
      { say: 'Draw a triangle roof on top.', d: ['M95 190 L200 95 L305 190'] },
      { say: 'Draw a door with a doorknob.', d: ['M175 340 L175 270 L225 270 L225 340', circ(215, 306, 4)] },
      { say: 'Add two windows with crosses in them.', d: ['M125 212 L162 212 L162 250 L125 250 Z M143 212 L143 250 M125 231 L162 231', 'M238 212 L275 212 L275 250 L238 250 Z M256 212 L256 250 M238 231 L275 231'] },
      { say: 'Add a chimney and the ground.', d: ['M245 136 L245 100 L270 100 L270 158', 'M40 340 L360 340'] },
    ],
  },
  {
    id: 'draw-flower', name: 'Smiling flower', emoji: '🌼', level: 'easy', color: 'Yellow middle, bright petals, green stem and leaves.',
    steps: [
      { say: 'Draw a circle for the middle of the flower.', d: [circ(200, 150, 30)] },
      { say: 'Draw round petals all the way around.', d: petals(200, 150, 56, 26, 6) },
      { say: 'Draw a long stem going down.', d: ['M200 233 Q190 290 200 350'] },
      { say: 'Add two leaves on the stem.', d: ['M196 300 Q150 268 128 300 Q160 322 196 306', 'M199 282 Q245 250 272 274 Q242 300 199 290'] },
      { say: 'Give the flower a happy face, and draw the ground.', d: [circ(190, 144, 4), circ(210, 144, 4), 'M188 160 Q200 170 212 160', 'M60 350 L340 350'] },
    ],
  },
  {
    id: 'draw-snowman', name: 'Snowman', emoji: '⛄', level: 'easy', color: 'Leave him white! Color the hat and nose, and add a blue sky.',
    steps: [
      { say: 'Draw a big circle at the bottom.', d: [circ(200, 295, 70)] },
      { say: 'Draw a middle-size circle on top of it.', d: [circ(200, 185, 50)] },
      { say: 'Draw a small circle for the head.', d: [circ(200, 105, 35)] },
      { say: 'Draw a hat: a flat line, then a box on top.', d: ['M160 74 L240 74', 'M178 74 L178 32 L222 32 L222 74'] },
      { say: 'Add eyes, a carrot nose and buttons.', d: [circ(188, 98, 4), circ(212, 98, 4), 'M200 106 L228 113 L200 116', circ(200, 165, 5), circ(200, 190, 5), circ(200, 215, 5)] },
      { say: 'Add stick arms.', d: ['M152 180 L100 140 M113 150 L98 162', 'M248 180 L300 140 M287 150 L302 162'] },
    ],
  },
  {
    id: 'draw-ladybug', name: 'Ladybug', emoji: '🐞', level: 'easy', color: 'Red body, black spots and head.',
    steps: [
      { say: 'Draw a big circle for the body.', d: [circ(200, 220, 100)] },
      { say: 'Draw a half circle on top for the head.', d: ['M150 134 Q200 72 250 134'] },
      { say: 'Draw a line down the middle.', d: ['M200 122 L200 320'] },
      { say: 'Add round spots on both sides.', d: [circ(150, 200, 18), circ(250, 200, 18), circ(160, 265, 15), circ(240, 265, 15)] },
      { say: 'Add eyes, two antennae and little legs.', d: [circ(183, 116, 5), circ(217, 116, 5), 'M180 106 Q165 70 150 62', 'M220 106 Q235 70 250 62', 'M104 200 L74 190 M102 242 L72 252', 'M296 200 L326 190 M298 242 L328 252'] },
    ],
  },

  // ------------------------------------------------------------- MEDIUM
  {
    id: 'draw-puppy', name: 'Puppy', emoji: '🐶', level: 'medium', color: 'Brown or tan fur, darker ears, and a bright collar.',
    steps: [
      { say: 'Draw a wide oval for the head.', d: [ell(200, 200, 85, 80)] },
      { say: 'Add floppy ears hanging down on each side.', d: ['M128 160 Q82 160 90 262 Q116 276 130 222', 'M272 160 Q318 160 310 262 Q284 276 270 222'] },
      { say: 'Draw two eyes.', d: [circ(170, 188, 10), circ(230, 188, 10)] },
      { say: 'Draw an oval snout and a nose on top of it.', d: [ell(200, 240, 40, 28), ell(200, 226, 14, 9)] },
      { say: 'Draw the mouth and a tongue sticking out.', d: ['M200 235 L200 250 M200 250 Q186 262 172 252 M200 250 Q214 262 228 252', 'M190 257 Q200 284 210 257'] },
      { say: 'Add a spot around one eye.', d: ['M215 172 Q232 150 255 168 Q262 195 246 208 Q222 210 215 192'] },
      { say: 'Draw a collar with a round tag.', d: ['M140 268 Q200 300 260 268', circ(200, 302, 10)] },
    ],
  },
  {
    id: 'draw-butterfly', name: 'Butterfly', emoji: '🦋', level: 'medium', color: 'Use the same colors on both sides, like a mirror!',
    tip: 'Whatever you draw on one side, draw on the other side too. That’s called symmetry.',
    steps: [
      { say: 'Draw a long thin oval for the body.', d: [ell(200, 210, 12, 70)] },
      { say: 'Add a round head and two curly antennae.', d: [circ(200, 128, 16), 'M195 114 Q182 80 165 70', 'M205 114 Q218 80 235 70'] },
      { say: 'Draw the two top wings. Make them match!', d: ['M190 180 Q120 88 70 130 Q58 205 190 215', 'M210 180 Q280 88 330 130 Q342 205 210 215'] },
      { say: 'Draw two smaller bottom wings.', d: ['M190 222 Q100 220 110 290 Q150 322 192 252', 'M210 222 Q300 220 290 290 Q250 322 208 252'] },
      { say: 'Add circles on the wings. Same on both sides!', d: [circ(122, 162, 18), circ(278, 162, 18), circ(145, 272, 12), circ(255, 272, 12)] },
    ],
  },
  {
    id: 'draw-owl', name: 'Owl', emoji: '🦉', level: 'medium', color: 'Brown feathers, yellow eyes, orange beak and feet.',
    steps: [
      { say: 'Draw a big egg shape for the body.', d: [ell(200, 220, 100, 120)] },
      { say: 'Add two pointy feather tufts on top.', d: ['M125 141 L120 85 L165 108', 'M275 141 L280 85 L235 108'] },
      { say: 'Draw two BIG round eyes with dots inside.', d: [circ(160, 175, 35), circ(240, 175, 35), circ(166, 180, 12), circ(234, 180, 12)] },
      { say: 'Add a small triangle beak.', d: ['M190 210 L210 210 L200 232 Z'] },
      { say: 'Draw a wing on each side.', d: ['M110 222 Q84 282 140 322', 'M290 222 Q316 282 260 322'] },
      { say: 'Draw little “u” shapes for belly feathers.', d: ['M168 262 Q178 275 188 262 M200 262 Q210 275 220 262 M183 288 Q193 301 203 288 M215 288 Q225 301 235 288'] },
      { say: 'Add feet and the branch she’s sitting on.', d: ['M172 338 L166 354 M182 340 L182 356 M218 340 L218 356 M228 338 L234 354', 'M50 356 L350 356'] },
    ],
  },
  {
    id: 'draw-rocket', name: 'Rocket', emoji: '🚀', level: 'medium', color: 'Silver or white rocket, red fins, yellow and orange flames. Dark space!',
    steps: [
      { say: 'Draw the rocket’s body: two straight sides and a pointy top.', d: ['M160 300 L160 150 Q200 60 240 150 L240 300 Z'] },
      { say: 'Draw a round window.', d: [circ(200, 182, 22)] },
      { say: 'Add a fin on each side.', d: ['M160 238 L120 300 L160 300', 'M240 238 L280 300 L240 300'] },
      { say: 'Draw flames coming out the bottom.', d: ['M170 300 Q182 350 200 382 Q218 350 230 300', 'M186 300 Q194 330 200 346 Q206 330 214 300'] },
      { say: 'Add a stripe and some stars in space.', d: ['M160 262 L240 262', 'M70 80 L70 110 M55 95 L85 95', 'M320 120 L320 150 M305 135 L335 135', circ(318, 320, 6), circ(80, 250, 5)] },
    ],
  },
  {
    id: 'draw-turtle', name: 'Turtle', emoji: '🐢', level: 'medium', color: 'A green turtle with a brown or dark green shell.',
    steps: [
      { say: 'Draw a dome for the shell with a flat bottom.', d: ['M90 250 Q200 80 310 250 Z'] },
      { say: 'Draw a pattern on the shell.', d: ['M148 250 Q154 200 200 185 Q246 200 252 250', 'M200 185 L200 250'] },
      { say: 'Draw the head peeking out on the right.', d: ['M298 232 Q345 195 368 225 Q365 258 306 250', circ(348, 222, 5), 'M343 238 Q353 244 362 236'] },
      { say: 'Add two short legs.', d: ['M120 250 L115 286 L146 286 L150 250', 'M250 250 L255 286 L286 286 L280 250'] },
      { say: 'Add a tiny tail and the ground.', d: ['M92 244 L60 254 L94 252', 'M40 290 L370 290'] },
    ],
  },
  {
    id: 'draw-cupcake', name: 'Cupcake', emoji: '🧁', level: 'medium', color: 'Pink frosting, a red cherry, and rainbow sprinkles!',
    steps: [
      { say: 'Draw the paper cup: wider at the top.', d: ['M130 232 L150 340 L250 340 L270 232 Z'] },
      { say: 'Add lines on the paper cup.', d: ['M163 232 L175 340 M200 232 L200 340 M237 232 L225 340'] },
      { say: 'Draw fluffy frosting on top.', d: ['M125 232 Q100 200 140 185 Q135 150 175 150 Q200 115 225 150 Q265 150 260 185 Q300 200 275 232 Z'] },
      { say: 'Put a cherry on top.', d: [circ(200, 112, 16), 'M200 96 Q205 80 222 72'] },
      { say: 'Draw tiny sprinkles.', d: ['M160 202 L170 196 M190 176 L198 183 M230 202 L240 207 M215 166 L222 160 M175 218 L185 221 M250 215 L258 209'] },
    ],
  },
  {
    id: 'draw-bunny', name: 'Bunny', emoji: '🐰', level: 'medium', color: 'White or gray bunny with pink inside the ears and pink cheeks.',
    steps: [
      { say: 'Draw a circle for the head.', d: [circ(200, 230, 75)] },
      { say: 'Draw two long ears, then a line inside each one.', d: ['M172 162 Q150 40 185 50 Q202 90 192 157', 'M228 162 Q250 40 215 50 Q198 90 208 157', 'M178 148 Q168 82 184 68', 'M222 148 Q232 82 216 68'] },
      { say: 'Draw two eyes.', d: [circ(172, 220, 9), circ(228, 220, 9)] },
      { say: 'Draw a nose, a mouth, and two front teeth.', d: ['M192 245 L208 245 L200 254 Z', 'M200 254 Q192 268 182 262 M200 254 Q208 268 218 262', 'M194 264 L194 274 L206 274 L206 264'] },
      { say: 'Add round cheeks and whiskers.', d: [circ(158, 250, 12), circ(242, 250, 12), 'M150 262 L110 256 M250 262 L290 256'] },
    ],
  },

  // ------------------------------------------------------------- HARD
  {
    id: 'draw-portrait', name: 'Draw a face', emoji: '🙂', level: 'hard', color: 'Pick a skin color, hair color and eye color. Add a shirt!',
    tip: 'Most people draw the eyes too high. They really go HALFWAY down the head!',
    steps: [
      { say: 'Lightly draw an egg shape for the head. Press softly; these are guide lines.', d: [ell(200, 190, 85, 110)], light: true },
      { say: 'Lightly draw a line across the middle and one down the middle.', d: ['M115 190 L285 190', 'M200 80 L200 300'], light: true },
      { say: 'Draw the eyes ON the middle line, one eye-width apart.', d: ['M150 190 Q170 176 190 190 Q170 203 150 190 Z', 'M210 190 Q230 176 250 190 Q230 203 210 190 Z', circ(170, 190, 7), circ(230, 190, 7)] },
      { say: 'Add eyebrows above the eyes.', d: ['M148 170 Q170 160 192 168', 'M208 168 Q230 160 252 170'] },
      { say: 'The nose goes halfway between the eyes and the chin.', d: ['M196 215 Q190 238 185 245 Q200 253 215 245'] },
      { say: 'The mouth goes halfway between the nose and the chin.', d: ['M175 270 Q200 286 225 270', 'M175 270 Q200 264 225 270'] },
      { say: 'Draw the cheeks and chin over your egg shape.', d: ['M116 196 Q120 268 162 294 Q200 308 238 294 Q280 268 284 196'] },
      { say: 'Ears go from the eye line down to the nose.', d: ['M115 190 Q100 200 108 225 Q115 245 122 240', 'M285 190 Q300 200 292 225 Q285 245 278 240'] },
      { say: 'Draw hair, a neck and shoulders. Then erase your guide lines!', d: ['M115 188 Q108 88 200 78 Q292 88 285 188', 'M118 170 Q140 112 200 108 Q258 112 282 170', 'M168 292 L168 350 M232 292 L232 350', 'M168 350 Q120 355 80 385 M232 350 Q280 355 320 385'] },
    ],
  },
  {
    id: 'draw-giftbox', name: '3D gift box', emoji: '🎁', level: 'hard', color: 'Make the side a little darker than the front. That’s shading!',
    tip: 'Lines that go “back” all point the same way. That makes things look 3D.',
    steps: [
      { say: 'Draw a square for the front of the box.', d: ['M110 180 L250 180 L250 320 L110 320 Z'] },
      { say: 'Draw the top: slanted lines going back, all the same angle.', d: ['M110 180 L170 130 L310 130 L250 180'] },
      { say: 'Draw the side, going back at the same angle.', d: ['M250 320 L310 270 L310 130'] },
      { say: 'Add the ribbon on the front, the top and the side.', d: ['M172 180 L172 320 M188 180 L188 320', 'M180 180 L240 130', 'M140 155 L280 155', 'M280 155 L280 295'] },
      { say: 'Draw a bow on top.', d: ['M210 155 Q172 112 166 140 Q172 162 210 155 Z', 'M210 155 Q248 112 254 140 Q248 162 210 155 Z'] },
    ],
  },
  {
    id: 'draw-horse', name: 'Horse', emoji: '🐴', level: 'hard', color: 'Brown, black, white or spotted. Darker mane!',
    tip: 'Start big shapes lightly, then connect them. That’s how artists draw animals.',
    steps: [
      ...HORSE_BASE,
      { say: 'Draw the mane flowing down the neck.', d: ['M246 118 Q278 140 272 166 Q302 176 292 202 Q322 216 306 242 Q332 262 316 288'] },
    ],
  },
  {
    id: 'draw-unicorn', name: 'Unicorn', emoji: '🦄', level: 'hard', color: 'White unicorn, golden horn, rainbow mane!',
    steps: [
      ...HORSE_BASE,
      { say: 'Draw a long horn on the forehead with stripes.', d: ['M196 122 L178 36 L222 116', 'M190 98 L212 92 M186 78 L204 72'] },
      { say: 'Draw a curly, flowing mane.', d: ['M246 118 Q290 120 278 160 Q318 164 300 200 Q340 210 314 244 Q350 262 320 292', 'M262 140 Q290 150 282 170'] },
      { say: 'Add little stars and sparkles around her.', d: ['M90 90 L90 120 M75 105 L105 105', 'M340 70 L340 94 M328 82 L352 82', circ(80, 200, 5)] },
    ],
  },
  {
    id: 'draw-sitting-cat', name: 'Sitting cat', emoji: '🐈', level: 'hard', color: 'Any cat color. Try stripes!',
    tip: 'Animals are made of simple shapes: a circle for the head, an oval for the body.',
    steps: [
      { say: 'Lightly draw a circle for the head and a tall oval for the body.', d: [circ(200, 120, 45), ell(200, 255, 75, 90)], light: true },
      { say: 'Draw over the head circle with fluffy cheeks.', d: ['M200 75 Q160 75 156 112 Q152 140 168 152 Q200 170 232 152 Q248 140 244 112 Q240 75 200 75'] },
      { say: 'Draw the ears on top of the head.', d: ['M168 92 L160 50 L192 78', 'M232 92 L240 50 L208 78'] },
      { say: 'Draw the body’s outline over your oval.', d: ['M166 155 Q118 232 140 340 L260 340 Q282 232 234 155'] },
      { say: 'Draw the two front legs and paws.', d: ['M180 252 L180 338 M220 252 L220 338', 'M164 340 Q180 328 196 340 M204 340 Q220 328 236 340'] },
      { say: 'Draw a long tail curling around.', d: ['M258 322 Q330 322 322 252 Q318 230 300 236'] },
      { say: 'Finish the face: eyes, nose, whiskers. Then erase your guide lines!', d: [ell(183, 115, 7, 10), ell(217, 115, 7, 10), 'M193 135 L207 135 L200 143 Z', 'M180 140 L140 134 M180 147 L140 153 M220 140 L260 134 M220 147 L260 153'] },
    ],
  },
  {
    id: 'draw-girl', name: 'Girl standing', emoji: '👧', level: 'hard', color: 'Pick her skin, hair and dress colors. Maybe a sunny sky?',
    tip: 'A kid’s body is about 5 heads tall. Use the head to measure!',
    steps: [
      { say: 'Lightly draw a head circle, a line for the body, and two lines for the legs.', d: [circ(200, 70, 35), 'M200 105 L200 230', 'M200 230 L176 350 M200 230 L224 350'], light: true },
      { say: 'Draw over the head circle, and add a short neck.', d: [circ(200, 70, 35), 'M194 105 L194 112 M206 105 L206 112'] },
      { say: 'Draw her dress: a triangle shape from the neck down.', d: ['M178 110 L222 110 L262 240 L138 240 Z'] },
      { say: 'Draw the arms and hands.', d: ['M180 118 Q150 170 140 205', 'M220 118 Q250 170 260 205', circ(138, 213, 8), circ(262, 213, 8)] },
      { say: 'Draw the legs and shoes.', d: ['M182 240 L180 342 M218 240 L220 342', ell(174, 350, 15, 7), ell(226, 350, 15, 7)] },
      { say: 'Draw her hair with a ponytail.', d: ['M164 74 Q158 26 200 30 Q242 26 236 74', 'M236 56 Q272 62 262 112'] },
      { say: 'Draw her face, then erase your guide lines!', d: [circ(188, 70, 3), circ(212, 70, 3), 'M188 84 Q200 93 212 84'] },
    ],
  },
  {
    id: 'draw-castle', name: 'Castle', emoji: '🏰', level: 'hard', color: 'Gray stone, colorful flags and roofs, a blue sky.',
    tip: 'Big things are made of simple boxes and triangles. Then add the details.',
    steps: [
      { say: 'Draw a wide rectangle for the main wall.', d: ['M100 200 L300 200 L300 340 L100 340 Z'] },
      { say: 'Draw a tall tower on each side.', d: ['M60 140 L100 140 L100 340 L60 340 Z', 'M300 140 L340 140 L340 340 L300 340 Z'] },
      { say: 'Draw the bumpy top on the wall, and pointy roofs on the towers.', d: ['M100 200 L100 184 L125 184 L125 200 M150 200 L150 184 L175 184 L175 200 M225 200 L225 184 L250 184 L250 200 M275 200 L275 184 L300 184', 'M54 140 L80 84 L106 140', 'M294 140 L320 84 L346 140'] },
      { say: 'Draw a big arched gate with bars.', d: ['M168 340 L168 282 Q200 246 232 282 L232 340', 'M184 340 L184 270 M200 340 L200 264 M216 340 L216 270'] },
      { say: 'Add tower windows and flags.', d: ['M74 182 L74 166 Q80 156 86 166 L86 182 Z', 'M314 182 L314 166 Q320 156 326 166 L326 182 Z', 'M80 84 L80 52 L106 62 L80 72', 'M320 84 L320 52 L346 62 L320 72'] },
    ],
  },
];

export const ART_LEVELS: { id: ArtLevel; name: string; ages: string; medal: 'bronze' | 'silver' | 'gold'; stars: number }[] = [
  { id: 'easy', name: 'Easy', ages: 'ages 5+', medal: 'bronze', stars: 10 },
  { id: 'medium', name: 'Medium', ages: 'ages 7+', medal: 'silver', stars: 15 },
  { id: 'hard', name: 'Hard', ages: 'ages 9+', medal: 'gold', stars: 25 },
];
export const artLesson = (id: string) => ART_LESSONS.find((l) => l.id === id);
export const FREE_DRAW = 'draw-free';
