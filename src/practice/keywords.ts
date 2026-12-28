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
  /** A piece of a word, not a whole word. Its choices are all the same kind, and the quiz says which it is. */
  part?: 'prefix' | 'suffix';
  /** Words whose meanings overlap (like "I" and "me / my / I") share a tag, so they're never choices together (unless they also share `like`). */
  clash?: string;
  /** What 🔊 reads, when it isn't just `he`. */
  say?: string;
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
  // Chumash: prefixes (ראש מילה) and suffixes (סוף מילה). A vowel under the letter before sits on a blank space (\u00A0).
  { id: 'prefix-suffix', name: 'Prefixes and Suffixes', emoji: '🧩', words: [
    { he: 'א', en: 'I will', part: 'prefix' },
    { he: 'ת', en: 'you will', part: 'prefix' },
    { he: 'נ', en: 'we will', part: 'prefix' },
    { he: 'י', en: 'he will', part: 'prefix' },
    { he: 'מ', en: 'from', part: 'prefix' },
    { he: 'שֶׁ', en: 'that', part: 'prefix' },
    { he: 'כ', en: 'like / as', part: 'prefix', like: 'k' },
    { he: 'לְ', en: 'to / for a', part: 'prefix', like: 'l' },
    { he: 'לַ/לָ/לֶ', en: 'to / for the', part: 'prefix', like: 'l', say: 'לַ, לָ, לֶ' },
    { he: 'כַ/כָ/כֶ', en: 'like / as the', part: 'prefix', like: 'k', say: 'כַ, כָ, כֶ' },
    { he: 'בַ/בָ/בֶ', en: 'in / on / with the', part: 'prefix', say: 'בַ, בָ, בֶ' },
    { he: '\u00A0ַי', en: 'me / my / I', part: 'suffix', clash: 'me', say: 'אַי' },
    { he: '\u00A0ִי', en: 'me / my / I', part: 'suffix', clash: 'me', say: 'אִי' },
    { he: 'תִּי', en: 'I', part: 'suffix', clash: 'me' },
    { he: 'תָּ', en: 'you', part: 'suffix', clash: 'you' },
    { he: 'ךָ/ךְ', en: 'you / your', part: 'suffix', clash: 'you', say: 'ךָ, ךְ' },
    { he: 'כֶם', en: 'you / your (plural, male)', part: 'suffix', clash: 'you', like: 'you-all' },
    { he: 'כֶן', en: 'you / your (plural, female)', part: 'suffix', clash: 'you', like: 'you-all' },
    { he: 'וֹ/יו', en: 'his / him', part: 'suffix', say: 'וֹ, יו' },
    { he: '\u00A0ָהּ', en: 'her / it', part: 'suffix', say: 'אָהּ' },
    { he: 'הֶם', en: 'them (male)', part: 'suffix', like: 'them' },
    { he: 'הֶן', en: 'them (female)', part: 'suffix', like: 'them' },
    { he: 'נוּ', en: 'us / our / we', part: 'suffix' },
    { he: 'וּ', en: 'they', part: 'suffix' },
    { he: '\u00A0ֵי', en: 'of', part: 'suffix', say: 'אֵי' },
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
  const sameTag = (a?: string, b?: string) => !!a && a === b;
  return shuffle(list.words).map((target, i) => {
    const dir: KwDir = i % 2 === 0 ? 'he-en' : 'en-he';
    // Never offer a second word that means the same or is spelled the same: both would be right.
    const seenEn = new Set([target.en.trim()]);
    const seenHe = new Set([target.he.trim()]);
    const twins = list.words.filter((w) => w !== target && (bare(w.he) === bare(target.he) || sameTag(w.like, target.like)));
    const wrong: KwWord[] = [];
    for (const w of [...twins, ...shuffle(list.words), ...shuffle(others)]) {
      if (wrong.length >= 3) break;
      if (w.part !== target.part || (sameTag(w.clash, target.clash) && !sameTag(w.like, target.like))) continue;
      if (seenEn.has(w.en.trim()) || seenHe.has(w.he.trim())) continue;
      seenEn.add(w.en.trim()); seenHe.add(w.he.trim());
      wrong.push(w);
    }
    const choices = shuffle([target, ...wrong]);
    return { dir, target, choices, answer: choices.indexOf(target) };
  });
}
