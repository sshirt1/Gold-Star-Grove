import type { Assignment, LedgerEntry, Subject, TimeSession } from './types';
import { addDays, dayOf, parseDate, todayStr, daysBetween } from './dates';

export function sessionSeconds(s: TimeSession, now = Date.now()) {
  const end = s.ended_at ? new Date(s.ended_at).getTime() : now;
  return Math.max(0, (end - new Date(s.started_at).getTime()) / 1000);
}

/** Chores finished all-time (from the star log, which keeps every chore check-off that wasn't rejected). */
export function choresDone(ledger: LedgerEntry[]) {
  return ledger.filter((e) => e.kind === 'earn' && e.status !== 'rejected' && (e.chore_id || e.reason.startsWith('Chore:'))).length;
}

export interface Wallets { balance: number; stars: number; bucks: number; pending: number; earnedTotal: number; two: boolean }

/** Balances. With two wallets, earnings count toward both; avatar buys come out of Stars, prizes out of Prize Bucks. */
export function points(ledger: LedgerEntry[], two = false): Wallets {
  let balance = 0, stars = 0, bucks = 0, pending = 0, earnedTotal = 0;
  for (const e of ledger) {
    if (e.status === 'pending') pending += e.amount;
    if (e.status !== 'approved') continue;
    balance += e.amount;
    const w = e.wallet || (e.kind === 'purchase' ? 'stars' : e.kind === 'reward' || e.kind === 'refund' ? 'bucks' : 'both');
    if (w !== 'bucks') stars += e.amount;
    if (w !== 'stars') bucks += e.amount;
    if (e.amount > 0 && (e.kind === 'earn' || e.kind === 'bonus' || e.kind === 'adjust')) earnedTotal += e.amount;
  }
  if (!two) { stars = balance; bucks = balance; }
  return { balance, stars, bucks, pending, earnedTotal, two };
}

const isWeekend = (d: string) => { const w = parseDate(d).getDay(); return w === 0 || w === 6; };

/** Same rule as the database: consecutive days with a finished assignment; weekends never break it. */
export function streaks(assignments: Assignment[], today = todayStr()) {
  const days = new Set(assignments.filter((a) => a.done && a.completed_on).map((a) => a.completed_on!));
  let current = 0;
  let d = days.has(today) ? today : addDays(today, -1);
  for (let i = 0; i < 400; i++) {
    if (days.has(d)) current++;
    else if (!isWeekend(d)) break;
    d = addDays(d, -1);
  }
  // best streak ever
  const sorted = [...days].sort();
  let best = 0, run = 0, prev: string | null = null;
  for (const day of sorted) {
    if (prev) {
      let ok = true;
      for (let x = addDays(prev, 1); x < day; x = addDays(x, 1)) if (!isWeekend(x)) { ok = false; break; }
      run = ok ? run + 1 : 1;
    } else run = 1;
    best = Math.max(best, run);
    prev = day;
  }
  return { current, best: Math.max(best, current) };
}

export function secondsByDay(sessions: TimeSession[]) {
  const map = new Map<string, number>();
  const now = Date.now();
  for (const s of sessions) {
    const day = dayOf(s.started_at);
    map.set(day, (map.get(day) || 0) + sessionSeconds(s, now));
  }
  return map;
}

export function totalSeconds(sessions: TimeSession[]) {
  const now = Date.now();
  return sessions.reduce((t, s) => t + sessionSeconds(s, now), 0);
}

export function secondsForAssignment(sessions: TimeSession[], id: string) {
  return totalSeconds(sessions.filter((s) => s.assignment_id === id));
}

export function secondsBySubject(sessions: TimeSession[], assignments: Assignment[], subjects: Subject[]) {
  const subjOf = new Map(assignments.map((a) => [a.id, a.subject_id]));
  const out = new Map<string, number>();
  const now = Date.now();
  for (const s of sessions) {
    const sid = (s.assignment_id && subjOf.get(s.assignment_id)) || 'other';
    out.set(sid, (out.get(sid) || 0) + sessionSeconds(s, now));
  }
  return subjects
    .map((sub) => ({ subject: sub, seconds: out.get(sub.id) || 0 }))
    .concat(out.get('other') ? [{ subject: { id: 'other', name: 'Other', color: '#9aa0b4', icon: '⏱️' } as Subject, seconds: out.get('other')! }] : [])
    .filter((x) => x.seconds > 0)
    .sort((a, b) => b.seconds - a.seconds);
}

export interface Badge {
  id: string;
  emoji: string;
  name: string;
  desc: string;
  earned: boolean;
  progress: number; // 0..1
}

export function badges(assignments: Assignment[], sessions: TimeSession[], subjects: Subject[]): Badge[] {
  const done = assignments.filter((a) => a.done);
  const early = done.filter((a) => a.completed_on && daysBetween(a.completed_on, a.due_date) >= 1).length;
  const { best } = streaks(assignments);
  const hours = totalSeconds(sessions) / 3600;
  const bestDayMin = Math.max(0, ...[...secondsByDay(sessions).values()].map((s) => s / 60));
  const perSubject = Math.max(0, ...subjects.map((s) => done.filter((a) => a.subject_id === s.id).length));
  const bigs = done.filter((a) => a.size === 'big').length;
  const steps = done.filter((a) => (a.assignment_steps?.length || 0) >= 3).length;
  const mk = (id: string, emoji: string, name: string, desc: string, have: number, need: number): Badge => ({
    id, emoji, name, desc, earned: have >= need, progress: Math.min(1, have / need),
  });
  return [
    mk('first', '⭐', 'First Star', 'Finish your first assignment', done.length, 1),
    mk('five', '🖐️', 'High Five', 'Finish 5 assignments', done.length, 5),
    mk('ten', '🔟', 'Perfect Ten', 'Finish 10 assignments', done.length, 10),
    mk('fifty', '🏅', 'Fifty Fab', 'Finish 50 assignments', done.length, 50),
    mk('hundred', '💯', 'Century Club', 'Finish 100 assignments', done.length, 100),
    mk('early', '🐦', 'Early Bird', 'Finish 5 assignments before the due date', early, 5),
    mk('streak3', '🔥', 'Warming Up', 'Reach a 3-day streak', best, 3),
    mk('streak5', '☄️', 'On Fire', 'Reach a 5-day streak', best, 5),
    mk('streak10', '🌋', 'Unstoppable', 'Reach a 10-day streak', best, 10),
    mk('marathon', '🏃', 'Marathon', 'Do 60 minutes of homework in one day', bestDayMin, 60),
    mk('focus', '🧠', 'Focus Master', 'Log 10 hours of homework', hours, 10),
    mk('subject', '🎯', 'Subject Star', 'Finish 10 assignments in one subject', perSubject, 10),
    mk('big', '🏔️', 'Mountain Mover', 'Finish a big assignment', bigs, 1),
    mk('planner', '🗺️', 'Master Planner', 'Finish an assignment with 3+ steps', steps, 1),
  ];
}
