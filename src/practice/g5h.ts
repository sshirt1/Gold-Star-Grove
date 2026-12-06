import type { Problem, Step, Topic } from './types';
import {
  D, add, cmp, fmt, int, money, mul, pick, plain as P, pow10, rand, rdec, shift, shuffle, sub, trim, widen,
  type D as Dec,
} from './num';

// Common Core grade 5 (5.NBT) and grade 6 (6.NS.3) decimals, honors pace.

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const sup = (n: number) => String(n).split('').map((c) => SUP[+c]).join('');
const places = (n: number) => `${n} decimal place${n === 1 ? '' : 's'}`;
const PLACE: Record<number, string> = { 2: 'hundreds', 1: 'tens', 0: 'ones', [-1]: 'tenths', [-2]: 'hundredths', [-3]: 'thousandths', [-4]: 'ten-thousandths' };
const UNIT: Record<number, string> = { 2: '100', 1: '10', 0: '1', [-1]: '0.1', [-2]: '0.01', [-3]: '0.001' };
/** Drop traps that equal the answer or repeat. */
const traps = (answer: string, list: [string | null, string][]): [string, string][] => {
  const seen = new Set<string>();
  return list.filter((t): t is [string, string] => {
    if (t[0] == null) return false;
    const k = t[0].replace(/,/g, '');
    if (k === answer.replace(/,/g, '') || seen.has(k)) return false;
    try { if (cmp(dec(k), dec(answer)) === 0) return false; } catch { /* not a number */ }
    seen.add(k); return true;
  });
};
/** "12.5" -> Dec */
function dec(s: string): Dec {
  const t = s.replace(/[$,]/g, '');
  const neg = t.startsWith('-');
  const [w, f = ''] = (neg ? t.slice(1) : t).split('.');
  if (!/^\d*$/.test(w) || !/^\d*$/.test(f) || !(w + f)) throw new Error('not a number');
  return D((neg ? -1 : 1) * Number((w || '0') + f), f.length);
}
const distinctDigits = (n: number) => shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, n);

