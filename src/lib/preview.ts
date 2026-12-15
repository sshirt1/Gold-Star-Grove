/**
 * Parent preview: a pretend kid that lives only in memory.
 * Mirrors the server's star rules (finish_practice / finish_lang / finish_learn)
 * so the results screen shows what a real kid would earn, but nothing is saved.
 */
import type { LedgerEntry, PracticeAttempt, PracticeLearned, PracticeMedal, PracticeResult } from './types';
import { todayStr } from './dates';
import { quizStars } from '../practice/levels';
import { KW_PERFECT_STARS } from '../practice/keywords';

export const PREVIEW_ID = 'preview';
export const isPreview = (kidId: string) => kidId === PREVIEW_ID;

interface Store { attempts: PracticeAttempt[]; ledger: LedgerEntry[]; medals: PracticeMedal[]; learned: PracticeLearned[] }
let s: Store = { attempts: [], ledger: [], medals: [], learned: [] };
let seq = 0;
const uid = () => `pv-${Date.now()}-${++seq}`;

export function resetPreview() { s = { attempts: [], ledger: [], medals: [], learned: [] }; }
export const previewAttempts = () => [...s.attempts].sort((a, b) => b.created_at.localeCompare(a.created_at));
export const previewLedger = () => [...s.ledger].sort((a, b) => b.created_at.localeCompare(a.created_at));
export const previewMedals = () => [...s.medals];
export const previewLearned = () => [...s.learned];
export const previewAttempt = (id: string) => s.attempts.find((a) => a.id === id)!;

function award(amount: number, reason: string, kind: 'earn' | 'bonus', practiceId: string | null) {
  s.ledger.push({
    id: uid(), kid_id: PREVIEW_ID, amount, reason, kind, assignment_id: null, status: 'pending',
    created_at: new Date().toISOString(), practice_id: practiceId,
  });
}
const hasLedger = (a: PracticeAttempt, test: (l: LedgerEntry) => boolean) => s.ledger.some((l) => l.practice_id === a.id && test(l));
const subjectOf = (level: string) => (level === 'he' || level === 'social' || level === 'draw' || level === 'kw' ? level : 'math');

function rate(subject: string, today: string) {
  const n = s.attempts.filter((a) => a.done_on === today && subjectOf(a.level) === subject && hasLedger(a, (l) => l.kind === 'earn')).length;
  return n < 4 ? 100 : n < 6 ? 50 : 0;
}
function addMedal(topic: string, medal: PracticeMedal['medal']) {
  if (s.medals.some((m) => m.topic === topic && m.medal === medal)) return false;
  s.medals.push({ kid_id: PREVIEW_ID, topic, medal, earned_at: new Date().toISOString() });
  return true;
}
function insertAttempt(r: Omit<PracticeAttempt, 'id' | 'kid_id' | 'created_at' | 'done_on'>): PracticeAttempt {
  const a: PracticeAttempt = { ...r, id: uid(), kid_id: PREVIEW_ID, done_on: todayStr(), created_at: new Date().toISOString() };
  s.attempts.push(a);
  return a;
}
const BONUS = { bronze: 10, silver: 15, gold: 25 } as const;
const cap = (x: string) => x[0].toUpperCase() + x.slice(1);

export function simFinishPractice(r: { level: string; topic: string; topicName: string; mode: 'quiz' | 'challenge'; score: number; total: number; seconds: number; details: unknown }): PracticeResult {
  const today = todayStr();
  const passed = r.score * 10 >= r.total * 8;
  const capped = s.attempts.filter((a) => a.topic === r.topic && a.done_on === today && hasLedger(a, (l) => l.kind === 'earn')).length >= 3;
  const rt = rate('math', today);
  const half = rt === 50 ? ' · half stars' : '';
  const a = insertAttempt({ level: r.level, topic: r.topic, mode: r.mode, score: r.score, total: r.total, passed, seconds: Math.round(r.seconds), details: r.details });
  const awards: PracticeResult['awards'] = [];
  if (!capped) {
    const st = quizStars(r.level, null, r.score, r.total, rt);
    if (st.right + st.pass > 0) {
      award(st.right + st.pass, `Practice: ${r.topicName} (${r.score}/${r.total}${passed ? ' · passed' : ''}${half})`, 'earn', a.id);
      awards.push({ reason: `${r.score} right answers${half}`, amount: st.right });
      if (st.pass) awards.push({ reason: `Passed the quiz!${half}`, amount: st.pass });
    }
  }
  if (passed) {
    const passes = s.attempts.filter((x) => x.topic === r.topic && x.passed).length;
    const ms: PracticeMedal['medal'][] = [];
    if (passes >= 1) ms.push('bronze');
    if (passes >= 3) ms.push('silver');
    if (r.mode === 'challenge' && r.score === r.total) ms.push('gold');
    for (const m of ms) if (addMedal(r.topic, m)) {
      award(BONUS[m], `${cap(m)} medal: ${r.topicName}`, 'bonus', a.id);
      awards.push({ reason: `${cap(m)} medal!`, amount: BONUS[m], medal: m });
    }
  }
  return { id: a.id, awards, passed, capped, rate: rt, subject_done: !capped && rt === 0 };
}

