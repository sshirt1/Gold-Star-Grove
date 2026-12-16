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
  /** Sound-alikes spelled with different letters (like עִם / אִם) share a tag, so they're shown as choices together. */
  like?: string;
}

export interface KwList {
  id: string;
  name: string;
  emoji: string;
  words: KwWord[];
}

export const KW_LISTS: KwList[] = [
  // Chumash Keywords, Parshat Yitro, Perek 18: Lists #1–#3
  { id: 'yitro-1-3', name: 'Yitro · Lists 1–3', emoji: '🏕️', words: [
    { he: 'שמע', en: 'hear / listen' },
    { he: 'לקח', en: 'take / took' },
    { he: 'חתן', en: 'father-in-law' },
    { he: 'שלח', en: 'sent' },
    { he: 'בן', en: 'son' },
    { he: 'שֵׁם', en: 'name' },
    { he: 'שָׁם', en: 'there' },
    { he: 'הציל', en: 'save' },
    { he: 'הוציא', en: 'take out' },
    { he: 'בוא', en: 'come' },
    { he: 'מדבר', en: 'desert' },
    { he: 'חנה', en: 'camp' },
    { he: 'עִם', en: 'with', like: 'im' },
    { he: 'אִם', en: 'if', like: 'im' },
    { he: 'יצא', en: 'go out' },
    { he: 'השתחוה', en: 'bowed' },
    { he: 'נשק', en: 'kiss' },
    { he: 'שאל', en: 'ask' },
    { he: 'רֵעָה', en: 'friend' },
    { he: 'רָעָה', en: 'bad / evil' },
    { he: 'אהל', en: 'tent' },
    { he: 'ספר', en: 'tell' },
    { he: 'עשה', en: 'make / do' },
    { he: 'מצא', en: 'find' },
    { he: 'דרך', en: 'way' },
    { he: 'עתה', en: 'now' },
    { he: 'אתה', en: 'you (m)' },
    { he: 'ידע', en: 'know' },
    { he: 'זבח', en: 'slaughter' },
    { he: 'זקן', en: 'old' },
    { he: 'אכל', en: 'eat' },
  ] },
  // Chumash Keywords, Parshat Yitro, Perek 18: Lists #4–#5
  { id: 'yitro-4-5', name: 'Yitro · Lists 4 & 5', emoji: '⚖️', words: [
    { he: 'מחר', en: 'tomorrow' },
    { he: 'שפט', en: 'judge' },
    { he: 'עמד', en: 'stand' },
    { he: 'מדוע', en: 'why' },
    { he: 'ישב', en: 'sit / live' },
    { he: 'לבד', en: 'alone' },
    { he: 'דרש', en: 'seek out / search' },
    { he: 'קול', en: 'voice / sound' },
    { he: 'כל', en: 'all' },
    { he: 'שַׂר', en: 'officer' },
    { he: 'אלף', en: 'thousand' },
    { he: 'מאה', en: 'hundred' },
    { he: 'חמשים', en: 'fifty' },
    { he: 'צוה', en: 'command' },
    { he: 'בחר', en: 'chose / choose' },
  ] },
  // Chumash Keywords, Parshat Yitro, Perek 19: Lists #6 and #7
  { id: 'yitro-6-7', name: 'Yitro · Lists 6 & 7', emoji: '⛰️', words: [
    { he: 'נסע', en: 'travel' },
    { he: 'נשא', en: 'carry / lift' },
    { he: 'נֶגֶד', en: 'opposite / facing' },
    { he: 'עלה', en: 'went up' },
    { he: 'הגד', en: 'tell' },
    { he: 'שמר', en: 'watch / guard' },
    { he: 'עַם', en: 'nation' },
    { he: 'שים', en: 'put' },
    { he: 'ענה', en: 'answer' },
    { he: 'יחד', en: 'together' },
    { he: 'שוב', en: 'return' },
    { he: 'אמן', en: 'believe' },
    { he: 'קדש', en: 'holy' },
    { he: 'נכון', en: 'ready' },
    { he: 'ירד', en: 'go down' },
    { he: 'גבל', en: 'border' },
    { he: 'נגע', en: 'touch' },
    { he: 'מות', en: 'die' },
    { he: 'חרד', en: 'tremble' },
    { he: 'נצב', en: 'stand' },
    { he: 'עשן', en: 'smoke' },
  ] },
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

/** The letters without vowel marks, so שֵׁם and שָׁם count as look-alikes. */
const bare = (he: string) => he.replace(/[\u0591-\u05C7]/g, '').trim();

/**
 * Every word once, in a new order, each with up to 4 choices from the same list
 * (other lists fill in if it's short). Look-alike words (same letters, different
 * vowels, like שֵׁם / שָׁם, or a shared `like` tag) always appear as choices together.
 */
export function makeKeywordQuiz(list: KwList): KwQuestion[] {
  const others = KW_LISTS.filter((l) => l !== list).flatMap((l) => l.words);
  return shuffle(list.words).map((target, i) => {
    const dir: KwDir = i % 2 === 0 ? 'he-en' : 'en-he';
    // Never offer a second word that means the same or is spelled the same: both would be right.
    const seenEn = new Set([target.en.trim()]);
    const seenHe = new Set([target.he.trim()]);
    const twins = list.words.filter((w) => w !== target && (bare(w.he) === bare(target.he) || (!!target.like && w.like === target.like)));
    const wrong: KwWord[] = [];
    for (const w of [...twins, ...shuffle(list.words), ...shuffle(others)]) {
      if (wrong.length >= 3) break;
      if (seenEn.has(w.en.trim()) || seenHe.has(w.he.trim())) continue;
      seenEn.add(w.en.trim()); seenHe.add(w.he.trim());
      wrong.push(w);
    }
    const choices = shuffle([target, ...wrong]);
    return { dir, target, choices, answer: choices.indexOf(target) };
  });
}