// ---------------------------------------------------------------------
// 1. Place value
// ---------------------------------------------------------------------
function placeValue(ch: boolean): Problem {
  const v = ch ? rand(0, 5) : rand(0, 4);
  if (ch && v < 3) {
    // expanded form -> decimal, with a missing place
    const pows = [1, 0, -1, -2, -3];
    const digits = pows.map(() => rand(1, 9));
    const skip = pick([-1, -2]);
    const fracForm = v === 2;
    const terms = pows.map((p, i) => (p === skip ? null : `${digits[i]} × ${fracForm && p < 0 ? `1/${pow10(-p)}` : UNIT[p]}`)).filter(Boolean);
    let ans = int(0);
    pows.forEach((p, i) => { if (p !== skip) ans = add(ans, mul(int(digits[i]), p >= 0 ? int(pow10(p)) : D(1, -p))); });
    const naive = `${digits[0]}${digits[1]}.${pows.slice(2).map((p, i) => (p === skip ? '' : digits[i + 2])).join('')}`;
    return {
      text: 'Write this as one decimal number.',
      expr: terms.join(' + '),
      answer: P(ans, 3),
      hint: 'Each part fills one place. A place with no part gets a 0 to hold its spot.',
      traps: traps(P(ans), [[naive, `Is there a ${PLACE[skip]} part? If not, that place needs a 0.`]]),
      steps: [
        { label: 'Digit in the tenths place', answer: String(skip === -1 ? 0 : digits[2]) },
        { label: 'Digit in the hundredths place', answer: String(skip === -2 ? 0 : digits[3]) },
        { label: 'Digit in the thousandths place', answer: String(digits[4]) },
      ],
      solution: [`tens ${digits[0]}, ones ${digits[1]}, tenths ${skip === -1 ? 0 : digits[2]}, hundredths ${skip === -2 ? 0 : digits[3]}, thousandths ${digits[4]}`, `= ${P(ans, 3)}`],
    };
  }
  const top = ch ? 2 : 1;
  const pows = [] as number[];
  for (let p = top; p >= -3; p--) pows.push(p);
  const dg = distinctDigits(pows.length);
  const N = D(Number(dg.join('')), 3);
  const shown = P(N, 3);
  const idx = Math.random() < 0.3 ? rand(0, pows.length - 1) : rand(pows.length - 3, pows.length - 1);
  const p = pows[idx], d = dg[idx];
  const placeChoices = (ch ? ['hundreds', 'tens', 'ones', 'tenths', 'hundredths', 'thousandths'] : ['tens', 'ones', 'tenths', 'hundredths', 'thousandths']);
  const rightLabels = `${dg[pows.length - 3]} = tenths, ${dg[pows.length - 2]} = hundredths, ${dg[pows.length - 1]} = thousandths`;
  if (v === 0 || v === 3) {
    return {
      text: `Which place is the digit ${d} in?`,
      expr: shown,
      answer: PLACE[p],
      choices: placeChoices,
      hint: 'Start at the decimal point. Going right: tenths, hundredths, thousandths. Going left: ones, tens, hundreds.',
      traps: [['tens', 'Close! Places to the LEFT of the point are ones, tens… Places to the RIGHT end in “-ths”.'],
        ['hundreds', 'Close! Places to the RIGHT of the point end in “-ths”: tenths, hundredths…'],
        ['tenths', 'Check which side of the decimal point the digit is on.'],
        ['hundredths', 'Check which side of the decimal point the digit is on.']].filter((t) => t[0] !== PLACE[p]) as [string, string][],
      hint2: `Right of the point: ${rightLabels}.`,
      solution: [`${shown}: ${rightLabels}`, `${d} is in the ${PLACE[p]} place.`],
    };
  }
  if (v === 1 || v === 4) {
    const value = p >= 0 ? int(d * pow10(p)) : D(d, -p);
    const ans = P(value);
    return {
      text: `What is the value of the digit ${d}?`,
      expr: shown,
      answer: ans,
      hint: `The digit is ${d}, but its value depends on its place. Which place is it in?`,
      traps: traps(ans, [
        [String(d), "That's the digit itself. Its value depends on its place: is it tenths, hundredths, thousandths…?"],
        [p < 0 ? P(D(d, -p - 1)) : null, 'One place off. Tenths = 0.1, hundredths = 0.01, thousandths = 0.001.'],
        [P(D(d, -p + 1 > 0 ? -p + 1 : 0)), 'One place off. Tenths = 0.1, hundredths = 0.01, thousandths = 0.001.'],
      ]),
      steps: [
        { label: `Which place is the ${d} in?`, answer: PLACE[p], choices: placeChoices },
        { label: `What is 1 in the ${PLACE[p]} place worth?`, answer: UNIT[p] },
      ],
      solution: [`${d} is in the ${PLACE[p]} place.`, `${d} × ${UNIT[p]} = ${ans}`],
    };
  }
  // v === 2 (normal only reaches 0..4; 2 = words)
  const w = rand(1, 30), s = pick([2, 3, 3]);
  const f = s === 2 ? pick([rand(1, 9), rand(11, 99)]) : pick([rand(1, 9), rand(11, 99), rand(101, 999)]);
  const unitName = s === 2 ? 'hundredths' : 'thousandths';
  const ans = D(w * pow10(s) + f, s);
  return {
    text: 'Write this as a decimal.',
    expr: `${w} and ${f} ${unitName}`,
    answer: P(ans, s),
    hint: `“${unitName}” means the last digit must land ${places(s)} after the point.`,
    traps: traps(P(ans), [[`${w}.${f}`, `Count the places: ${unitName} is ${places(s)} after the point. Fill empty places with 0.`]]),
    steps: [{ label: `How many places after the point is ${unitName}?`, answer: String(s) }],
    solution: [`${unitName} → ${places(s)}`, `${f} ${unitName} = ${P(D(f, s), s)}`, `${w} + ${P(D(f, s), s)} = ${P(ans, s)}`],
  };
}

