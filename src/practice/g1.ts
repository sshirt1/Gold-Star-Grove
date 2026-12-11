import type { Problem, Topic } from './types';
import { pick, rand, shuffle } from './num';

// 1st grade (Common Core 1.OA, 1.NBT, 1.MD): add & subtract within 20, place value,
// comparing numbers, counting to 120, telling time to the hour and half hour.

const THINGS: [string, string][] = [
  ['🍎', 'apples'], ['🐶', 'puppies'], ['🐟', 'fish'], ['⭐', 'stars'], ['🚗', 'cars'], ['🦆', 'ducks'],
  ['🍓', 'strawberries'], ['🐸', 'frogs'], ['⚽', 'balls'], ['🧁', 'cupcakes'], ['🐞', 'ladybugs'], ['🎈', 'balloons'],
  ['🖍️', 'crayons'], ['🍪', 'cookies'], ['🐚', 'shells'], ['🌸', 'flowers'],
];
const NAMES = ['Maya', 'Leo', 'Ava', 'Sam', 'Noa', 'Eli', 'Zoe', 'Ben', 'Lily', 'Max'];
const countUp = (from: number, n: number) => Array.from({ length: n }, (_, i) => from + i + 1).join(', ');
const countDown = (from: number, n: number) => Array.from({ length: n }, (_, i) => from - i - 1).join(', ');
const tensOnes = (n: number) => [Math.floor(n / 10), n % 10] as const;
const tens = (t: number) => `${t} ten${t === 1 ? '' : 's'}`;
const ones = (o: number) => `${o} one${o === 1 ? '' : 's'}`;
/** Drops traps that happen to equal the right answer (e.g. 44 read backwards is still 44). */
const clean = (gen: (ch: boolean) => Problem) => (ch: boolean): Problem => {
  const p = gen(ch);
  return p.traps ? { ...p, traps: p.traps.filter(([w]) => w !== p.answer) } : p;
};

// ---------------------------------------------------------------------
// Adding within 20
// ---------------------------------------------------------------------
function makeTen(a: number, b: number): Problem['steps'] {
  // a + b with a ≥ b and a + b > 10: move some of b to make 10
  const need = 10 - a;
  return [
    { label: `How many more does ${a} need to make 10?`, answer: String(need) },
    { label: `Take ${need} from ${b}. What is left?`, answer: String(b - need) },
    { label: `10 + ${b - need} = ?`, answer: String(10 + b - need) },
  ];
}

