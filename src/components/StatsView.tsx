import { useMemo, useState } from 'react';
import type { Assignment, Chore, ChoreCompletion, LedgerEntry, Subject, TimeSession } from '../lib/types';
import { allChoresStreak, choreStreak } from '../lib/chores';
import { sourceOf } from './History';
import { addDays, dayOf, fmtDuration, fmtTime, niceDate, todayStr, weekStart, weekdayShort, parseDate } from '../lib/dates';
import { badges, secondsByDay, secondsBySubject, sessionSeconds, streaks } from '../lib/stats';
import { BarChart } from './ui';

export function WeeklyRecap({ assignments, sessions }: { assignments: Assignment[]; sessions: TimeSession[] }) {
  const today = todayStr();
  const ws = weekStart(today);
  const byDay = secondsByDay(sessions);
  let weekSec = 0, bestDay = '', bestSec = 0;
  for (let d = ws; d <= today; d = addDays(d, 1)) {
    const s = byDay.get(d) || 0;
    weekSec += s;
    if (s > bestSec) { bestSec = s; bestDay = d; }
  }
  const doneWeek = assignments.filter((a) => a.done && a.completed_on && a.completed_on >= ws).length;
  const early = assignments.filter((a) => a.done && a.completed_on && a.completed_on >= ws && a.completed_on < a.due_date).length;
  const late = assignments.filter((a) => !a.done && a.due_date < today).length;
  return (
    <div className="recap card">
      <h3>📰 This week so far</h3>
      <div className="recap-tiles">
        <div><b>{doneWeek}</b><span>finished</span></div>
        <div><b>{fmtDuration(weekSec)}</b><span>homework time</span></div>
        <div><b>{bestDay ? weekdayShort(bestDay) : '—'}</b><span>best day{bestSec ? ` (${fmtDuration(bestSec)})` : ''}</span></div>
        <div><b>{early}</b><span>done early</span></div>
      </div>
      {late > 0 && <p className="warn-text">⚠️ {late} assignment{late > 1 ? 's are' : ' is'} past due.</p>}
    </div>
  );
}

