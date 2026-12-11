import { useState } from 'react';
import type { Chore, ChoreRepeat } from '../lib/types';
import type { ChoreInput } from '../lib/api';
import { IconPicker } from './ui';
import { WEEKDAY_LETTER, WEEKDAY_SHORT, CHORE_IDEAS } from '../lib/chores';
import { addDays, todayStr } from '../lib/dates';

const REPEATS: { id: ChoreRepeat; label: string; hint: string }[] = [
  { id: 'daily', label: '📅 Every day', hint: 'Shows up every day' },
  { id: 'weekdays', label: '🗓️ Certain days', hint: 'Pick which days' },
  { id: 'weekly', label: '🔁 Once a week', hint: 'Any day that week' },
  { id: 'once', label: '1️⃣ One time', hint: 'Just once' },
];

export function ChoreForm({
  initial, busy, onSave, onCancel, onDelete, isParent, showIdeas = false,
}: {
  initial?: Partial<Chore>; busy: boolean; isParent: boolean; showIdeas?: boolean;
  onSave: (c: ChoreInput & { active?: boolean }) => void; onCancel: () => void; onDelete?: () => void;
}) {
  const [title, setTitle] = useState(initial?.title || '');
  const [icon, setIcon] = useState(initial?.icon || '🧹');
  const [stars, setStars] = useState(initial?.stars ?? 3);
  const [repeat, setRepeat] = useState<ChoreRepeat>(initial?.repeat || 'daily');
  const [days, setDays] = useState<number[]>(initial?.weekdays?.length ? initial.weekdays : [1, 2, 3, 4, 5]);
  const [due, setDue] = useState(initial?.due_date || '');
  const [photo, setPhoto] = useState(initial?.photo_required || false);
  const [active, setActive] = useState(initial?.active !== false);
  const [timer, setTimer] = useState<number | null>(initial?.timer_minutes ?? null);

  const toggleDay = (d: number) => setDays(days.includes(d) ? days.filter((x) => x !== d) : [...days, d].sort());
  const valid = title.trim() && (repeat !== 'weekdays' || days.length > 0);

  return (
    <form className="form" onSubmit={(e) => {
      e.preventDefault();
      if (!valid) return;
      onSave({
        title: title.trim(), icon, stars: Math.max(0, Math.min(500, Math.round(stars) || 0)), repeat,
        weekdays: repeat === 'weekdays' ? days : [], due_date: repeat === 'once' && due ? due : null,
        photo_required: photo, timer_minutes: timer ? Math.max(1, Math.min(60, Math.round(timer))) : null, active,
      });
    }}>
      {showIdeas && !initial?.id && (
        <div className="field"><span>Quick ideas</span>
          <div className="chip-row idea-row">
            {CHORE_IDEAS.map((c) => (
              <button type="button" key={c.title} className="chip" onClick={() => {
                setTitle(c.title); setIcon(c.icon); setStars(c.stars); setRepeat(c.repeat); if (c.weekdays) setDays(c.weekdays); setTimer(c.timer ?? null);
              }}>{c.icon} {c.title}</button>
            ))}
          </div>
        </div>
      )}
      <label className="field"><span>Chore</span><input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Feed the dog" maxLength={60} autoFocus={!initial?.id} /></label>
      <div className="field"><span>Icon</span><IconPicker value={icon} onChange={setIcon} start={5} /></div>
      <div className="field"><span>How often?</span>
        <div className="repeat-grid">
          {REPEATS.map((r) => (
            <button type="button" key={r.id} className={`repeat-opt ${repeat === r.id ? 'on' : ''}`} onClick={() => setRepeat(r.id)}>
              <b>{r.label}</b><small>{r.hint}</small>
            </button>
          ))}
        </div>
      </div>
      {repeat === 'weekdays' && (
        <div className="field"><span>Which days?</span>
          <div className="day-pick">
            {WEEKDAY_LETTER.map((l, i) => (
              <button type="button" key={i} title={WEEKDAY_SHORT[i]} className={days.includes(i) ? 'on' : ''} onClick={() => toggleDay(i)}>{l}</button>
            ))}
          </div>
        </div>
      )}
      {repeat === 'once' && (
        <label className="field"><span>Finish by <em className="muted">(optional)</em></span>
          <input type="date" value={due} min={todayStr()} max={addDays(todayStr(), 365)} onChange={(e) => setDue(e.target.value)} />
        </label>
      )}
      <div className="field"><span>⏱️ Timer</span>
        <label className="toggle"><input type="checkbox" checked={!!timer} onChange={(e) => setTimer(e.target.checked ? 5 : null)} /><span>Do it for a set time (a countdown, then it checks itself off)</span></label>
        {!!timer && (
          <div className="row">
            <button type="button" className="btn btn-small" onClick={() => setTimer(Math.max(1, timer - 1))}>−</button>
            <input type="number" min={1} max={60} value={timer} onChange={(e) => setTimer(+e.target.value || 1)} style={{ maxWidth: 80, textAlign: 'center' }} aria-label="Minutes" />
            <button type="button" className="btn btn-small" onClick={() => setTimer(Math.min(60, timer + 1))}>+</button>
            <span className="muted small">minutes</span>
          </div>
        )}
      </div>
      <label className="field"><span>Stars each time</span>
        <div className="row">
          <button type="button" className="btn btn-small" onClick={() => setStars(Math.max(0, stars - 1))}>−</button>
          <input type="number" min={0} max={500} value={stars} onChange={(e) => setStars(+e.target.value)} style={{ maxWidth: 90, textAlign: 'center' }} />
          <button type="button" className="btn btn-small" onClick={() => setStars(stars + 1)}>+</button>
          <span className="muted small">★</span>
        </div>
      </label>
      {!isParent && <p className="muted small">A grown-up approves the stars, and can change the amount.</p>}
      {isParent && (
        <label className="toggle"><input type="checkbox" checked={photo} onChange={(e) => setPhoto(e.target.checked)} /><span>📸 Photo required to check it off</span></label>
      )}
      {initial?.id && (
        <label className="toggle"><input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} /><span>Chore is on (turn off to pause it)</span></label>
      )}
      <div className="form-actions">
        {onDelete && <button type="button" className="btn danger" onClick={onDelete}>Delete</button>}
        <button type="button" className="btn" onClick={onCancel}>Cancel</button>
        <button className="btn btn-primary" disabled={busy || !valid}>Save</button>
      </div>
    </form>
  );
}