// ---------------------------------------------------------------------
// 2. Powers of 10
// ---------------------------------------------------------------------
function powersOf10(ch: boolean): Problem {
  const v = rand(0, ch ? 4 : 3);
  if (v === 3) {
    const k = rand(2, 6);
    const ans = fmt(int(pow10(k)));
    if (Math.random() < 0.5) {
      return {
        text: 'Write as a regular number.', expr: `10${sup(k)}`, answer: ans,
        hint: `10${sup(k)} means ${k} tens multiplied together: ${Array(k).fill('10').join(' × ')}.`,
        traps: traps(ans, [[String(10 * k), `10${sup(k)} is not 10 × ${k}. It means ${k} tens multiplied together.`]]),
        steps: [{ label: 'How many zeros after the 1?', answer: String(k) }],
        solution: [`${Array(k).fill('10').join(' × ')} = ${ans}`, `A 1 with ${k} zeros.`],
      };
    }
    return {
      text: 'Write this number as a power of 10. What goes in the box?', expr: `${ans} = 10^□`, answer: String(k),
      hint: 'Count the zeros. That is the exponent.',
      solution: [`${ans} has ${k} zeros, so it is 10${sup(k)}.`],
    };
  }
  if (v === 4) {
    // × or ÷ by 0.1 / 0.01 (challenge)
    const N = rdec(1, 99, rand(0, 2));
    const k = pick([1, 2]);
    const by = k === 1 ? '0.1' : '0.01';
    const times = Math.random() < 0.5;
    const ans = P(shift(N, times ? -k : k));
    const same = times ? `÷ ${pow10(k)}` : `× ${pow10(k)}`;
    return {
      text: 'Solve.', expr: `${P(N)} ${times ? '×' : '÷'} ${by}`, answer: ans,
      hint: `${times ? 'Multiplying' : 'Dividing'} by ${by} is the same as ${same}.`,
      traps: traps(ans, [[P(shift(N, times ? k : -k)), `Careful: ${times ? '× ' + by + ' makes the number SMALLER' : '÷ ' + by + ' makes the number BIGGER'}.`]]),
      steps: [{ label: `${times ? '×' : '÷'} ${by} is the same as…`, answer: same, choices: [`× ${pow10(k)}`, `÷ ${pow10(k)}`] },
        { label: 'Which way does the decimal point move?', answer: times ? 'left' : 'right', choices: ['left', 'right'] }],
      solution: [`${P(N)} ${times ? '×' : '÷'} ${by} = ${P(N)} ${same}`, `Move the point ${k} place${k > 1 ? 's' : ''} ${times ? 'left' : 'right'}: ${ans}`],
      work: true,
    };
  }
  const times = v !== 1;
  const N = times ? rdec(0, 99, rand(1, 3)) : rdec(1, 999, rand(0, 2));
  const k = rand(1, 3);
  const asExp = v === 2;
  const by = asExp ? `10${sup(k)}` : fmt(int(pow10(k)));
  const ans = P(shift(N, times ? k : -k));
  return {
    text: 'Solve.', expr: `${P(N)} ${times ? '×' : '÷'} ${by}`, answer: ans,
    hint: times
      ? `× ${fmt(int(pow10(k)))} makes the number bigger: every digit moves ${k} place${k > 1 ? 's' : ''} left, so the point hops RIGHT.`
      : `÷ ${fmt(int(pow10(k)))} makes the number smaller: the decimal point hops LEFT.`,
    traps: traps(ans, [
      [P(N), times ? `Multiplying by ${fmt(int(pow10(k)))} makes a number bigger. Adding zeros after the decimal doesn't change it.` : 'Dividing makes it smaller. Move the point!'],
      [P(shift(N, times ? -k : k)), `You moved the point the wrong way. ${times ? '× makes it bigger: move it RIGHT.' : '÷ makes it smaller: move it LEFT.'}`],
      [P(shift(N, times ? k + 1 : -k - 1)), `Count again: ${by} moves the point ${k} place${k > 1 ? 's' : ''}.`],
      [P(shift(N, times ? k - 1 : -k + 1)), `Count again: ${by} moves the point ${k} place${k > 1 ? 's' : ''}.`],
    ]),
    steps: [
      { label: asExp ? `What's the exponent in 10${sup(k)}?` : `How many zeros in ${by}?`, answer: String(k) },
      { label: 'Which way does the decimal point move?', answer: times ? 'right' : 'left', choices: ['left', 'right'] },
    ],
    solution: [`${by} → move the point ${k} place${k > 1 ? 's' : ''} ${times ? 'right' : 'left'}`, `${P(N)} → ${ans}`],
  };
}

// ---------------------------------------------------------------------
// 3. Rounding
// ---------------------------------------------------------------------
function rounding(ch: boolean): Problem {
  const s = ch ? pick([3, 4]) : 3;
  const t = rand(0, Math.min(3, s - 1));
  const div = pow10(s - t);
  let m: number;
  if (ch && Math.random() < 0.6) {
    // force a carry: ...9 followed by 5-9
    const q = rand(1, 49) * 10 + 9;
    m = q * div + rand(5, 9) * (div / 10) + rand(0, div / 10 - 1);
  } else {
    m = rand(pow10(s), 99 * pow10(s));
  }
  if (m % 10 === 0) m += rand(1, 9);
  const N = { m, s };
  const q = Math.floor(m / div);
  const next = Math.floor((m % div) / (div / 10));
  const up = next >= 5;
  const r = { m: up ? q + 1 : q, s: t };
  const ans = P(r, t);
  const placeWord = t === 0 ? 'ones' : PLACE[-t];
  const target = t === 0 ? 'whole number' : PLACE[-t].replace(/s$/, '');
  const truncated = P({ m: q, s: t }, t);
  return {
    text: `Round to the nearest ${target}.`, expr: P(N, s), answer: ans,
    hint: `Find the ${placeWord} digit, then look at the digit just to its right: 5 or more rounds up, 4 or less stays.`,
    traps: traps(ans, [
      [up ? truncated : P({ m: q + 1, s: t }, t), up ? `The digit after the ${placeWord} place is ${next} — that's 5 or more, so round UP.` : `The digit after the ${placeWord} place is ${next} — 4 or less, so the ${placeWord} digit stays.`],
      [P(N), `Rounding means dropping the digits after the ${placeWord} place.`],
    ]),
    steps: [
      { label: `Digit in the ${placeWord} place`, answer: String(q % 10) },
      { label: 'Digit just to its right', answer: String(next) },
      { label: 'Round up or stay the same?', answer: up ? 'up' : 'stay', choices: ['up', 'stay'] },
    ],
    solution: [`${placeWord} digit: ${q % 10}, next digit: ${next}`, `${next} ${up ? '≥ 5 → round up' : '≤ 4 → stays'}`, `${P(N, s)} ≈ ${ans}`],
  };
}

