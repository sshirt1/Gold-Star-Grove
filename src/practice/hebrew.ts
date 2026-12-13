// Hebrew vocabulary for young beginners (Modern Israeli pronunciation).
// he = Hebrew with nikud, tr = sound-it-out spelling (CAPS = stressed syllable), en = English.

import { pick, shuffle } from './num';

export interface HeWord {
  id: string;
  he: string;
  tr: string;
  en: string;
  /** Emoji picture (or the letter itself for the aleph-bet). */
  pic: string;
  /** Colors: swatch color. */
  color?: string;
  /** Numbers: the number shown. */
  num?: number;
}

export interface HeCategory {
  id: string;
  name: string;
  he: string;
  emoji: string;
  /** How many words (from the start of the list) Easy and Medium use. Hard uses all. */
  easy: number;
  medium: number;
  kind?: 'colors' | 'numbers' | 'letters';
  /** Show the English word under pictures (pictures alone could mean several things). */
  caption?: boolean;
  words: HeWord[];
}

const w = (id: string, he: string, tr: string, en: string, pic: string, extra: Partial<HeWord> = {}): HeWord => ({ id, he, tr, en, pic, ...extra });

export const HE_CATEGORIES: HeCategory[] = [
  {
    id: 'he-colors', name: 'Colors', he: 'צְבָעִים', emoji: '🎨', easy: 10, medium: 13, kind: 'colors',
    words: [
      w('red', 'אָדֹם', 'a-DOM', 'red', '🔴', { color: '#e63946' }),
      w('blue', 'כָּחֹל', 'ka-CHOL', 'blue', '🔵', { color: '#2f6fe0' }),
      w('yellow', 'צָהֹב', 'tsa-HOV', 'yellow', '🟡', { color: '#ffd23f' }),
      w('green', 'יָרֹק', 'ya-ROK', 'green', '🟢', { color: '#3fae5a' }),
      w('white', 'לָבָן', 'la-VAN', 'white', '⚪', { color: '#ffffff' }),
      w('black', 'שָׁחֹר', 'sha-CHOR', 'black', '⚫', { color: '#222233' }),
      w('orange', 'כָּתֹם', 'ka-TOM', 'orange', '🟠', { color: '#ff9f43' }),
      w('pink', 'וָרֹד', 'va-ROD', 'pink', '🩷', { color: '#ff8cc6' }),
      w('purple', 'סָגֹל', 'sa-GOL', 'purple', '🟣', { color: '#8e5bd8' }),
      w('brown', 'חוּם', 'CHUM', 'brown', '🟤', { color: '#8d6748' }),
      w('gray', 'אָפֹר', 'a-FOR', 'gray', '🩶', { color: '#9aa0aa' }),
      w('lightblue', 'תְּכֵלֶת', 'tche-LET', 'light blue', '🩵', { color: '#8fd3ff' }),
      w('gold', 'זָהָב', 'za-HAV', 'gold', '🥇', { color: '#d4a017' }),
      w('silver', 'כֶּסֶף', 'KE-sef', 'silver', '🥈', { color: '#c0c6cf' }),
      w('beige', 'בֶּז׳', 'BEZH', 'beige', '🟫', { color: '#e3cfa8' }),
    ],
  },
  {
    id: 'he-numbers', name: 'Numbers', he: 'מִסְפָּרִים', emoji: '🔢', easy: 10, medium: 14, kind: 'numbers',
    words: [
      w('n1', 'אַחַת', 'a-CHAT', 'one', '1', { num: 1 }),
      w('n2', 'שְׁתַּיִם', 'SHTA-yim', 'two', '2', { num: 2 }),
      w('n3', 'שָׁלוֹשׁ', 'sha-LOSH', 'three', '3', { num: 3 }),
      w('n4', 'אַרְבַּע', 'ar-BA', 'four', '4', { num: 4 }),
      w('n5', 'חָמֵשׁ', 'cha-MESH', 'five', '5', { num: 5 }),
      w('n6', 'שֵׁשׁ', 'SHESH', 'six', '6', { num: 6 }),
      w('n7', 'שֶׁבַע', 'SHE-va', 'seven', '7', { num: 7 }),
      w('n8', 'שְׁמוֹנֶה', 'shmo-NE', 'eight', '8', { num: 8 }),
      w('n9', 'תֵּשַׁע', 'TE-sha', 'nine', '9', { num: 9 }),
      w('n10', 'עֶשֶׂר', 'E-ser', 'ten', '10', { num: 10 }),
      w('n0', 'אֶפֶס', 'E-fes', 'zero', '0', { num: 0 }),
      w('n11', 'אַחַת עֶשְׂרֵה', 'a-CHAT es-RE', 'eleven', '11', { num: 11 }),
      w('n12', 'שְׁתֵּים עֶשְׂרֵה', 'SHTEIM es-RE', 'twelve', '12', { num: 12 }),
      w('n20', 'עֶשְׂרִים', 'es-RIM', 'twenty', '20', { num: 20 }),
      w('n13', 'שְׁלוֹשׁ עֶשְׂרֵה', 'SHLOSH es-RE', 'thirteen', '13', { num: 13 }),
      w('n15', 'חֲמֵשׁ עֶשְׂרֵה', 'cha-MESH es-RE', 'fifteen', '15', { num: 15 }),
      w('n30', 'שְׁלוֹשִׁים', 'shlo-SHIM', 'thirty', '30', { num: 30 }),
      w('n100', 'מֵאָה', 'me-A', 'one hundred', '100', { num: 100 }),
    ],
  },
  {
    id: 'he-animals', name: 'Animals', he: 'חַיּוֹת', emoji: '🐶', easy: 10, medium: 15,
    words: [
      w('dog', 'כֶּלֶב', 'KE-lev', 'dog', '🐶'),
      w('cat', 'חָתוּל', 'cha-TUL', 'cat', '🐱'),
      w('fish', 'דָּג', 'DAG', 'fish', '🐟'),
      w('bird', 'צִפּוֹר', 'tsi-POR', 'bird', '🐦'),
      w('horse', 'סוּס', 'SUS', 'horse', '🐴'),
      w('cow', 'פָּרָה', 'pa-RA', 'cow', '🐮'),
      w('lion', 'אַרְיֵה', 'ar-YE', 'lion', '🦁'),
      w('elephant', 'פִּיל', 'PIL', 'elephant', '🐘'),
      w('monkey', 'קוֹף', 'KOF', 'monkey', '🐵'),
      w('rabbit', 'אַרְנָב', 'ar-NAV', 'rabbit', '🐰'),
      w('frog', 'צְפַרְדֵּעַ', 'tsfar-DE-a', 'frog', '🐸'),
      w('bear', 'דֹּב', 'DOV', 'bear', '🐻'),
      w('duck', 'בַּרְוָז', 'bar-VAZ', 'duck', '🦆'),
      w('snake', 'נָחָשׁ', 'na-CHASH', 'snake', '🐍'),
      w('mouse', 'עַכְבָּר', 'ach-BAR', 'mouse', '🐭'),
      w('butterfly', 'פַּרְפַּר', 'par-PAR', 'butterfly', '🦋'),
      w('chicken', 'תַּרְנְגֹלֶת', 'tar-ne-GO-let', 'chicken', '🐔'),
      w('sheep', 'כֶּבֶשׂ', 'KE-ves', 'sheep', '🐑'),
    ],
  },
  {
    id: 'he-home', name: 'Home & things', he: 'בַּבַּיִת', emoji: '🏠', easy: 10, medium: 15,
    words: [
      w('house', 'בַּיִת', 'BA-yit', 'house', '🏠'),
      w('bed', 'מִטָּה', 'mi-TA', 'bed', '🛏️'),
      w('chair', 'כִּסֵּא', 'ki-SE', 'chair', '🪑'),
      w('door', 'דֶּלֶת', 'DE-let', 'door', '🚪'),
      w('book', 'סֵפֶר', 'SE-fer', 'book', '📕'),
      w('ball', 'כַּדּוּר', 'ka-DUR', 'ball', '⚽'),
      w('window', 'חַלּוֹן', 'cha-LON', 'window', '🪟'),
      w('key', 'מַפְתֵּחַ', 'maf-TE-ach', 'key', '🔑'),
      w('clock', 'שָׁעוֹן', 'sha-ON', 'clock', '⏰'),
      w('lamp', 'מְנוֹרָה', 'me-no-RA', 'lamp', '💡'),
      w('teddy', 'דֻּבִּי', 'DU-bi', 'teddy bear', '🧸'),
      w('spoon', 'כַּף', 'KAF', 'spoon', '🥄'),
      w('plate', 'צַלַּחַת', 'tsa-LA-chat', 'plate', '🍽️'),
      w('phone', 'טֶלֶפוֹן', 'te-le-FON', 'phone', '📱'),
      w('bath', 'אַמְבַּטְיָה', 'am-BAT-ya', 'bathtub', '🛁'),
      w('car', 'מְכוֹנִית', 'me-cho-NIT', 'car', '🚗'),
      w('umbrella', 'מִטְרִיָּה', 'mit-ri-YA', 'umbrella', '☂️'),
    ],
  },
  {
    id: 'he-food', name: 'Food & drinks', he: 'אֹכֶל', emoji: '🍎', easy: 10, medium: 15,
    words: [
      w('apple', 'תַּפּוּחַ', 'ta-PU-ach', 'apple', '🍎'),
      w('banana', 'בָּנָנָה', 'ba-NA-na', 'banana', '🍌'),
      w('bread', 'לֶחֶם', 'LE-chem', 'bread', '🍞'),
      w('milk', 'חָלָב', 'cha-LAV', 'milk', '🥛'),
      w('water', 'מַיִם', 'MA-yim', 'water', '💧'),
      w('egg', 'בֵּיצָה', 'bei-TSA', 'egg', '🥚'),
      w('cheese', 'גְּבִינָה', 'gvi-NA', 'cheese', '🧀'),
      w('cake', 'עוּגָה', 'u-GA', 'cake', '🍰'),
      w('grapes', 'עֲנָבִים', 'a-na-VIM', 'grapes', '🍇'),
      w('orange', 'תַּפּוּז', 'ta-PUZ', 'orange', '🍊'),
      w('strawberry', 'תּוּת', 'TUT', 'strawberry', '🍓'),
      w('icecream', 'גְּלִידָה', 'gli-DA', 'ice cream', '🍦'),
      w('carrot', 'גֶּזֶר', 'GE-zer', 'carrot', '🥕'),
      w('tomato', 'עַגְבָנִיָּה', 'ag-va-ni-YA', 'tomato', '🍅'),
      w('cucumber', 'מְלָפְפוֹן', 'me-la-fe-FON', 'cucumber', '🥒'),
      w('candy', 'סֻכָּרִיָּה', 'su-ka-ri-YA', 'candy', '🍬'),
      w('pizza', 'פִּיצָה', 'PI-tsa', 'pizza', '🍕'),
      w('juice', 'מִיץ', 'MITS', 'juice', '🧃'),
    ],
  },
  {
    id: 'he-body', name: 'Body & clothes', he: 'גּוּף וּבְגָדִים', emoji: '👕', easy: 10, medium: 15,
    words: [
      w('eye', 'עַיִן', 'A-yin', 'eye', '👁️'),
      w('ear', 'אֹזֶן', 'O-zen', 'ear', '👂'),
      w('nose', 'אַף', 'AF', 'nose', '👃'),
      w('mouth', 'פֶּה', 'PE', 'mouth', '👄'),
      w('hand', 'יָד', 'YAD', 'hand', '✋'),
      w('foot', 'רֶגֶל', 'RE-gel', 'foot', '🦶'),
      w('shirt', 'חֻלְצָה', 'chul-TSA', 'shirt', '👕'),
      w('pants', 'מִכְנָסַיִם', 'mich-na-SA-yim', 'pants', '👖'),
      w('shoes', 'נַעֲלַיִם', 'na-a-LA-yim', 'shoes', '👟'),
      w('hat', 'כּוֹבַע', 'KO-va', 'hat', '🧢'),
      w('dress', 'שִׂמְלָה', 'sim-LA', 'dress', '👗'),
      w('socks', 'גַּרְבַּיִם', 'gar-BA-yim', 'socks', '🧦'),
      w('tooth', 'שֵׁן', 'SHEN', 'tooth', '🦷'),
      w('tongue', 'לָשׁוֹן', 'la-SHON', 'tongue', '👅'),
      w('hair', 'שֵׂעָר', 'se-AR', 'hair', '💇'),
      w('heart', 'לֵב', 'LEV', 'heart', '❤️'),
      w('coat', 'מְעִיל', 'me-IL', 'coat', '🧥'),
      w('glasses', 'מִשְׁקָפַיִם', 'mish-ka-FA-yim', 'glasses', '👓'),
      w('gloves', 'כְּפָפוֹת', 'kfa-FOT', 'gloves', '🧤'),
      w('scarf', 'צָעִיף', 'tsa-IF', 'scarf', '🧣'),
    ],
  },
  {
    id: 'he-family', name: 'Family & greetings', he: 'מִשְׁפָּחָה', emoji: '👨‍👩‍👧', easy: 10, medium: 15, caption: true,
    words: [
      w('ima', 'אִמָּא', 'I-ma', 'mom', '👩'),
      w('abba', 'אַבָּא', 'A-ba', 'dad', '👨'),
      w('shalom', 'שָׁלוֹם', 'sha-LOM', 'hello', '👋'),
      w('toda', 'תּוֹדָה', 'to-DA', 'thank you', '🙏'),
      w('ken', 'כֵּן', 'KEN', 'yes', '👍'),
      w('lo', 'לֹא', 'LO', 'no', '👎'),
      w('saba', 'סַבָּא', 'SA-ba', 'grandpa', '👴'),
      w('savta', 'סַבְתָּא', 'SAV-ta', 'grandma', '👵'),
      w('ach', 'אָח', 'ACH', 'brother', '👦'),
      w('achot', 'אָחוֹת', 'a-CHOT', 'sister', '👧'),
      w('boker', 'בֹּקֶר טוֹב', 'BO-ker TOV', 'good morning', '🌅'),
      w('laila', 'לַיְלָה טוֹב', 'LAI-la TOV', 'good night', '🌙'),
      w('tinok', 'תִּינוֹק', 'ti-NOK', 'baby', '👶'),
      w('bevakasha', 'בְּבַקָּשָׁה', 'be-va-ka-SHA', 'please', '🤲'),
      w('mishpacha', 'מִשְׁפָּחָה', 'mish-pa-CHA', 'family', '👨‍👩‍👧‍👦'),
      w('shabbat', 'שַׁבָּת שָׁלוֹם', 'sha-BAT sha-LOM', 'Shabbat shalom', '🕯️'),
      w('slicha', 'סְלִיחָה', 'sli-CHA', 'sorry', '😔'),
      w('mazaltov', 'מַזָּל טוֹב', 'ma-ZAL TOV', 'congratulations', '🎉'),
    ],
  },
  {
    id: 'he-letters', name: 'Aleph-bet', he: 'אָלֶף־בֵּית', emoji: 'א', easy: 10, medium: 15, kind: 'letters',
    words: [
      w('alef', 'אָלֶף', 'A-lef', 'Alef', 'א'),
      w('bet', 'בֵּית', 'BEIT', 'Bet', 'ב'),
      w('gimel', 'גִּימֶל', 'GI-mel', 'Gimel', 'ג'),
      w('dalet', 'דָּלֶת', 'DA-let', 'Dalet', 'ד'),
      w('hei', 'הֵא', 'HEI', 'Hei', 'ה'),
      w('vav', 'וָו', 'VAV', 'Vav', 'ו'),
      w('zayin', 'זַיִן', 'ZA-yin', 'Zayin', 'ז'),
      w('chet', 'חֵית', 'CHET', 'Chet', 'ח'),
      w('tet', 'טֵית', 'TET', 'Tet', 'ט'),
      w('yud', 'יוֹד', 'YUD', 'Yud', 'י'),
      w('kaf', 'כַּף', 'KAF', 'Kaf', 'כ'),
      w('lamed', 'לָמֶד', 'LA-med', 'Lamed', 'ל'),
      w('mem', 'מֵם', 'MEM', 'Mem', 'מ'),
      w('nun', 'נוּן', 'NUN', 'Nun', 'נ'),
      w('samech', 'סָמֶךְ', 'SA-mech', 'Samech', 'ס'),
      w('ayin', 'עַיִן', 'A-yin', 'Ayin', 'ע'),
      w('pei', 'פֵּא', 'PEI', 'Pei', 'פ'),
      w('tsadi', 'צָדִי', 'TSA-di', 'Tsadi', 'צ'),
      w('kuf', 'קוֹף', 'KUF', 'Kuf', 'ק'),
      w('resh', 'רֵישׁ', 'REISH', 'Resh', 'ר'),
      w('shin', 'שִׁין', 'SHIN', 'Shin', 'ש'),
      w('tav', 'תָּו', 'TAV', 'Tav', 'ת'),
    ],
  },
];