export function StatsView({
  assignments, sessions, subjects, ledger, chores = [], completions = [], showBadges = true,
}: {
  assignments: Assignment[]; sessions: TimeSession[]; subjects: Subject[]; ledger: LedgerEntry[];
  chores?: Chore[]; completions?: ChoreCompletion[]; showBadges?: boolean;
}) {
  const [range, setRange] = useState<7 | 14 | 30>(7);
  const [logDays, setLogDays] = useState(7);
  const today = todayStr();
  const byDay = useMemo(() => secondsByDay(sessions), [sessions]);
  const { current, best } = streaks(assignments);
  const titleOf = useMemo(() => new Map(assignments.map((a) => [a.id, a])), [assignments]);
  const subjOf = useMemo(() => new Map(subjects.map((s) => [s.id, s])), [subjects]);

  const chart = Array.from({ length: range }, (_, i) => {
    const d = addDays(today, i - range + 1);
    const lbl = range === 7 ? weekdayShort(d) : range === 14 ? weekdayShort(d).slice(0, 2) : String(parseDate(d).getDate());
    return { label: lbl, value: (byDay.get(d) || 0) / 60, highlight: d === today };
  });
  const rangeTotal = chart.reduce((t, x) => t + x.value, 0);
  const daysWithWork = chart.filter((x) => x.value > 0).length;
  const bySubject = secondsBySubject(sessions.filter((s) => dayOf(s.started_at) > addDays(today, -range)), assignments, subjects);
  const maxSubj = Math.max(1, ...bySubject.map((x) => x.seconds));
  const bs = badges(assignments, sessions, subjects);

  // Stars by where they came from, and chore numbers
  const since = addDays(today, -range + 1);
  const earned = { homework: 0, chore: 0, practice: 0, grownup: 0 };
  for (const e of ledger) {
    if (e.status !== 'approved' || e.amount <= 0 || dayOf(e.created_at) < since) continue;
    const src = sourceOf(e);
    if (src !== 'shop') earned[src] += e.amount;
  }
  const earnedTotal = earned.homework + earned.chore + earned.practice + earned.grownup;
  const choreChart = Array.from({ length: range }, (_, i) => {
    const d = addDays(today, i - range + 1);
    const lbl = range === 7 ? weekdayShort(d) : range === 14 ? weekdayShort(d).slice(0, 2) : String(parseDate(d).getDate());
    return { label: lbl, value: completions.filter((c) => c.completed_on === d).length, highlight: d === today };
  });
  const choresInRange = choreChart.reduce((t, x) => t + x.value, 0);
  const bestChore = chores.reduce<{ c: Chore | null; n: number }>((b, c) => { const n = choreStreak(c, completions); return n > b.n ? { c, n } : b; }, { c: null, n: 0 });
  const allStreak = allChoresStreak(chores, completions);

  // log grouped by day
  const logGroups: { day: string; items: TimeSession[]; total: number }[] = [];
  for (let i = 0; i < logDays; i++) {
    const d = addDays(today, -i);
    const items = sessions.filter((s) => dayOf(s.started_at) === d);
    if (items.length) logGroups.push({ day: d, items, total: items.reduce((t, s) => t + sessionSeconds(s), 0) });
  }

  return (
    <div className="stats">
      <WeeklyRecap assignments={assignments} sessions={sessions} />

      <div className="stat-tiles">
        <div className="stat-tile"><span>⏱️</span><b>{fmtDuration((byDay.get(today) || 0))}</b><small>today</small></div>
        <div className="stat-tile"><span>🔥</span><b>{current}</b><small>day streak</small></div>
        <div className="stat-tile"><span>🏆</span><b>{best}</b><small>best streak</small></div>
        <div className="stat-tile"><span>✅</span><b>{assignments.filter((a) => a.done).length}</b><small>finished</small></div>
      </div>

      <div className="card">
        <div className="row-between">
          <h3>Homework time</h3>
          <div className="seg">
            {([7, 14, 30] as const).map((r) => <button key={r} className={range === r ? 'on' : ''} onClick={() => setRange(r)}>{r}d</button>)}
          </div>
        </div>
        <BarChart data={chart} format={(m) => (m >= 60 ? `${Math.floor(m / 60)}h${Math.round(m % 60) ? Math.round(m % 60) : ''}` : `${Math.round(m)}m`)} />
        <p className="muted small">
          {fmtDuration(rangeTotal * 60)} total · {daysWithWork} day{daysWithWork === 1 ? '' : 's'} with homework · avg {fmtDuration(daysWithWork ? (rangeTotal * 60) / daysWithWork : 0)} on those days
        </p>
      </div>

      {earnedTotal > 0 && (
        <div className="card">
          <h3>Where stars came from <span className="muted small">(last {range} days)</span></h3>
          <div className="source-bar">
            {earned.homework > 0 && <div style={{ flex: earned.homework, background: '#4fa3ff' }} />}
            {earned.chore > 0 && <div style={{ flex: earned.chore, background: '#3fae5a' }} />}
            {earned.practice > 0 && <div style={{ flex: earned.practice, background: '#7c5cff' }} />}
            {earned.grownup > 0 && <div style={{ flex: earned.grownup, background: '#ffb703' }} />}
          </div>
          <div className="source-legend">
            <span><i style={{ background: '#4fa3ff' }} />📚 Homework <b>{earned.homework}</b></span>
            <span><i style={{ background: '#3fae5a' }} />🧹 Chores <b>{earned.chore}</b></span>
            {earned.practice > 0 && <span><i style={{ background: '#7c5cff' }} />🧮 Practice <b>{earned.practice}</b></span>}
            {earned.grownup > 0 && <span><i style={{ background: '#ffb703' }} />💛 Bonus <b>{earned.grownup}</b></span>}
          </div>
        </div>
      )}

      {chores.length > 0 && (
        <div className="card">
          <h3>Chores</h3>
          <div className="stat-tiles mini">
            <div className="stat-tile"><span>🧹</span><b>{choresInRange}</b><small>done ({range}d)</small></div>
            <div className="stat-tile"><span>🌟</span><b>{allStreak}</b><small>all-done streak</small></div>
            <div className="stat-tile"><span>🔥</span><b>{bestChore.n}</b><small>{bestChore.c ? `${bestChore.c.icon} best streak` : 'best streak'}</small></div>
          </div>
          <BarChart data={choreChart} format={(n) => String(Math.round(n))} />
        </div>
      )}

      {bySubject.length > 0 && (
        <div className="card">
          <h3>Time by subject <span className="muted small">(last {range} days)</span></h3>
          {bySubject.map(({ subject, seconds }) => (
            <div key={subject.id} className="hbar">
              <span className="hbar-label">{subject.icon} {subject.name}</span>
              <div className="hbar-track"><div style={{ width: `${(seconds / maxSubj) * 100}%`, background: subject.color }} /></div>
              <b>{fmtDuration(seconds)}</b>
            </div>
          ))}
        </div>
      )}

      {showBadges && (
        <div className="card">
          <h3>Badges <span className="muted small">{bs.filter((b) => b.earned).length}/{bs.length}</span></h3>
          <div className="badge-grid">
            {bs.map((b) => (
              <div key={b.id} className={`badge ${b.earned ? 'earned' : ''}`} title={b.desc}>
                <span className="badge-emoji">{b.emoji}</span>
                <b>{b.name}</b>
                <small>{b.desc}</small>
                {!b.earned && <div className="pbar thin"><div style={{ width: `${b.progress * 100}%` }} /></div>}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="card">
        <h3>Homework log</h3>
        {logGroups.length === 0 && <p className="muted small">No timed homework in the last {logDays} days. Use the timer on an assignment to start your log!</p>}
        {logGroups.map((g) => (
          <div key={g.day} className="log-group">
            <div className="row-between log-day-head"><b>{g.day === today ? 'Today' : niceDate(g.day)}</b><b>{fmtDuration(g.total)}</b></div>
            <ul className="log">
              {g.items.map((s) => {
                const a = s.assignment_id ? titleOf.get(s.assignment_id) : undefined;
                const sub = a?.subject_id ? subjOf.get(a.subject_id) : undefined;
                return (
                  <li key={s.id}>
                    <span>{sub?.icon || '⏱️'} {a?.title || 'Homework'}</span>
                    <span className="muted">{fmtTime(s.started_at)} – {s.ended_at ? fmtTime(s.ended_at) : 'now'}</span>
                    <b>{fmtDuration(sessionSeconds(s))}</b>
                    {s.manual && <span className="tag">edited</span>}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        {logDays < 60 && <button className="btn btn-ghost btn-small" onClick={() => setLogDays(logDays + 14)}>Show older</button>}
      </div>

      <div className="card">
        <h3>Star history</h3>
        <ul className="log">
          {ledger.slice(0, 40).map((e) => (
            <li key={e.id}>
              <span>{e.reason}</span>
              <span className="muted small">{niceDate(dayOf(e.created_at))}</span>
              <b className={e.amount >= 0 ? 'ok-text' : 'err-text'}>{e.amount > 0 ? '+' : ''}{e.amount}</b>
              {e.status !== 'approved' && <span className={`tag tag-${e.status}`}>{e.status === 'pending' ? 'waiting' : 'not approved'}</span>}
            </li>
          ))}
          {ledger.length === 0 && <p className="muted small">No stars yet. Finish an assignment to earn some!</p>}
        </ul>
      </div>
    </div>
  );
}
