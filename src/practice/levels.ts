import type { Level, Topic } from './types';
import { G5H_TOPICS } from './g5h';
import { K_TOPICS } from './k';
import { HE_CATEGORIES } from './hebrew';

export const LEVELS: Level[] = [
  { id: 'k', name: 'Kindergarten', short: 'K', emoji: '🧸', n: 5, little: true, topics: K_TOPICS,
    soon: ['Counting to 100', 'Teen numbers', 'Measuring'] },
  { id: 'g5h', name: '5th grade honors', short: '5th honors', emoji: '🚀', n: 10, topics: G5H_TOPICS,
    soon: ['Fractions', 'Ratios, rates & percents'] },
];

export const levelById = (id?: string | null) => LEVELS.find((l) => l.id === id) || null;
export const topicById = (level: Level, id: string): Topic | undefined => level.topics.find((t) => t.id === id);
/** Topic name across all levels (for history lists). */
export const topicName = (id: string) => LEVELS.flatMap((l) => l.topics).find((t) => t.id === id)?.name
  || (HE_CATEGORIES.find((c) => c.id === id) ? `Hebrew: ${HE_CATEGORIES.find((c) => c.id === id)!.name}` : id);

export const MEDAL_EMOJI: Record<string, string> = { bronze: '🥉', silver: '🥈', gold: '🥇' };
export const DAILY_CAP = 3;