export type Difficulty = 'easy' | 'medium' | 'hard';
export const DIFFS: { id: Difficulty; name: string; medal: 'bronze' | 'silver' | 'gold'; stars: number }[] = [
  { id: 'easy', name: 'Easy', medal: 'bronze', stars: 10 },
  { id: 'medium', name: 'Medium', medal: 'silver', stars: 15 },
  { id: 'hard', name: 'Hard', medal: 'gold', stars: 25 },
];
export const HE_QUIZ_LEN = 15;
/** Right answers needed to pass a quiz of n questions (80%). */
export const hePass = (n: number) => Math.ceil(n * 0.8);

export const heCategory = (id: string) => HE_CATEGORIES.find((c) => c.id === id);
/** Every word, with its category (word ids are unique within a category). */
export const allWords = () => HE_CATEGORIES.flatMap((c) => c.words.map((x) => ({ cat: c, w: x })));
/** Key used for recordings: "<category>/<word>" */
export const wordKey = (c: HeCategory, x: HeWord) => `${c.id}/${x.id}`;

export function poolFor(c: HeCategory, d: Difficulty) {
  return c.words.slice(0, d === 'easy' ? c.easy : d === 'medium' ? c.medium : c.words.length);
}

// ---------------------------------------------------------------------
// Letters: first letter of a word (nikud removed, final forms mapped)
// ---------------------------------------------------------------------
const FINALS: Record<string, string> = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
export const stripNikud = (s: string) => s.replace(/[֑-ׇ]/g, '');
export const firstLetter = (s: string) => { const c = stripNikud(s).trim()[0]; return FINALS[c] || c; };