function g1Add(ch: boolean): Problem {
  const v = ch ? rand(0, 3) : rand(0, 3);
  if (ch && v === 0) {
    // three numbers
    const a = rand(2, 9), b = rand(1, 9), c = 10 - a;
    const nums = shuffle([a, b, c]);
    return {
      text: 'Add all three.', expr: `${nums.join(' + ')} = ?`, answer: String(a + b + c), say: `${nums.join(' plus ')}`,
      hint: `Look for two numbers that make 10. ${a} and ${c} make 10!`,
      steps: [{ label: `${a} + ${c} = ?`, answer: '10' }, { label: `10 + ${b} = ?`, answer: String(10 + b) }],
      solution: [`${a} + ${c} = 10`, `10 + ${b} = ${10 + b}`], work: true,
    };
  }
  if (ch && v === 1) {
    // missing addend
    const total = rand(11, 20), a = rand(total - 9, 9);
    return {
      text: 'What number goes in the box?', expr: `${a} + □ = ${total}`, answer: String(total - a),
      say: `${a} plus what makes ${total}?`,
      hint: `Start at ${a} and count up to ${total}. How many numbers did you count?`,
      hint2: `Or think: ${total} − ${a} = ?`,
      traps: [[String(total + a), `That's adding them both. We need the number that gets from ${a} up to ${total}.`]],
      solution: [`${a} + ${total - a} = ${total}`], work: true,
    };
  }
  if (v === 2 || (ch && v === 3)) {
    // word problem
    const [emoji, name] = pick(THINGS); const who = pick(NAMES);
    const a = rand(ch ? 6 : 3, 9), b = rand(ch ? 5 : 2, 9);
    return {
      text: `${who} has ${a} ${name} ${emoji}. ${who} gets ${b} more. How many ${name} now?`, answer: String(a + b),
      say: `${who} has ${a} ${name}. ${who} gets ${b} more. How many ${name} now?`,
      hint: `"Gets more" means add. ${a} + ${b} = ?`,
      traps: [[String(Math.abs(a - b)), 'Getting MORE means the number goes up. Add them!']],
      ...(a + b > 10 ? { steps: makeTen(Math.max(a, b), Math.min(a, b)) } : { hint2: `Start at ${a}. Count up ${b}: ${countUp(a, b)}.` }),
      solution: [`${a} + ${b} = ${a + b}`],
    };
  }
  if (v === 1) {
    // doubles and near doubles
    const a = rand(2, 9), near = Math.random() < 0.5;
    const b = near ? a + 1 : a;
    return {
      text: near ? 'Use a double to help!' : 'Add the double.', expr: `${a} + ${b} = ?`, answer: String(a + b),
      say: `${a} plus ${b}`,
      hint: near ? `${a} + ${a} = ${a * 2}. ${b} is one more than ${a}, so add 1 more.` : `A double is the same number twice. Count by ${a}s: ${a}, ${a * 2}.`,
      hint2: near ? `${a * 2} + 1 = ?` : `Start at ${a}. Count up ${a}: ${countUp(a, a)}.`,
      solution: near ? [`${a} + ${a} = ${a * 2}`, `${a * 2} + 1 = ${a + b}`] : [`${a} + ${a} = ${a * 2}`],
    };
  }
  // make ten (sums 11–18)
  const a = rand(6, 9), b = rand(11 - a, 9);
  const big = Math.max(a, b), small = Math.min(a, b);
  return {
    text: 'Add. Try making 10 first!', expr: `${a} + ${b} = ?`, answer: String(a + b), say: `${a} plus ${b}`,
    hint: `${big} needs ${10 - big} more to make 10. Take ${10 - big} from ${small}.`,
    traps: [[String(a + b - 10), 'Close! Don’t forget the 10. The answer is more than 10.']],
    steps: makeTen(big, small),
    solution: [`${big} + ${10 - big} = 10`, `10 + ${small - (10 - big)} = ${a + b}`], work: true,
  };
}