// ---------------------------------------------------------------------
// 4. Comparing
// ---------------------------------------------------------------------
function comparing(ch: boolean): Problem {
  const padBoth = (a: Dec, b: Dec) => { const s = Math.max(a.s, b.s); return [P(a, s), P(b, s), widen(a, s).m, widen(b, s).m] as const; };
  if (ch) {
    const w = rand(0, 3);
    const d1 = rand(2, 8);
    const opts = [D(w * 10 + d1, 1), D(w * 100 + (d1 - 1) * 10 + rand(5, 9), 2), D(w * 1000 + d1 * 100 + rand(1, 9), 3), D(w * 100 + rand(1, 9), 2)];
    const most = Math.random() < 0.6;
    const sorted = [...opts].sort((a, b) => cmp(a, b));
    const ans = P(most ? sorted[3] : sorted[0]);
    const smax = 3;
    return {
      text: `Which number is the ${most ? 'greatest' : 'least'}?`, answer: ans, choices: shuffle(opts.map((o) => P(o))),
      hint: 'Line them up by the decimal point and compare place by place from the left. More digits does not mean bigger!',
      hint2: `With the same number of places: ${opts.map((o) => P(o, smax)).join(', ')}.`,
      solution: [`${sorted.map((o) => P(o, smax)).join(' < ')}`, `${most ? 'Greatest' : 'Least'}: ${ans}`],
    };
  }
  const v = rand(0, 3);
  let a: Dec, b: Dec;
  const w = rand(0, 9);
  if (v === 0) { const d = rand(2, 9); a = D(w * 10 + d, 1); b = D(w * 100 + (d - 1) * 10 + rand(1, 9), 2); }
  else if (v === 1) { a = rdec(0, 9, 1); b = widen(a, 2); }
  else if (v === 2) { a = D(w * 100 + rand(1, 9), 2); b = D(w * 10 + rand(1, 9), 1); }
  else { a = rdec(w, w, rand(1, 3)); b = rdec(w, w, rand(1, 3)); }
  if (Math.random() < 0.5) [a, b] = [b, a];
  const [A, B, Ai, Bi] = padBoth(a, b);
  const sa = v === 1 && Math.random() < 0.5 ? P(a) : fmt(a, a.s);
  const sb = fmt(b, b.s);
  const c = cmp(a, b);
  const sign = c < 0 ? '<' : c > 0 ? '>' : '=';
  return {
    text: 'Which sign goes in the box?', expr: `${sa}  □  ${sb}`, answer: sign, choices: ['<', '=', '>'],
    hint: 'Line up the decimal points and compare place by place, from the left. A longer decimal is not always bigger. Zeros at the end don’t change a decimal.',
    hint2: `Give them the same number of places: ${A} and ${B}. Now compare ${Ai} and ${Bi}.`,
    solution: [`${A} ${sign} ${B}`, `so ${sa} ${sign} ${sb}`],
  };
}

