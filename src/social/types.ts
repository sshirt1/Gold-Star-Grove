import type { Scene } from './Scene';

export type Level = 'easy' | 'medium' | 'hard';

export interface Choice { t: string; ok?: boolean; why: string }

/**
 * One activity.
 *  - choice: pick the best answer (scored on the first try; every option explains itself)
 *  - open:   type an answer, then compare with example answers (not scored, saved for a grown-up)
 *  - two:    type two different ideas (e.g. two ways to solve it), then compare
 */
export interface SocItem {
  id: string;
  scene: Scene;
  story?: string;
  q: string;
  kind: 'choice' | 'open' | 'two';
  options?: Choice[];
  examples?: string[];
  /** Box labels for 'two'. */
  labels?: [string, string];
  /** A strategy shown after the answer. */
  tip?: string;
}

export interface LearnCard {
  level: Level;
  title: string;
  lines: string[];
  scene: Scene;
  /** A quick try-it question. */
  check?: { q: string; options: Choice[] };
}

export interface Unit {
  id: string;
  step: number;
  name: string;
  emoji: string;
  blurb: string;
  learn: LearnCard[];
  items: Record<Level, SocItem[]>;
  /** Extra generated items (used by Reading faces). */
  gen?: (level: Level) => SocItem;
}

// ---- small helpers to keep the content files readable ----
export const ok = (t: string, why: string): Choice => ({ t, ok: true, why });
export const no = (t: string, why: string): Choice => ({ t, why });

export function choice(id: string, scene: Scene, story: string | undefined, q: string, options: Choice[], tip?: string): SocItem {
  return { id, scene, story, q, kind: 'choice', options, tip };
}
export function open(id: string, scene: Scene, story: string | undefined, q: string, examples: string[], tip?: string): SocItem {
  return { id, scene, story, q, kind: 'open', examples, tip };
}
export function two(id: string, scene: Scene, story: string | undefined, q: string, examples: string[], tip?: string, labels: [string, string] = ['Idea 1', 'Idea 2']): SocItem {
  return { id, scene, story, q, kind: 'two', examples, tip, labels };
}