// ---------------------------------------------------------------------
// Subtracting within 20
// ---------------------------------------------------------------------
function g1Sub(ch: boolean): Problem {
  const v = rand(0, 3);
  if (ch && v <= 1) {
    const total = rand(11, 20), b = rand(total - 9, 9);
    return {
      text: 'What number goes in the box?', expr: `${total} − □ = ${total - b}`, answer: String(b),
      say: `${total} take away what leaves ${total - b}?`,
      hint: `Think addition: ${total - b} + □ = ${total}.`,
      hint2: `Start at ${total - b} and count up to ${total}: ${countUp(total - b, b)}. How many numbers?`,
      solution: [`${total} − ${b} = ${total - b}`], work: true,
    };
  }
  if (v === 2 || (ch && v === 3)) {
    const [emoji, name] = pick(THINGS); const who = pick(NAMES);
    const a = rand(ch ? 12 : 8, ch ? 20 : 15), b = rand(2, Math.min(9, a - 1));
    const compare = ch && Math.random() < 0.5;
    if (compare) {
      const other = pick(NAMES.filter((n) => n !== who));
      return {
        text: `${who} has ${a} ${name} ${emoji}. ${other} has ${a - b}. How many more does ${who} have?`, answer: String(b),
        say: `${who} has ${a} ${name}. ${other} has ${a - b}. How many more does ${who} have?`,
        hint: `"How many more" means find the difference: ${a} − ${a - b}.`,
        traps: [[String(a + a - b), 'That’s how many they have together. We want the difference!']],
        hint2: `Count up from ${a - b} to ${a}.`,
        solution: [`${a} − ${a - b} = ${b}`],
      };
    }
    return {
      text: `${who} has ${a} ${name} ${emoji}. ${who} gives away ${b}. How many are left?`, answer: String(a - b),
      say: `${who} has ${a} ${name}. ${who} gives away ${b}. How many are left?`,
      hint: `"Gives away" means take away. ${a} − ${b} = ?`,
      traps: [[String(a + b), 'Oops, that is adding! Giving away means there are FEWER.']],
      hint2: `Start at ${a}. Count back ${b}: ${countDown(a, b)}.`,
      solution: [`${a} − ${b} = ${a - b}`],
    };
  }
  if (v === 1 && !ch) {
    // think addition (fact family)
    const a = rand(2, 9), b = rand(2, 9), total = a + b;
    return {
      text: 'Think addition to subtract!', expr: `${total} − ${a} = ?`, answer: String(b), say: `${total} minus ${a}`,
      hint: `What plus ${a} makes ${total}? □ + ${a} = ${total}`,
      traps: [[String(total + a), 'Oops, that is adding! Subtracting makes the number smaller.']],
      hint2: `Start at ${a} and count up to ${total}.`,
      solution: [`${b} + ${a} = ${total}`, `so ${total} − ${a} = ${b}`],
    };
  }
  // back through ten: 13 − 5 → 13 − 3 = 10, 10 − 2 = 8
  const a = rand(11, 18), b = rand(a - 9, 9);
  const ones = a % 10;
  if (b <= ones) {
    return {
      text: 'Subtract.', expr: `${a} − ${b} = ?`, answer: String(a - b), say: `${a} minus ${b}`,
      hint: `Just take ${b} from the ones: ${ones} − ${b} = ${ones - b}. The 10 stays.`,
      solution: [`${ones} − ${b} = ${ones - b}`, `10 + ${ones - b} = ${a - b}`],
    };
  }
  return {
    text: 'Subtract. Get to 10 first!', expr: `${a} − ${b} = ?`, answer: String(a - b), say: `${a} minus ${b}`,
    hint: `Take ${ones} away first to land on 10. Then take away the rest.`,
    traps: [[String(a + b), 'Oops, that is adding! Subtracting makes the number smaller.']],
    steps: [
      { label: `${a} − ${ones} = ?`, answer: '10' },
      { label: `${b} − ${ones} = ? (how many more to take)`, answer: String(b - ones) },
      { label: `10 − ${b - ones} = ?`, answer: String(10 - (b - ones)) },
    ],
    solution: [`${a} − ${ones} = 10`, `10 − ${b - ones} = ${a - b}`], work: true,
  };
}