// ---------------------------------------------------------------------
// 5. Adding & subtracting
// ---------------------------------------------------------------------
function addSub(ch: boolean): Problem {
  if (ch) {
    const a = rdec(5, 60, rand(1, 3)), b = rdec(1, 30, rand(0, 3)), c = rdec(1, 4, rand(1, 3));
    const ab = add(a, b);
    const ans = sub(ab, c);
    return {
      text: 'Solve.', expr: `${P(a)} + ${P(b)} − ${P(c)}`, answer: P(ans), work: true,
      hint: 'Go left to right. Line up the decimal points each time and fill empty places with zeros.',
      steps: [{ label: `${P(a)} + ${P(b)} = ?`, answer: P(ab) }, { label: `${P(ab)} − ${P(c)} = ?`, answer: P(ans) }],
      solution: [`${P(a)} + ${P(b)} = ${P(ab)}`, `${P(ab)} − ${P(c)} = ${P(ans)}`],
    };
  }
  const plus = Math.random() < 0.5;
  let a = rdec(1, plus ? 99 : 60, rand(0, 2)), b = rdec(1, 40, rand(1, 3));
  if (a.s === b.s && Math.random() < 0.7) b = rdec(1, 40, b.s === 1 ? 2 : 1);
  if (!plus && cmp(a, b) < 0) [a, b] = [b, a];
  if (!plus && cmp(a, b) === 0) a = add(a, int(5));
  const S = Math.max(a.s, b.s);
  const A = widen(a, S).m, B = widen(b, S).m;
  const ans = plus ? add(a, b) : sub(a, b);
  const op = plus ? '+' : '−';
  const naive = a.s !== b.s ? P(D(plus ? a.m + b.m : Math.abs(a.m - b.m), S)) : null;
  return {
    text: 'Solve.', expr: `${P(a)} ${op} ${P(b)}`, answer: P(ans), work: true,
    hint: 'Line up the decimal points. Fill empty places with zeros so both numbers have the same number of decimal places.',
    traps: traps(P(ans), [[naive, `It looks like the digits were lined up on the right instead of at the decimal point. Write ${P(a)} as ${P(a, S)} and ${P(b)} as ${P(b, S)} first.`]]),
    steps: [
      { label: `Ignore the points: ${A} ${op} ${B} = ?`, answer: String(plus ? A + B : A - B) },
      { label: 'How many decimal places go in the answer?', answer: String(S) },
    ],
    solution: [`  ${P(a, S)}`, `${op} ${P(b, S)}`, `= ${P(ans, S)}`],
  };
}

// ---------------------------------------------------------------------
// 6. Multiplying
// ---------------------------------------------------------------------
function multiply(ch: boolean): Problem {
  let a: Dec, b: Dec;
  if (ch) {
    const v = rand(0, 2);
    if (v === 0) { a = rdec(1, 20, 2); b = rdec(1, 9, 1); }
    else if (v === 1) { a = D(rand(11, 999), 3); b = D(rand(2, 9), 2); }
    else { a = rdec(10, 99, 1); b = rdec(1, 9, 2); }
  } else {
    const v = rand(0, 3);
    if (v === 0) { a = int(rand(2, 9)); b = rdec(0, 9, rand(1, 2)); }
    else if (v === 1) { a = rdec(0, 9, 1); b = rdec(0, 9, 1); }
    else if (v === 2) { a = D(rand(1, 9), rand(1, 2)); b = Math.random() < 0.5 ? D(rand(2, 9), 1) : int(rand(2, 9)); }
    else { a = rdec(1, 20, 1); b = rdec(1, 9, 1); }
    if (a.m === 0) a = D(rand(2, 9), 1);
    if (b.m === 0) b = D(rand(2, 9), 1);
  }
  if (Math.random() < 0.5) [a, b] = [b, a];
  const A = a.m, B = b.m, tot = a.s + b.s, prod = A * B;
  const ans = P(D(prod, tot));
  return {
    text: 'Solve.', expr: `${P(a)} × ${P(b)}`, answer: ans, work: true,
    hint: 'Multiply as if there were no decimal points. Then count the decimal places in BOTH numbers — the answer gets that many.',
    traps: traps(ans, [
      [P(D(prod, Math.max(a.s, b.s))), `Count ALL the decimal places: ${P(a)} has ${a.s} and ${P(b)} has ${b.s}, so the answer needs ${tot}.`],
      [P(D(prod, Math.min(a.s, b.s))), `Count ALL the decimal places: ${P(a)} has ${a.s} and ${P(b)} has ${b.s}, so the answer needs ${tot}.`],
      [String(prod), "Don't forget to put the decimal point back in!"],
      [P(D(prod, tot - 1)), `Count the decimal places again — the answer needs ${tot}. Use zeros in front if you run out of digits.`],
    ]),
    steps: [
      { label: `Ignore the points: ${A} × ${B} = ?`, answer: String(prod) },
      { label: 'Total decimal places in both numbers', answer: String(tot) },
    ],
    solution: [`${A} × ${B} = ${prod}`, `${a.s} + ${b.s} = ${places(tot)}`, `${prod} → ${P(D(prod, tot), tot)}${trim(D(prod, tot)).s < tot ? ` = ${ans}` : ''}`],
  };
}

