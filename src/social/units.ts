import type { Level, SocItem, Unit } from './types';
import { FACES } from './units/faces';
import { DETECTIVE } from './units/detective';
import { SHOES } from './units/shoes';
import { SOLVE } from './units/solve';
import { FRIENDS } from './units/friends';
import { NOTHANKS } from './units/nothanks';
import { TALK } from './units/talk';
import { GROUPS } from './units/groups';
import { MORE } from './units/more';

export type { Level, SocItem, Unit } from './types';

/** In teaching order: reading feelings → perspective → problem solving → friendship and group skills. */
export const SOC_UNITS: Unit[] = [FACES, DETECTIVE, SHOES, SOLVE, FRIENDS, NOTHANKS, TALK, GROUPS];
for (const u of SOC_UNITS) {
  const m = MORE[u.id];
  if (m) for (const lv of Object.keys(m) as Level[]) u.items[lv] = [...u.items[lv], ...m[lv]!];
}

export const SOC_QUIZ_LEN = 10;
export const SOC_LEVELS: { id: Level; name: string; medal: 'bronze' | 'silver' | 'gold'; stars: number; blurb: string }[] = [
  { id: 'easy', name: 'Easy', medal: 'bronze', stars: 10, blurb: 'Pick the best answer' },
  { id: 'medium', name: 'Medium', medal: 'silver', stars: 15, blurb: 'Trickier, plus your own ideas' },
  { id: 'hard', name: 'Hard', medal: 'gold', stars: 25, blurb: 'Two sides, mixed feelings, hidden rules' },
];

export const socUnit = (id: string) => SOC_UNITS.find((u) => u.id === id);

const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

/** Pick-the-answer activities per quiz: Easy is all of them; Medium and Hard mix in 3 typed ones. */
export const SOC_CHOICES = 7;

/** Builds a quiz: 10 activities from the level's pool (generated ones fill in), choices shuffled. */
export function makeSocQuiz(u: Unit, level: Level): SocItem[] {
  const pool = shuffle(u.items[level]);
  const ch = pool.filter((x) => x.kind === 'choice'), typed = pool.filter((x) => x.kind !== 'choice');
  let nTyped = level === 'easy' ? 0 : Math.min(SOC_QUIZ_LEN - SOC_CHOICES, typed.length);
  if (ch.length < SOC_QUIZ_LEN - nTyped) nTyped = Math.min(typed.length, SOC_QUIZ_LEN - ch.length);
  const picked = [...ch.slice(0, SOC_QUIZ_LEN - nTyped), ...typed.slice(0, nTyped)];
  // keep the typed ones spread out: never two in a row when avoidable
  const c = picked.filter((x) => x.kind === 'choice'), t = picked.filter((x) => x.kind !== 'choice');
  const out: SocItem[] = [];
  while (c.length || t.length) { if (c.length) out.push(c.shift()!); if (c.length) out.push(c.shift()!); if (t.length) out.push(t.shift()!); }
  const seen = new Set(out.map((x) => x.id));
  for (let i = 0; out.length < SOC_QUIZ_LEN && u.gen && i < 200; i++) {
    const x = u.gen(level);
    if (seen.has(x.id) && i < 150) continue;
    seen.add(x.id); out.push(x);
  }
  return out.map((x) => (x.options ? { ...x, options: shuffle(x.options) } : x));
}

/** Score counts only the pick-the-answer activities; pass = 80% of those. */
export const socPassNeeded = (items: SocItem[]) => Math.ceil(items.filter((x) => x.kind === 'choice').length * 0.8);