export function simFinishLang(r: { lang: string; topic: string; topicName: string; difficulty: string; score: number; total: number; seconds: number; details: unknown }): PracticeResult {
  const today = todayStr();
  const passed = r.score * 10 >= r.total * 8;
  const capped = s.attempts.filter((a) => a.topic === r.topic && a.done_on === today && hasLedger(a, (l) => l.kind === 'earn')).length >= 3;
  const rt = rate(r.lang, today);
  const half = rt === 50 ? ' · half stars' : '';
  const a = insertAttempt({ level: r.lang, topic: r.topic, mode: 'quiz', difficulty: r.difficulty, score: r.score, total: r.total, passed, seconds: Math.round(r.seconds), details: r.details });
  const awards: PracticeResult['awards'] = [];
  if (!capped) {
    const st = quizStars(r.lang, r.difficulty, r.score, r.total, rt);
    if (st.right + st.pass > 0) {
      award(st.right + st.pass, `${r.lang === 'social' ? 'Social quiz: ' : 'Hebrew quiz: '}${r.topicName} (${cap(r.difficulty)} · ${r.score}/${r.total}${passed ? ' · passed' : ''}${half})`, 'earn', a.id);
      awards.push({ reason: `${r.score} right answers${half}`, amount: st.right });
      if (st.pass) awards.push({ reason: `Passed the quiz!${half}`, amount: st.pass });
    }
  }
  if (passed) {
    const m = r.difficulty === 'easy' ? 'bronze' : r.difficulty === 'medium' ? 'silver' : 'gold';
    if (addMedal(r.topic, m)) {
      award(BONUS[m], `${cap(m)} medal: ${r.topicName} (${cap(r.difficulty)})`, 'bonus', a.id);
      awards.push({ reason: `${cap(m)} medal!`, amount: BONUS[m], medal: m });
    }
  }
  const half2 = r.score * 2 >= r.total;
  return { id: a.id, awards, passed, capped: capped && half2, rate: rt, subject_done: !capped && rt === 0 && half2 };
}

export function simFinishDraw(r: { topic: string; topicName: string; difficulty: string; score: number; total: number; seconds: number; details: unknown }): PracticeResult {
  const today = todayStr();
  const capped = s.attempts.filter((a) => a.topic === r.topic && a.done_on === today && hasLedger(a, (l) => l.amount > 0)).length >= 3;
  const rt = rate('draw', today);
  const a = insertAttempt({ level: 'draw', topic: r.topic, mode: 'quiz', difficulty: r.difficulty, score: r.score, total: r.total, passed: true, seconds: Math.round(r.seconds), details: r.details });
  const awards: PracticeResult['awards'] = [];
  if (r.difficulty === 'free') return { id: a.id, awards, passed: true, capped: false, rate: rt, subject_done: false };
  const m = r.difficulty === 'easy' ? 'bronze' : r.difficulty === 'medium' ? 'silver' : 'gold';
  if (addMedal(r.topic, m)) {
    award(BONUS[m], `Drawing lesson: ${r.topicName} (first time)`, 'bonus', a.id);
    awards.push({ reason: `${cap(m)} medal: new drawing!`, amount: BONUS[m], medal: m });
  } else if (!capped && rt > 0) {
    const amt = Math.ceil(5 * rt / 100);
    award(amt, `Drawing: ${r.topicName}${rt === 50 ? ' (half stars)' : ''}`, 'earn', a.id);
    awards.push({ reason: `Drew it again!${rt === 50 ? ' (half stars)' : ''}`, amount: amt });
  }
  const none = awards.length === 0;
  return { id: a.id, awards, passed: true, capped: capped && none, rate: rt, subject_done: !capped && rt === 0 && none };
}

export function simFinishLearn(topic: string, difficulty: string, topicName: string): number {
  if (s.learned.some((l) => l.topic === topic && l.difficulty === difficulty)) return 0;
  s.learned.push({ kid_id: PREVIEW_ID, topic, difficulty, done_at: new Date().toISOString() });
  award(2, `${topic.startsWith('soc-') ? 'Finished the lesson — ' : 'Hear & Learn — '}${topicName} (${cap(difficulty)})`, 'bonus', null);
  return 2;
}

export function simFinishKeywords(r: { topic: string; topicName: string; score: number; total: number; seconds: number; details: unknown }): PracticeResult {
  const passed = r.score === r.total;
  const a = insertAttempt({ level: 'kw', topic: r.topic, mode: 'quiz', score: r.score, total: r.total, passed, seconds: Math.round(r.seconds), details: r.details });
  const awards: PracticeResult['awards'] = [];
  const capped = s.attempts.some((x) => x.level === 'kw' && x.done_on === a.done_on && hasLedger(x, (l) => l.kind === 'earn'));
  if (passed && !capped) {
    award(KW_PERFECT_STARS, `Keywords: ${r.topicName} (${r.score}/${r.total} · perfect)`, 'earn', a.id);
    awards.push({ reason: 'Every word right!', amount: KW_PERFECT_STARS });
  }
  return { id: a.id, awards, passed, capped: passed && capped, rate: 100, subject_done: false };
}