// ---------------------------------------------------------------------
// Tens and ones (place value, + adding tens)
// ---------------------------------------------------------------------
function g1Tens(ch: boolean): Problem {
  const v = rand(0, 3);
  if (ch && v === 0) {
    // two-digit + one-digit (no regrouping) or + tens
    const n = rand(21, 89);
    const [t, o] = tensOnes(n);
    if (Math.random() < 0.5) {
      const b = rand(1, 9 - o || 1);
      if (o + b > 9) return g1Tens(ch);
      return {
        text: 'Add. Add the ones!', expr: `${n} + ${b} = ?`, answer: String(n + b), say: `${n} plus ${b}`,
        hint: `The tens stay the same (${t} tens). Add the ones: ${o} + ${b}.`,
        steps: [{ label: `${o} + ${b} = ? (ones)`, answer: String(o + b) }, { label: `${t * 10} + ${o + b} = ?`, answer: String(n + b) }],
        solution: [`${o} + ${b} = ${o + b}`, `${t * 10} + ${o + b} = ${n + b}`], work: true,
      };
    }
    const k = rand(1, 9 - t);
    return {
      text: 'Add the tens.', expr: `${n} + ${k * 10} = ?`, answer: String(n + k * 10), say: `${n} plus ${k * 10}`,
      hint: `${k * 10} is ${k} ten${k > 1 ? 's' : ''}. The ones stay ${o}. Add the tens: ${t} + ${k}.`,
      traps: [[String(n + k), `${k * 10} is ${k} TENS, not ${k} ones.`]],
      steps: [{ label: `${t} tens + ${k} tens = ? tens`, answer: String(t + k) }, { label: `${t + k} tens and ${o} ones = ?`, answer: String(n + k * 10) }],
      solution: [`${t} tens + ${k} tens = ${t + k} tens`, `${n} + ${k * 10} = ${n + k * 10}`], work: true,
    };
  }
  if (v === 0 || (ch && v === 1)) {
    // blocks → number
    const n = ch ? rand(21, 99) : rand(11, 59);
    const [t, o] = tensOnes(n);
    return {
      text: 'How many blocks? Each tall stick is 10.', answer: String(n), blocks: { tens: t, ones: o },
      say: 'How many blocks? Each tall stick is ten.',
      hint: `Count the sticks by tens: ${Array.from({ length: t }, (_, i) => (i + 1) * 10).join(', ')}. Then count on the little cubes.`,
      traps: [[String(t + o), `Each stick is worth 10, not 1. Count them 10, 20, 30…`], [String(o * 10 + t), 'The sticks are the tens and go first.']],
      hint2: `${tens(t)} = ${t * 10}. Then count on ${o}: ${o ? countUp(t * 10, o) : 'no ones'}.`,
      solution: [`${tens(t)} and ${ones(o)} = ${n}`],
    };
  }
  if (v === 1 || v === 2) {
    const n = ch ? rand(21, 120) : rand(11, 99);
    if (n >= 100) {
      return {
        text: `What is 10 more than ${n}?`, answer: String(n + 10), say: `What is ten more than ${n}?`,
        hint: 'Ten more: the tens go up by 1, and the ones stay the same.', hint2: `Count by tens: ${n}, …`,
        solution: [`${n} + 10 = ${n + 10}`],
      };
    }
    const [t, o] = tensOnes(n);
    const ask = pick(ch ? ['tens', 'ones', 'more', 'less'] : ['tens', 'ones', 'tens', 'ones', 'more']);
    if (ask === 'more' || ask === 'less') {
      const ans = ask === 'more' ? n + 10 : n - 10;
      return {
        text: `What is 10 ${ask} than ${n}?`, answer: String(ans), say: `What is ten ${ask} than ${n}?`,
        hint: `10 ${ask}: the tens digit goes ${ask === 'more' ? 'up' : 'down'} by 1. The ones digit stays ${o}.`,
        traps: [[String(ask === 'more' ? n + 1 : n - 1), `That’s 1 ${ask}. We want 10 ${ask}!`]],
        solution: [`${n} ${ask === 'more' ? '+' : '−'} 10 = ${ans}`],
      };
    }
    return {
      text: `How many ${ask} are in ${n}?`, answer: String(ask === 'tens' ? t : o), say: `How many ${ask} are in ${n}?`,
      blocks: ch ? undefined : { tens: t, ones: o },
      hint: ask === 'tens' ? `In ${n}, the first digit tells the tens.` : `In ${n}, the last digit tells the ones.`,
      traps: [[String(ask === 'tens' ? o : t), ask === 'tens' ? 'That’s the ones. The tens digit comes first!' : 'That’s the tens. The ones digit is the last one!']],
      solution: [`${n} = ${tens(t)} and ${ones(o)}`],
    };
  }
  // number from tens and ones words
  const t = rand(1, 9), o = rand(0, 9);
  const flip = ch && Math.random() < 0.5;
  return {
    text: flip ? `${ones(o)} and ${tens(t)} make what number?` : `${tens(t)} and ${ones(o)} make what number?`,
    answer: String(t * 10 + o), say: flip ? `${ones(o)} and ${tens(t)} make what number?` : `${tens(t)} and ${ones(o)} make what number?`,
    hint: `${tens(t)} is ${t * 10}. Then add ${ones(o)}.`,
    traps: [[String(o * 10 + t), 'Careful! Tens go first, then ones.'], [String(t + o), `${tens(t)} is ${t * 10}, not ${t}.`]],
    solution: [`${t * 10} + ${o} = ${t * 10 + o}`],
  };
}

