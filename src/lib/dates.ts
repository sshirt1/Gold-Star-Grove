const pad = (n: number) => String(n).padStart(2, '0');

export const toDateStr = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const todayStr = () => toDateStr(new Date());

export const parseDate = (s: string) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const addDays = (s: string, n: number) => {
  const d = parseDate(s);
  d.setDate(d.getDate() + n);
  return toDateStr(d);
};

export const daysBetween = (from: string, to: string) =>
  Math.round((parseDate(to).getTime() - parseDate(from).getTime()) / 86400000);

export const weekdayShort = (s: string) =>
  parseDate(s).toLocaleDateString(undefined, { weekday: 'short' });

export const niceDate = (s: string) =>
  parseDate(s).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });

export function dueLabel(due: string, today = todayStr()) {
  const diff = daysBetween(today, due);
  if (diff < -1) return `${-diff} days late`;
  if (diff === -1) return 'Was due yesterday';
  if (diff === 0) return 'Due today';
  if (diff === 1) return 'Due tomorrow';
  if (diff < 7) return `Due ${parseDate(due).toLocaleDateString(undefined, { weekday: 'long' })}`;
  return `Due ${niceDate(due)}`;
}

export type Urgency = 'late' | 'today' | 'soon' | 'later' | 'done';
export function urgency(due: string, done: boolean, today = todayStr()): Urgency {
  if (done) return 'done';
  const diff = daysBetween(today, due);
  if (diff < 0) return 'late';
  if (diff === 0) return 'today';
  if (diff <= 2) return 'soon';
  return 'later';
}

/** Local calendar day a timestamp falls on */
export const dayOf = (iso: string) => toDateStr(new Date(iso));

export function fmtDuration(sec: number) {
  sec = Math.max(0, Math.round(sec));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m`;
  return `${sec}s`;
}

export function fmtClock(sec: number) {
  sec = Math.max(0, Math.floor(sec));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

export const fmtTime = (iso: string) =>
  new Date(iso).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });

/** Monday of the week containing the date */
export function weekStart(s: string) {
  const d = parseDate(s);
  const dow = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - dow);
  return toDateStr(d);
}
