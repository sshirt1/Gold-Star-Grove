import type { Level, Topic } from './types';
import { G5H_TOPICS } from './g5h';
import { K_TOPICS } from './k';
import { G1_TOPICS } from './g1';
import { HE_CATEGORIES } from './hebrew';
import { SOC_UNITS } from '../social/units';
import { ART_LESSONS } from '../art/lessons';

export const LEVELS: Level[] = [
  { id: 'k', name: 'Kindergarten', short: 'K', emoji: '🧸', n: 10, little: true, topics: K_TOPICS,
    soon: ['Counting to 100', 'Teen numbers', 'Measuring'] },
  { id: 'g1', name: '1st grade', short: '1st', emoji: '🎒', n: 10, little: true, keypad: true, topics: G1_TOPICS,
    soon: ['Measuring length', 'Shapes & halves', 'Adding to 100'] },
  { id: 'g5h', name: '5th grade honors', short: '5th honors', emoji: '🚀', n: 10, topics: G5H_TOPICS,
    soon: ['Fractions', 'Ratios, rates & percents'] },
];

export const levelById = (id?: string | null) => LEVELS.find((l) => l.id === id) || null;
export const topicById = (level: Level, id: string): Topic | undefined => level.topics.find((t) => t.id === id);
/** Topic name across all levels (for history lists). */
export const topicName = (id: string) => LEVELS.flatMap((l) => l.topics).find((t) => t.id === id)?.name
  || (HE_CATEGORIES.find((c) => c.id === id) ? `Hebrew: ${HE_CATEGORIES.find((c) => c.id === id)!.name}` : null)
  || (SOC_UNITS.find((u) => u.id === id) ? `Social: ${SOC_UNITS.find((u) => u.id === id)!.name}` : null)
  || (id === 'draw-free' ? 'Free drawing' : ART_LESSONS.find((l) => l.id === id) ? `Drawing: ${ART_LESSONS.find((l) => l.id === id)!.name}` : id);

export const MEDAL_EMOJI: Record<string, string> = { bronze: '🥉', silver: '🥈', gold: '🥇' };
export const DAILY_CAP = 3;

/** Daily star limit per subject (matches practice_rate in supabase/v5.sql). */
export const FULL_QUIZZES = 4;
export const HALF_QUIZZES = 2;

/** How a subject's star quizzes stand today. n = star quizzes already done today in this subject. */
export function subjectToday(n: number): { rate: 100 | 50 | 0; text: string } {
  if (n < FULL_QUIZZES) {
    const left = FULL_QUIZZES - n;
    return { rate: 100, text: `⭐ ${left} full-star quiz${left === 1 ? '' : 'zes'} left today, then ${HALF_QUIZZES} at half stars` };
  }
  if (n < FULL_QUIZZES + HALF_QUIZZES) {
    const left = FULL_QUIZZES + HALF_QUIZZES - n;
    return { rate: 50, text: `⭐ Half stars now: ${left} more star quiz${left === 1 ? '' : 'zes'} today` };
  }
  return { rate: 0, text: '🌙 Quiz stars are done for today. Practice is still great, and medals still count! Stars come back tomorrow.' };
}