// ---------------------------------------------------------------------
// Comparing numbers
// ---------------------------------------------------------------------
const sign = (a: number, b: number) => (a > b ? '>' : a < b ? '<' : '=');
const SIGN_HINT = 'The open mouth eats the BIGGER number. > means “greater than”, < means “less than”.';

function g1Compare(ch: boolean): Problem {
  const v = rand(0, 2);
  if (ch && v === 0) {
    const a = rand(3, 9), b = rand(3, 9), c = rand(5, 18);
    const s = sign(a + b, c);
    return {
      text: 'Which sign goes in the circle?', expr: `${a} + ${b} ◯ ${c}`, answer: s, choices: ['<', '=', '>'],
      say: `${a} plus ${b}, compared to ${c}`,
      hint: `First add: ${a} + ${b} = ${a + b}. Then compare ${a + b} and ${c}.`,
      steps: [{ label: `${a} + ${b} = ?`, answer: String(a + b) }, { label: `${a + b} ◯ ${c}`, answer: s, choices: ['<', '=', '>'] }],
      solution: [`${a} + ${b} = ${a + b}`, `${a + b} ${s} ${c}`],
    };
  }
  if (v === 2 && !ch) {
    const a = rand(10, 99); let b = rand(10, 99); while (b === a) b = rand(10, 99);
    const bigger = Math.random() < 0.5;
    const ans = bigger ? Math.max(a, b) : Math.min(a, b);
    return {
      text: `Which number is ${bigger ? 'bigger' : 'smaller'}?`, answer: String(ans), choices: [String(a), String(b)],
      say: `Which number is ${bigger ? 'bigger' : 'smaller'}? ${a} or ${b}?`,
      hint: Math.floor(a / 10) !== Math.floor(b / 10) ? 'Look at the tens first. More tens means a bigger number.' : 'The tens are the same, so look at the ones.',
      solution: [`${Math.max(a, b)} > ${Math.min(a, b)}`],
    };
  }
  const hi = ch ? 120 : 99;
  const a = rand(10, hi);
  const same = Math.random() < 0.15;
  let b = same ? a : rand(10, hi);
  if (!same && Math.random() < 0.5) b = Math.floor(a / 10) * 10 + rand(0, 9); // same tens, harder
  if (ch && !same && Math.random() < 0.4) b = (a % 10) * 10 + Math.floor(a / 10) % 10; // swapped digits
  if (b < 10) b += 10;
  const s = sign(a, b);
  return {
    text: 'Which sign goes in the circle?', expr: `${a} ◯ ${b}`, answer: s, choices: ['<', '=', '>'],
    say: `Compare ${a} and ${b}`,
    hint: a === b ? 'Look closely. Are they the same?' : Math.floor(a / 10) !== Math.floor(b / 10) ? `Look at the tens first. ${SIGN_HINT}` : `The tens are the same, so look at the ones. ${SIGN_HINT}`,
    solution: [`${a} ${s} ${b}`],
  };
}