// ---------------------------------------------------------------------
// Quiz questions
// ---------------------------------------------------------------------
export type QKind =
  | 'hear-pic'     // hear the word → tap the picture
  | 'pic-word'     // see the picture → tap the word (written, can be heard on easy/medium)
  | 'hear-word'    // hear the word → tap the written word
  | 'read-pic'     // read the word (no sound) → tap the picture
  | 'letter-start'; // which picture starts with this letter?

export interface HeQuestion {
  kind: QKind;
  /** The word being asked about (for letter-start: the letter). */
  target: HeWord;
  /** Category of the target (choices for letter-start come from other categories). */
  cat: HeCategory;
  choices: { w: HeWord; cat: HeCategory }[];
  /** Index of the right choice. */
  answer: number;
  /** Can tap a choice's speaker to hear it. */
  hearChoices: boolean;
  /** Show the sound-it-out spelling (if the parent allows it). */
  showTr: boolean;
}

const KINDS: Record<Difficulty, QKind[]> = {
  easy: ['hear-pic', 'pic-word', 'hear-pic'],
  medium: ['hear-pic', 'pic-word', 'hear-word'],
  hard: ['read-pic', 'pic-word', 'hear-word'],
};

export function makeHebrewQuiz(c: HeCategory, d: Difficulty, n = HE_QUIZ_LEN): HeQuestion[] {
  const pool = poolFor(c, d);
  const nChoices = d === 'easy' ? 3 : 4;
  const out: HeQuestion[] = [];
  // Every word at most once: Easy = 10 questions, Medium/Hard = up to 15 different words.
  const targets = shuffle(pool).slice(0, Math.min(n, pool.length));
  const kinds = KINDS[d];
  const letterWords = c.kind === 'letters'
    ? allWords().filter((x) => !x.cat.kind && !x.cat.caption && !x.w.he.includes(' '))
    : [];
  for (const target of targets) {
    let kind = kinds[out.length % kinds.length];
    // aleph-bet hard: half the questions are "which picture starts with…"
    if (c.kind === 'letters' && d === 'hard' && out.length % 2 === 1) {
      const starts = letterWords.filter((x) => firstLetter(x.w.he) === target.pic);
      const others = letterWords.filter((x) => firstLetter(x.w.he) !== target.pic);
      if (starts.length) {
        const right = pick(starts);
        const wrong: typeof others = [];
        for (const o of shuffle(others)) {
          if (wrong.length >= nChoices - 1) break;
          if (!wrong.some((x) => firstLetter(x.w.he) === firstLetter(o.w.he))) wrong.push(o);
        }
        const choices = shuffle([right, ...wrong]);
        out.push({ kind: 'letter-start', target, cat: c, choices, answer: choices.indexOf(right), hearChoices: false, showTr: false });
        continue;
      }
      kind = 'hear-pic';
    }
    const distract = shuffle(pool.filter((x) => x.id !== target.id)).slice(0, nChoices - 1);
    const choices = shuffle([target, ...distract]).map((x) => ({ w: x, cat: c }));
    out.push({
      kind, target, cat: c, choices, answer: choices.findIndex((x) => x.w.id === target.id),
      hearChoices: d !== 'hard', showTr: d !== 'hard',
    });
  }
  return out;
}

/** One line describing a question, for the grown-up review. */
export function describe(q: HeQuestion) {
  const t = `${q.target.he} (${q.target.en})`;
  switch (q.kind) {
    case 'hear-pic': return `🔊 Heard ${t} → pick the picture`;
    case 'pic-word': return `${q.target.pic} Picture of ${q.target.en} → pick the word`;
    case 'hear-word': return `🔊 Heard ${t} → pick the written word`;
    case 'read-pic': return `📖 Read ${q.target.he} → pick the picture`;
    case 'letter-start': return `Which picture starts with ${q.target.pic} (${q.target.en})?`;
  }
}
export const choiceLabel = (x: { w: HeWord }) => `${x.w.pic} ${x.w.he} (${x.w.en})`;
