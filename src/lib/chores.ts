import type { Chore, ChoreCompletion } from './types';
import { addDays, dayOf, parseDate, todayStr, weekStart } from './dates';

export const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const WEEKDAY_LETTER = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

const dow = (d: string) => parseDate(d).getDay();

/** The completion slot a chore uses on a given day. */
export function periodKey(c: Chore, day: string) {
  if (c.repeat === 'once') return '1970-01-01';
  if (c.repeat === 'weekly') return weekStart(day);
  return day;
}

/** Whether the chore shows up on a day's checklist. */
export function isOnDay(c: Chore, day: string) {
  if (!c.active) return false;
  if (dayOf(c.created_at) > day) return false;
  if (c.repeat === 'weekdays') return c.weekdays.includes(dow(day));
  return true; // daily, weekly (any day that week), once (until done)
}

export function completionFor(c: Chore, comps: ChoreCompletion[], day = todayStr()) {
  const key = periodKey(c, day);
  return comps.find((x) => x.chore_id === c.id && x.period_key === key) || null;
}

export function repeatLabel(c: Pick<Chore, 'repeat' | 'weekdays' | 'due_date'>) {
  switch (c.repeat) {
    case 'daily': return 'Every day';
    case 'weekly': return 'Once a week';
    case 'once': return c.due_date ? `One time · by ${parseDate(c.due_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}` : 'One time';
    case 'weekdays': {
      const d = [...c.weekdays].sort();
      if (d.length === 7) return 'Every day';
      if (d.join() === '1,2,3,4,5') return 'School days';
      if (d.join() === '0,6') return 'Weekends';
      return d.map((x) => WEEKDAY_SHORT[x]).join(', ');
    }
  }
}

/** Splits a kid's chores into what to show today. */
export function choresForToday(chores: Chore[], comps: ChoreCompletion[], today = todayStr()) {
  const daily: Chore[] = []; const weekly: Chore[] = []; const once: Chore[] = [];
  for (const c of chores) {
    if (!isOnDay(c, today)) continue;
    if (c.repeat === 'weekly') weekly.push(c);
    else if (c.repeat === 'once') {
      // one-time chores stay until done; once done they show for the rest of that day only
      const done = completionFor(c, comps, today);
      if (!done || done.completed_on === today) once.push(c);
    } else daily.push(c);
  }
  return { daily, weekly, once };
}

/** How many times in a row the chore was done on its scheduled days / weeks. */
export function choreStreak(c: Chore, comps: ChoreCompletion[], today = todayStr()) {
  if (c.repeat === 'once') return 0;
  const keys = new Set(comps.filter((x) => x.chore_id === c.id).map((x) => x.period_key));
  const created = dayOf(c.created_at);
  let n = 0;
  if (c.repeat === 'weekly') {
    let wk = weekStart(today);
    if (!keys.has(wk)) wk = addDays(wk, -7); // this week isn't over yet
    while (keys.has(wk) && n < 520) { n++; wk = addDays(wk, -7); }
    return n;
  }
  let d = today;
  if (!keys.has(d)) d = addDays(d, -1); // today isn't over yet
  for (let i = 0; i < 730 && d >= created; i++, d = addDays(d, -1)) {
    if (c.repeat === 'weekdays' && !c.weekdays.includes(dow(d))) continue; // not a chore day: doesn't break it
    if (!keys.has(d)) break;
    n++;
  }
  return n;
}

/** Days in a row with every scheduled daily chore done (days with none scheduled are skipped). */
export function allChoresStreak(chores: Chore[], comps: ChoreCompletion[], today = todayStr()) {
  const dailyish = chores.filter((c) => c.repeat === 'daily' || c.repeat === 'weekdays');
  if (!dailyish.length) return 0;
  const doneKeys = new Set(comps.map((x) => `${x.chore_id}|${x.period_key}`));
  const allDone = (d: string) => {
    const due = dailyish.filter((c) => isOnDay(c, d));
    if (!due.length) return null;
    return due.every((c) => doneKeys.has(`${c.id}|${d}`));
  };
  let n = 0;
  let d = today;
  if (allDone(d) !== true) d = addDays(d, -1);
  const oldest = dailyish.reduce((m, c) => (dayOf(c.created_at) < m ? dayOf(c.created_at) : m), today);
  for (let i = 0; i < 730 && d >= oldest; i++, d = addDays(d, -1)) {
    const r = allDone(d);
    if (r === null) continue;
    if (!r) break;
    n++;
  }
  return n;
}

export const CHORE_IDEAS: { title: string; icon: string; stars: number; repeat: Chore['repeat']; weekdays?: number[]; timer?: number }[] = [
  { title: '5-minute clean up', icon: '⏱️', stars: 3, repeat: 'daily', timer: 5 },
  { title: 'Make my bed', icon: '🛏️', stars: 2, repeat: 'daily' },
  { title: 'Brush teeth (morning & night)', icon: '🪥', stars: 1, repeat: 'daily' },
  { title: 'Put dishes in the sink', icon: '🍽️', stars: 2, repeat: 'daily' },
  { title: 'Feed the pet', icon: '🐶', stars: 3, repeat: 'daily' },
  { title: 'Pack my backpack', icon: '🎒', stars: 2, repeat: 'weekdays', weekdays: [0, 1, 2, 3, 4] },
  { title: 'Clean my room', icon: '🧹', stars: 10, repeat: 'weekly' },
  { title: 'Put away laundry', icon: '👕', stars: 5, repeat: 'weekly' },
  { title: 'Take out the trash', icon: '🗑️', stars: 5, repeat: 'weekdays', weekdays: [2] },
  { title: 'Set the table', icon: '🍴', stars: 3, repeat: 'daily' },
  { title: 'Water the plants', icon: '🪴', stars: 3, repeat: 'weekdays', weekdays: [3, 6] },
  { title: 'Unload the dishwasher', icon: '🧽', stars: 5, repeat: 'daily' },
  { title: 'Practice instrument', icon: '🎹', stars: 5, repeat: 'weekdays', weekdays: [1, 2, 3, 4, 5] },
];