// ---------------------------------------------------------------------
// Counting to 120 & skip counting
// ---------------------------------------------------------------------
function g1Count(ch: boolean): Problem {
  const v = rand(0, 3);
  if (v === 0) {
    const start = ch ? rand(85, 115) : rand(10, 95);
    const seq = [start, start + 1, start + 2];
    return {
      text: 'What number comes next?', expr: `${seq.join(', ')}, □`, answer: String(start + 3),
      say: `${seq.join(', ')}, what comes next?`,
      hint: 'Counting goes up by 1 each time.',
      traps: [[String(start + 2), 'That one is already there. What comes after it?']],
      solution: [`${seq.join(', ')}, ${start + 3}`],
    };
  }
  if (v === 1) {
    const start = ch ? rand(90, 117) : rand(12, 99);
    return {
      text: 'What number comes just before?', expr: `□, ${start}, ${start + 1}`, answer: String(start - 1),
      say: `What comes just before ${start}?`,
      hint: `The number before is 1 less than ${start}.`,
      traps: [[String(start + 2), 'That comes after. We want the one BEFORE.']],
      solution: [`${start - 1}, ${start}, ${start + 1}`],
    };
  }
  // skip counting
  const by = pick(ch ? [2, 5, 10, 10] : [2, 5, 10]);
  const start = by === 10 ? (ch ? rand(1, 8) * 10 + pick([0, 0, rand(1, 9)]) : rand(1, 7) * 10)
    : by === 5 ? rand(1, ch ? 18 : 8) * 5 : rand(1, ch ? 40 : 20) * 2;
  const seq = [0, 1, 2, 3].map((k) => start + k * by);
  const hole = ch ? rand(1, 3) : 3;
  const shown = seq.map((n, k) => (k === hole ? '□' : String(n)));
  return {
    text: `Count by ${by}s. What number is missing?`, expr: shown.join(', '), answer: String(seq[hole]),
    say: `Count by ${by}s. ${shown.map((x) => (x === '□' ? 'blank' : x)).join(', ')}`,
    hint: `Each number is ${by} more than the one before.`,
    traps: [[String(seq[hole - 1] + 1), `Count by ${by}s, not by 1s!`]],
    hint2: `${seq[hole - 1]} + ${by} = ?`,
    solution: [seq.join(', ')],
  };
}

// ---------------------------------------------------------------------
// Telling time (hour and half hour)
// ---------------------------------------------------------------------
const tstr = (h: number, m: number) => `${h}:${m === 0 ? '00' : '30'}`;

function g1Time(ch: boolean): Problem {
  const h = rand(1, 12), m = ch ? pick([0, 30]) : pick([0, 0, 30]);
  const v = rand(0, ch ? 2 : 1);
  if (v === 2) {
    // one hour later
    const later = (h % 12) + 1;
    return {
      text: 'What time will it be in 1 hour?', answer: tstr(later, m), clock: { h, m },
      choices: shuffle([tstr(later, m), tstr(h, m), tstr(later, m === 0 ? 30 : 0), tstr(((h + 10) % 12) + 1, m)]),
      say: 'What time will it be in one hour?',
      hint: `First read the clock: it is ${tstr(h, m)}. One hour later, the hour goes up by 1.`,
      solution: [`Now: ${tstr(h, m)}`, `1 hour later: ${tstr(later, m)}`],
    };
  }
  const wrongHour = m === 30 ? ((h + 10) % 12) + 1 : (h % 12) + 1; // classic half-hour mistake reads the next hour
  const opts = shuffle([...new Set([tstr(h, m), tstr(h, m === 0 ? 30 : 0), tstr(wrongHour, m), tstr(m === 30 ? (h % 12) + 1 : h === 12 ? 6 : 12, 0)])]).slice(0, 4);
  if (!opts.includes(tstr(h, m))) opts[0] = tstr(h, m);
  if (v === 1 && !ch) {
    return {
      text: 'Read the clock. What time does it show?', answer: tstr(h, m), clock: { h, m }, choices: shuffle(opts),
      say: 'What time does the clock show?',
      hint: m === 0 ? 'When the long hand points straight up at 12, it is “o’clock”. The short hand tells the hour.' : 'When the long hand points down at 6, it is half past. The short hand is halfway between two numbers: use the smaller one.',
      solution: [`The short hand points to ${h}${m ? ' (and a bit past)' : ''}.`, `The long hand points to ${m ? 6 : 12}.`, `It is ${tstr(h, m)}.`],
    };
  }
  return {
    text: 'What time is it?', answer: tstr(h, m), clock: { h, m }, choices: shuffle(opts),
    say: 'What time is it?',
    hint: m === 0 ? 'Long hand on 12 means “o’clock”. Look where the short hand points.' : 'Long hand on 6 means “thirty”. The short hand is just past the hour: read the number it already passed.',
    traps: [[tstr(wrongHour, m), 'The short hand is between two numbers. Use the number it already passed.']],
    solution: [`Short hand: ${h}. Long hand: ${m ? '6 (thirty)' : '12 (o’clock)'}.`, `It is ${tstr(h, m)}.`],
  };
}