// ---------------------------------------------------------------------
// 7. Dividing
// ---------------------------------------------------------------------
function divide(ch: boolean): Problem {
  let q: Dec, b: Dec;
  if (ch) {
    const v = rand(0, 2);
    if (v === 0) { q = rdec(0, 9, 2); b = D(rand(11, 49), 2); }
    else if (v === 1) { q = rdec(1, 30, 2); b = rdec(1, 9, 1); }
    else { q = rdec(1, 9, 3); b = int(rand(3, 12)); }
  } else {
    const v = rand(0, 3);
    if (v === 0) { q = rdec(1, 20, rand(1, 2)); b = int(rand(2, 9)); }
    else if (v === 1) { q = int(rand(2, 12)); b = D(rand(2, 9), 1); }
    else if (v === 2) { q = rdec(1, 9, 1); b = pick([D(rand(2, 9), 1), D(rand(11, 30), 1)]); }
    else { q = pick([D(rand(1, 9) * 25, 2), D(rand(1, 19) * 5, 1)]); b = pick([int(4), int(8), D(rand(2, 5), 1)]); }
  }
  if (q.m === 0) q = D(rand(2, 9), 1);
  const a = mul(q, b);
  const k = b.s;
  const minA = k === 0 ? q.s : 0;
  const shownA = P(a, minA);
  const ans = P(q);
  const a2 = shift(a, k), b2 = shift(b, k);
  const steps: Step[] = k > 0
    ? [
      { label: `Move the point ${k} place${k > 1 ? 's' : ''} right in the divisor. New divisor =`, answer: P(b2) },
      { label: `Move the dividend's point ${k} place${k > 1 ? 's' : ''} right too. New dividend =`, answer: P(a2) },
    ]
    : [
      { label: `Ignore the point: ${widen(a, q.s).m} ÷ ${P(b)} = ?`, answer: String(q.m) },
      { label: `Decimal places in the answer (same as ${shownA})`, answer: String(q.s) },
    ];
  return {
    text: 'Solve.', expr: `${shownA} ÷ ${P(b)}`, answer: ans, work: true,
    hint: k > 0
      ? 'Make the divisor a whole number first: move its decimal point to the right. Move the point in the dividend the SAME number of places. Then divide.'
      : 'Divide like whole numbers. The decimal point in the answer goes straight above the decimal point in the dividend.',
    traps: traps(ans, [
      [k > 0 ? P(shift(q, -k)) : null, 'You moved the point in the divisor — remember to move it the same number of places in the dividend too.'],
      [k > 0 ? P(shift(q, k)) : null, `Move both decimal points to the RIGHT the same number of places, then divide ${P(a2)} ÷ ${P(b2)}.`],
      [q.s > 0 ? String(q.m) : null, 'Where does the decimal point go? Put it straight above the point in the dividend.'],
    ]),
    steps,
    solution: [
      `${shownA} ÷ ${P(b)}`,
      ...(k > 0 ? [`→ ${P(a2)} ÷ ${P(b2)}`] : []),
      `= ${ans}`,
      `Check: ${ans} × ${P(b)} = ${P(a)} ✓`,
    ],
  };
}

// ---------------------------------------------------------------------
// 8. Word problems
// ---------------------------------------------------------------------
const NAMES = ['Ava', 'Leo', 'Maya', 'Sam', 'Zoe', 'Eli', 'Noah', 'Lily', 'Kai', 'Rosa', 'Theo', 'Nora'];
const OPS = ['+', '−', '×', '÷'];
const OPNAME: Record<string, string> = { '+': 'adding', '−': 'subtracting', '×': 'multiplying', '÷': 'dividing' };

