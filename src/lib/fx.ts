import confetti from 'canvas-confetti';

// ---------------- Sounds (made with the Web Audio API, no files needed) ----------------
let ctx: AudioContext | null = null;
let enabled = true;
export const setSoundEnabled = (on: boolean) => { enabled = on; };

function audio() {
  if (!enabled) return null;
  try {
    ctx = ctx || new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', vol = 0.18) {
  const a = audio();
  if (!a) return;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.value = freq;
  const t = a.currentTime + start;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
}

export const sounds = {
  tap: () => tone(660, 0, 0.08, 'triangle', 0.08),
  check: () => { tone(523, 0, 0.15, 'triangle'); tone(659, 0.08, 0.15, 'triangle'); tone(784, 0.16, 0.3, 'triangle'); },
  fanfare: () => {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.25, 'triangle'));
    tone(1319, 0.5, 0.6, 'sine', 0.15);
  },
  coin: () => { tone(988, 0, 0.08, 'square', 0.06); tone(1319, 0.07, 0.25, 'square', 0.06); },
  chime: () => { tone(880, 0, 0.6, 'sine', 0.15); tone(1175, 0.2, 0.8, 'sine', 0.12); },
  oops: () => { tone(330, 0, 0.15, 'sawtooth', 0.05); tone(262, 0.12, 0.25, 'sawtooth', 0.05); },
};

// ---------------- Confetti ----------------
const COLORS = ['#ffd23f', '#ff6b6b', '#7c5cff', '#2ec4b6', '#ff8cc6', '#4fa3ff'];

export function burst(x = 0.5, y = 0.6) {
  confetti({ particleCount: 70, spread: 75, startVelocity: 38, origin: { x, y }, colors: COLORS, scalar: 0.95, disableForReducedMotion: true });
  confetti({ particleCount: 18, spread: 60, origin: { x, y }, shapes: ['star'], colors: ['#ffd23f', '#f5b700'], scalar: 1.4, disableForReducedMotion: true });
}

export function bigCelebration() {
  const end = Date.now() + 1400;
  (function frame() {
    confetti({ particleCount: 6, angle: 60, spread: 60, origin: { x: 0, y: 0.7 }, colors: COLORS, disableForReducedMotion: true });
    confetti({ particleCount: 6, angle: 120, spread: 60, origin: { x: 1, y: 0.7 }, colors: COLORS, disableForReducedMotion: true });
    if (Date.now() < end) requestAnimationFrame(frame);
  })();
  setTimeout(() => confetti({ particleCount: 60, spread: 360, startVelocity: 25, shapes: ['star'], colors: ['#ffd23f', '#f5b700', '#fff'], scalar: 1.5, origin: { y: 0.35 }, disableForReducedMotion: true }), 500);
}

export const PRAISE = [
  'Awesome job!', 'You crushed it!', 'Superstar!', 'Way to go!', 'Nailed it!', 'Boom! Done!',
  'You\'re on fire!', 'High five!', 'Brain power!', 'Look at you go!', 'Incredible!', 'Legendary!',
];
export const praise = () => PRAISE[Math.floor(Math.random() * PRAISE.length)];
