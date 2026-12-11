import { useEffect, useRef, useState } from 'react';
import type { Chore } from '../../lib/types';
import { Ring } from '../../components/ui';
import { sounds } from '../../lib/fx';

/** A running chore countdown. Kept in localStorage by wall-clock time, so it survives leaving the tab or locking the screen. */
export interface ChoreRun { choreId: string; total: number; endsAt: number | null; left: number }

const key = (kidId: string) => `gsg-chore-timer-${kidId}`;

export function loadRun(kidId: string): ChoreRun | null {
  try { return JSON.parse(localStorage.getItem(key(kidId)) || 'null'); } catch { return null; }
}
export function saveRun(kidId: string, r: ChoreRun | null) {
  try { if (r) localStorage.setItem(key(kidId), JSON.stringify(r)); else localStorage.removeItem(key(kidId)); } catch { /* private mode */ }
}
export const newRun = (c: Chore): ChoreRun => {
  const total = (c.timer_minutes || 5) * 60000;
  return { choreId: c.id, total, endsAt: Date.now() + total, left: total };
};

const msLeft = (r: ChoreRun, now: number) => Math.max(0, r.endsAt ? r.endsAt - now : r.left);
const fmt = (ms: number) => {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

const CHEERS = ['You can do it! 💪', 'Keep going! 🧹', 'Look at you go! ✨', 'Super helper! 🌟', 'Almost there! 🏁'];

export function ChoreTimer({ chore, run, onChange, onFinish, onCancel }: {
  chore: Chore; run: ChoreRun;
  onChange: (r: ChoreRun) => void; onFinish: () => void; onCancel: () => void;
}) {
  const [now, setNow] = useState(Date.now());
  const finished = useRef(false);
  const left = msLeft(run, now);
  const paused = !run.endsAt;

  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, [paused]);

  // a little tick in the last 5 seconds, then the finish
  const sec = Math.ceil(left / 1000);
  useEffect(() => {
    if (paused) return;
    if (sec > 0 && sec <= 5) sounds.tap();
    if (sec === 0 && !finished.current) { finished.current = true; sounds.chime(); onFinish(); }
  }, [sec, paused]); // eslint-disable-line react-hooks/exhaustive-deps

  const done = left === 0;
  const cheer = CHEERS[Math.min(CHEERS.length - 1, Math.floor((1 - left / run.total) * CHEERS.length))];

  return (
    <div className="chore-timer" role="dialog" aria-label={`${chore.title} timer`}>
      <div className="chore-timer-inner">
        <p className="muted">{chore.icon} {chore.title}</p>
        <Ring value={1 - left / run.total} size={240} stroke={18}>
          <div className="timer-big" aria-live="off">{fmt(left)}</div>
          <div className="ring-label">{done ? 'done!' : paused ? 'paused' : 'left'}</div>
        </Ring>
        <h2 className="timer-cheer">{done ? 'Time’s up! Great job! 🎉' : paused ? 'Paused ⏸️' : cheer}</h2>
        {!done && (
          <div className="form-actions center">
            <button className="btn" onClick={() => { if (confirm('Stop the timer? The chore won’t be checked off.')) onCancel(); }}>✕ Stop</button>
            {paused
              ? <button className="btn btn-primary btn-lg" onClick={() => { sounds.tap(); onChange({ ...run, endsAt: Date.now() + run.left }); }}>▶ Keep going</button>
              : <button className="btn btn-lg" onClick={() => { sounds.tap(); onChange({ ...run, endsAt: null, left: msLeft(run, Date.now()) }); }}>⏸ Pause</button>}
          </div>
        )}
      </div>
    </div>
  );
}