function wordProblem(ch: boolean): Problem {
  const n = pick(NAMES);
  if (ch) {
    const v = rand(0, 1);
    if (v === 0) {
      const item = pick(['notebooks', 'markers', 'sandwiches', 'books', 'tickets']);
      const k = rand(2, 5), p = rdec(1, 12, 2);
      const cost = mul(int(k), p);
      const pay = int(Math.ceil((cost.m / pow10(cost.s) + 1) / 10) * 10);
      const ans = sub(pay, cost);
      return {
        text: `${n} buys ${k} ${item} for ${money(p)} each and pays with ${money(pay)}. How much change does ${n} get?`,
        answer: money(ans), work: true,
        hint: 'This takes two steps: first find the total cost, then find what is left from the money paid.',
        traps: traps(P(ans), [[P(cost), "That's the total cost. The question asks for the change."], [P(sub(pay, p)), `${n} bought ${k} of them, not 1.`]]),
        steps: [{ label: `Total cost: ${k} × ${money(p)} = ?`, answer: P(cost) }, { label: `Change: ${money(pay)} − ${money(cost)} = ?`, answer: P(ans) }],
        solution: [`${k} × ${money(p)} = ${money(cost)}`, `${money(pay)} − ${money(cost)} = ${money(ans)}`],
      };
    }
    const k = rand(3, 6);
    const piece = rdec(0, 3, 2);
    const rest = mul(piece, int(k));
    const cut = rdec(0, 2, 1);
    const L = add(rest, cut);
    return {
      text: `A rope is ${P(L)} m long. ${n} cuts off ${P(cut)} m, then cuts the rest into ${k} equal pieces. How long is each piece?`,
      answer: P(piece), work: true,
      hint: 'Two steps: first find how much rope is left, then share it equally.',
      traps: traps(P(piece), [[P(rest), "That's the rope left. Now cut it into equal pieces!"]]),
      steps: [{ label: `Rope left: ${P(L)} − ${P(cut)} = ?`, answer: P(rest) }, { label: `Each piece: ${P(rest)} ÷ ${k} = ?`, answer: P(piece) }],
      solution: [`${P(L)} − ${P(cut)} = ${P(rest)} m`, `${P(rest)} ÷ ${k} = ${P(piece)} m`],
    };
  }
  type W = { text: string; op: string; a: Dec; b: Dec; ans: Dec; isMoney?: boolean; moneyA?: boolean; moneyB?: boolean; unit?: string };
  const v = rand(0, 6);
  let w: W;
  if (v === 0) {
    const item = pick(['notebooks', 'pencil packs', 'apples', 'sticker sheets', 'comics']);
    const k = int(rand(2, 6)), p = rdec(0, 9, 2);
    w = { text: `${n} buys ${k.m} ${item} for ${money(p)} each. How much does ${n} spend in all?`, op: '×', a: k, b: p, ans: mul(k, p), isMoney: true, moneyB: true };
  } else if (v === 1) {
    const a = rdec(1, 9, rand(1, 2)), b = rdec(1, 9, rand(1, 2));
    w = { text: `${n} ran ${P(a)} km on Monday and ${P(b)} km on Tuesday. How far did ${n} run in all?`, op: '+', a, b, ans: add(a, b), unit: 'km' };
  } else if (v === 2) {
    const have = int(pick([10, 20, 25, 50])), p = rdec(1, have.m - 2, 2);
    w = { text: `${n} had ${money(have)}. ${n} spent ${money(p)} on a ${pick(['game', 'book', 'shirt', 'kite'])}. How much money is left?`, op: '−', a: have, b: p, ans: sub(have, p), isMoney: true, moneyA: true, moneyB: true };
  } else if (v === 3) {
    const k = int(rand(3, 8)), each = rdec(0, 3, rand(1, 2));
    const L = mul(each, k);
    w = { text: `A ribbon is ${P(L)} meters long. It is cut into ${k.m} equal pieces. How long is each piece?`, op: '÷', a: L, b: k, ans: each, unit: 'm' };
  } else if (v === 4) {
    const p = pick([D(25, 2), D(5, 1), D(75, 2), D(125, 2), D(15, 1), D(25, 1)]);
    const count = int(rand(3, 12));
    const total = mul(p, count);
    w = { text: `Juice boxes cost ${money(p)} each. How many can ${n} buy with exactly ${money(total)}?`, op: '÷', a: total, b: p, ans: count, moneyA: true, moneyB: true };
  } else if (v === 5) {
    const q = rdec(0, 2, 2), k = int(rand(3, 9));
    w = { text: `A puppy eats ${P(q)} kg of food each day. How much food does it eat in ${k.m} days?`, op: '×', a: q, b: k, ans: mul(q, k), unit: 'kg' };
  } else {
    const a = rdec(5, 40, 1), g = rdec(1, 9, rand(1, 2));
    const b = add(a, g);
    w = { text: `A plant was ${P(a)} cm tall. A month later it is ${P(b)} cm tall. How much did it grow?`, op: '−', a: b, b: a, ans: g, unit: 'cm' };
  }
  const show = (d: Dec, m?: boolean) => (m ? money(d) : P(d));
  const ans = w.isMoney ? money(w.ans) : P(w.ans);
  const alt: [string | null, string][] = [];
  if (w.op !== '+') alt.push([P(add(w.a, w.b)), 'It looks like you added. Read the question again — what is really happening?']);
  if (w.op !== '−' && cmp(w.a, w.b) >= 0) alt.push([P(sub(w.a, w.b)), 'It looks like you subtracted. Read the question again — what is really happening?']);
  if (w.op !== '×') alt.push([P(mul(w.a, w.b)), 'It looks like you multiplied. Read the question again — what is really happening?']);
  return {
    text: w.text, answer: ans, work: true,
    hint: 'Picture the story. Putting amounts together → add. What’s left or the difference → subtract. Equal groups → multiply. Sharing equally or “how many fit” → divide.',
    traps: traps(P(w.ans), alt),
    steps: [
      { label: 'Which operation fits the story?', answer: w.op, choices: OPS },
      { label: `${show(w.a, w.moneyA)} ${w.op} ${show(w.b, w.moneyB)} = ?`, answer: P(w.ans) },
    ],
    solution: [`This is ${OPNAME[w.op]}.`, `${show(w.a, w.moneyA)} ${w.op} ${show(w.b, w.moneyB)} = ${ans}${w.unit ? ' ' + w.unit : ''}`],
  };
}