export const G1_TOPICS: Topic[] = [
  {
    id: 'g1-add', name: 'Adding to 20', emoji: '➕', blurb: 'Make 10, doubles, stories',
    lesson: { title: 'Make a 10!', tip: [
      'Ten is a friendly number. 9 + 4 → give 1 from the 4 to the 9 → 10 + 3 = 13.',
      'Doubles are quick: 6 + 6 = 12. So 6 + 7 is one more: 13.',
      '“Gets more” or “in all” means add.',
    ] },
    gen: clean(g1Add),
  },
  {
    id: 'g1-sub', name: 'Taking away to 20', emoji: '➖', blurb: 'Back to 10, think addition',
    lesson: { title: 'Jump back to 10', tip: [
      '14 − 6: take 4 to get to 10, then 2 more → 8.',
      'Think addition: 15 − 7 = ? is the same as 7 + ? = 15.',
      '“Gives away” or “left” means subtract. “How many more” means find the difference.',
    ] },
    gen: clean(g1Sub),
  },
  {
    id: 'g1-tens', name: 'Tens & ones', emoji: '🧱', blurb: 'What each digit means',
    lesson: { title: 'Tens and ones', tip: [
      'In 47, the 4 means 4 tens (40) and the 7 means 7 ones.',
      'A tall stick is 10 cubes. Count sticks by tens, then count the ones.',
      '10 more: only the tens digit goes up by 1. 36 → 46.',
    ] },
    gen: clean(g1Tens),
  },
  {
    id: 'g1-compare', name: 'Compare numbers', emoji: '🐊', blurb: 'Greater than, less than',
    lesson: { title: 'The hungry alligator', tip: [
      '> means greater than. < means less than. = means the same.',
      'The open mouth always eats the BIGGER number: 52 > 25.',
      'Look at the tens first. If they’re the same, look at the ones.',
    ] },
    gen: clean(g1Compare),
  },
  {
    id: 'g1-count', name: 'Counting to 120', emoji: '💯', blurb: 'Next number, count by 2s, 5s, 10s',
    lesson: { title: 'Keep on counting', tip: [
      'After 99 comes 100, then 101, 102 … all the way to 120.',
      'Count by 2s: 2, 4, 6, 8. By 5s: 5, 10, 15, 20. By 10s: 10, 20, 30.',
      'Skip counting: each number goes up by the same amount.',
    ] },
    gen: clean(g1Count),
  },
  {
    id: 'g1-time', name: 'Telling time', emoji: '🕒', blurb: 'O’clock and half past',
    lesson: { title: 'Read the clock', tip: [
      'The short hand tells the hour. The long hand tells the minutes.',
      'Long hand on 12 → “o’clock” (3:00).',
      'Long hand on 6 → “thirty” (3:30). The short hand is halfway, just past the 3.',
    ] },
    gen: clean(g1Time),
  },
];
