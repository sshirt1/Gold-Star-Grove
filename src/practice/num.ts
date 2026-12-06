// Exact number helpers for practice problems.
// Decimals are kept as scaled integers (m / 10^s) so 0.1 + 0.2 is exactly 0.3.

export const rand = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
export const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)];
export const shuffle = <T,>(arr: T[]): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
export const pow10 = (k: number) => 10 ** k;

/** A decimal: value = m / 10^s */
export interface D { m: number; s: number }
export const D = (m: number, s: number): D => trim({ m, s });

/** Drop trailing zeros: 3.40 -> 3.4 */
export function trim(d: D): D {
  let { m, s } = d;
  while (s > 0 && m % 10 === 0) { m /= 10; s--; }
  return { m, s };
}
/** Same value with exactly s places (s >= d.s). */
export const widen = (d: D, s: number): D => ({ m: d.m * pow10(s - d.s), s });

/** Format with at least `minPlaces` decimal places (keeps zeros only up to that). */
export function fmt(d: D, minPlaces = 0): string {
  const t = trim(d);
  const w = t.s < minPlaces ? widen(t, minPlaces) : t;
  const neg = w.m < 0;
  const digits = String(Math.abs(w.m)).padStart(w.s + 1, '0');
  const whole = digits.slice(0, digits.length - w.s);
  const frac = digits.slice(digits.length - w.s);
  const wholeFmt = Number(whole).toLocaleString('en-US');
  return (neg ? '-' : '') + wholeFmt + (w.s ? '.' + frac : '');
}
/** Format without thousands separators (for step answers / math lines). */
export const plain = (d: D, minPlaces = 0) => fmt(d, minPlaces).replace(/,/g, '');
export const money = (d: D) => '$' + fmt(d, 2);

export const add = (a: D, b: D): D => { const s = Math.max(a.s, b.s); return D(widen(a, s).m + widen(b, s).m, s); };
export const sub = (a: D, b: D): D => { const s = Math.max(a.s, b.s); return D(widen(a, s).m - widen(b, s).m, s); };
export const mul = (a: D, b: D): D => D(a.m * b.m, a.s + b.s);
export const cmp = (a: D, b: D) => { const s = Math.max(a.s, b.s); return Math.sign(widen(a, s).m - widen(b, s).m); };
export const int = (n: number): D => ({ m: n, s: 0 });
/** Shift the decimal point: k > 0 multiplies by 10^k, k < 0 divides. */
export const shift = (d: D, k: number): D => (k >= 0 ? D(d.m * pow10(k), d.s) : D(d.m, d.s - k));

/** Random decimal with exactly `places` places (last digit non-zero) between lo and hi (whole numbers). */
export function rdec(lo: number, hi: number, places: number): D {
  const base = rand(lo * pow10(places), hi * pow10(places));
  let m = base;
  if (places > 0 && m % 10 === 0) m += rand(1, 9);
  return { m, s: places };
}

// ---------------------------------------------------------------------
// Answer checking: accepts 3.5, 3.50, .5, $4.50, 1,200, 1/2, 1 1/2, -2, "4.5 cm"
// ---------------------------------------------------------------------
export interface Q { n: number; d: number }
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const norm = (n: number, d: number): Q => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d) || 1; return { n: n / g, d: d / g }; };

export function parse(raw: string): Q | null {
  let s = raw.trim().toLowerCase().replace(/[−–]/g, '-').replace(/,/g, '').replace(/\$/g, '').replace(/\s+/g, ' ');
  s = s.replace(/\s*[a-z]+\.?$/i, '').trim(); // trailing unit word
  let m: RegExpMatchArray | null;
  if ((m = s.match(/^(-?)(\d+) (\d+)\/(\d+)$/))) {
    const d = +m[4]; if (!d) return null;
    const v = norm(+m[2] * d + +m[3], d); return m[1] ? { n: -v.n, d: v.d } : v;
  }
  if ((m = s.match(/^(-?\d+)\/(\d+)$/))) { const d = +m[2]; return d ? norm(+m[1], d) : null; }
  if ((m = s.match(/^(-?)(\d*)\.?(\d*)$/)) && (m[2] || m[3])) {
    if (m[3].length > 9) return null;
    const v = norm(+(m[2] || '0') * pow10(m[3].length) + +(m[3] || '0'), pow10(m[3].length));
    return m[1] ? { n: -v.n, d: v.d } : v;
  }
  return null;
}
export const sameValue = (a: string, b: string) => {
  const x = parse(a), y = parse(b);
  return !!x && !!y && x.n === y.n && x.d === y.d;
};