export const G5H_TOPICS: Topic[] = [
  {
    id: 'dec-place', name: 'Place value', emoji: '🔢', blurb: 'Tenths, hundredths, thousandths',
    lesson: { title: 'Every digit has a place', tip: [
      'The decimal point separates whole numbers (left) from parts of one (right).',
      'Going right from the point: tenths (0.1), hundredths (0.01), thousandths (0.001).',
      'A digit’s value = the digit × its place. In 4.372, the 7 is worth 0.07.',
      'Empty places need a 0 to hold their spot: 3 and 5 thousandths = 3.005.',
    ] },
    gen: placeValue,
  },
  {
    id: 'dec-pow10', name: 'Powers of 10', emoji: '🔟', blurb: '× and ÷ by 10, 100, 1000',
    lesson: { title: 'Hop the decimal point', tip: [
      'Count the zeros: × 10 moves the point 1 place, × 100 moves it 2, × 1000 moves it 3.',
      '× makes the number bigger → the point hops RIGHT. ÷ makes it smaller → the point hops LEFT.',
      'Out of digits? Fill in zeros: 4.2 × 100 = 420.',
      '10³ means 10 × 10 × 10 = 1,000 — a 1 with 3 zeros.',
    ] },
    gen: powersOf10,
  },
  {
    id: 'dec-round', name: 'Rounding', emoji: '🎯', blurb: 'Nearest whole, tenth, hundredth',
    lesson: { title: 'Look one door to the right', tip: [
      'Find the place you are rounding to and underline it.',
      'Look at the digit just to its right.',
      '5 or more → round the underlined digit up. 4 or less → it stays the same.',
      'Drop every digit after the place you rounded to. (2.96 to the nearest tenth is 3.0!)',
    ] },
    gen: rounding,
  },
  {
    id: 'dec-compare', name: 'Comparing', emoji: '⚖️', blurb: '<, >, = and ordering',
    lesson: { title: 'Line up the points', tip: [
      'Write the numbers so the decimal points line up.',
      'Add zeros at the end so they have the same number of places (0.5 = 0.50).',
      'Now compare from the left, place by place — like whole numbers.',
      'Watch out: 0.5 is MORE than 0.45, even though 0.45 has more digits.',
    ] },
    gen: comparing,
  },
  {
    id: 'dec-addsub', name: 'Add & subtract', emoji: '➕', blurb: 'Line up the points',
    lesson: { title: 'Points in a line', tip: [
      'Stack the numbers so the decimal points are in a straight line.',
      'Fill empty places with zeros: 15 − 4.36 becomes 15.00 − 4.36.',
      'Add or subtract like whole numbers (borrow and carry as usual).',
      'Drop the decimal point straight down into the answer.',
    ] },
    gen: addSub,
  },
  {
    id: 'dec-mult', name: 'Multiply', emoji: '✖️', blurb: 'Count the decimal places',
    lesson: { title: 'Multiply, then count', tip: [
      'Ignore the decimal points and multiply like whole numbers.',
      'Count the decimal places in BOTH numbers and add them up.',
      'Put that many decimal places in the answer, counting from the right.',
      'Run out of digits? Add zeros in front: 0.3 × 0.2 → 3 × 2 = 6 → 0.06.',
    ] },
    gen: multiply,
  },
  {
    id: 'dec-div', name: 'Divide', emoji: '➗', blurb: 'Make the divisor whole',
    lesson: { title: 'Make the divisor a whole number', tip: [
      'Dividing by a whole number? Divide normally and put the point straight up into the answer.',
      'Dividing by a decimal? Move its point right until it’s a whole number…',
      '…and move the dividend’s point the SAME number of places. (4.8 ÷ 0.6 → 48 ÷ 6)',
      'Check by multiplying: answer × divisor should give the dividend.',
    ] },
    gen: divide,
  },
  {
    id: 'dec-word', name: 'Word problems', emoji: '📖', blurb: 'Money, distance & more',
    lesson: { title: 'Picture the story', tip: [
      'Read it twice. What is the question really asking?',
      'Together → add. Left over or difference → subtract.',
      'Equal groups (“each”) → multiply. Sharing or “how many fit” → divide.',
      'Some problems take two steps. Do one at a time, and check that your answer makes sense.',
    ] },
    gen: wordProblem,
  },
];
