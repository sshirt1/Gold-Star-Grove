import { shuffle } from './num';

/**
 * Keywords: Hebrew vocabulary lists from school, with their English meanings.
 * Each list is its own card in Practice → 🔑 Keywords.
 *
 * To add a list, add an entry here. `id` must stay the same once a kid has
 * used it (quiz history is saved under `kw-<id>`).
 */
export interface KwWord {
  /** The Hebrew word, as written on the list (nikud optional). */
  he: string;
  /** Its English meaning. */
  en: string;
}

export interface KwList {
  id: string;
  name: string;
  emoji: string;
  words: KwWord[];
}

export const KW_LISTS: KwList[] = [
  // Word lists go here, for example:
  // { id: 'list-1', name: 'List 1', emoji: '📗', words: [
  //   { he: 'שָׁלוֹם', en: 'hello' },
  // ] },
];

/** Stars for a perfect quiz (matches finish_keywords in supabase/v9.sql). */
export const KW_PERFECT_STARS = 5;

export const kwTopic = (l: KwList) => `kw-${l.id}`;
export const kwListByTopic = (topic: string) => KW_LISTS.find((l) => kwTopic(l) === topic);

/** he-en: see the Hebrew, pick the English. en-he: see the English, pick the Hebrew. */
export type KwDir = 'he-en' | 'en-he';

export interface KwQuestion {
  dir: KwDir;
  target: KwWord;
  choices: KwWord[];
  answer: number;
}

/** Every word once, in a new order, each with up to 4 choices from the same list (other lists fill in if it's short). */
export function makeKeywordQuiz(list: KwList): KwQuestion[] {
  const others = KW_LISTS.filter((l) => l !== list).flatMap((l) => l.words);
  return shuffle(list.words).map((target, i) => {
    const dir: KwDir = i % 2 === 0 ? 'he-en' : 'en-he';
    const key = (w: KwWord) => (dir === 'he-en' ? w.en : w.he).trim();
    const seen = new Set([key(target)]);
    const wrong: KwWord[] = [];
    for (const w of [...shuffle(list.words), ...shuffle(others)]) {
      if (wrong.length >= 3) break;
      if (seen.has(key(w))) continue;
      seen.add(key(w));
      wrong.push(w);
    }
    const choices = shuffle([target, ...wrong]);
    return { dir, target, choices, answer: choices.indexOf(target) };
  });
}
