import { useState } from 'react';
import * as api from '../../lib/api';
import type { Assignment, TimeSession } from '../../lib/types';
import { SIZE_POINTS } from '../../lib/types';
import { dueLabel, fmtClock, fmtDuration, fmtTime, niceDate, dayOf, urgency } from '../../lib/dates';
import { sessionSeconds } from '../../lib/stats';
import { useKid } from './KidContext';
import { useTimer, FOCUS_BREAK_MIN, FOCUS_WORK_MIN } from './Timer';
import { useCelebrate } from './Celebrate';
import { Sheet, useAction, Ring } from '../../components/ui';
import { AssignmentForm } from '../../components/AssignmentForm';
import { SizeStars } from './AssignmentCard';
import { sounds } from '../../lib/fx';
import { PhotoInput } from '../../components/photos';

const toLocalInput = (iso: string) => {
  const d = new Date(iso);
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 16);
};

export function AssignmentDetail({ a, onClose }: { a: Assignment; onClose: () => void }) {
  const { kid, subjects, sessions, reload } = useKid();
  const { active, now, focus, start, pause, stopFocus } = useTimer();
  const { complete, uncomplete } = useCelebrate();
  const { run, busy } = useAction();
  const [editing, setEditing] = useState(false);
  const [newStep, setNewStep] = useState('');
  const [addTime, setAddTime] = useState(false);
  const [manualMin, setManualMin] = useState(15);
  const [manualDate, setManualDate] = useState(toLocalInput(new Date().toISOString()));
  const [editSession, setEditSession] = useState<TimeSession | null>(null);
  const [es, setEs] = useState({ start: '', end: '' });
  const [stepOverride, setStepOverride] = useState<Record<string, boolean>>({});

  const subject = subjects.find((s) => s.id === a.subject_id);
  const mine = sessions.filter((s) => s.assignment_id === a.id);
  const total = mine.reduce((t, s) => t + sessionSeconds(s, now), 0);
  const running = active?.assignment_id === a.id;
  const myFocus = focus?.assignmentId === a.id ? focus : null;
  const steps = a.assignment_steps || [];

  const focusLeft = myFocus
    ? Math.max(0, (myFocus.phase === 'work' ? FOCUS_WORK_MIN : FOCUS_BREAK_MIN) * 60 - (now - myFocus.phaseStart) / 1000)
    : 0;

  const toggleStep = (id: string, done: boolean) => {
    setStepOverride((o) => ({ ...o, [id]: done })); // tick right away
    if (done) sounds.tap();
    run(async () => { await api.setStepDone(id, done); await reload(['assignments']); })
      .finally(() => setStepOverride((o) => { const n = { ...o }; delete n[id]; return n; }));
  };

  const addStep = () => {
    const t = newStep.trim();
    if (!t) return;
    setNewStep('');
    run(async () => { await api.addStep(a.id, t, steps.length); await reload(['assignments']); });
  };

  if (editing) {
    return (
      <Sheet open onClose={() => setEditing(false)} title="Edit assignment">
        <AssignmentForm
          subjects={subjects} initial={a} busy={busy}
          onCancel={() => setEditing(false)}
          onSave={(input) => run(async () => {
            const { steps: _s, ...fields } = input;
            void _s;
            await api.updateAssignment(a.id, fields);
            await reload(['assignments']);
            setEditing(false);
          }, 'Saved!')}
        />
      </Sheet>
    );
  }

  return (
    <Sheet open onClose={onClose} title={<span className="detail-title"><span className="subj-badge" style={{ background: subject?.color }}>{subject?.icon} {subject?.name || 'No subject'}</span></span>}>
      <h2 className="detail-h">{a.title}</h2>
      <div className="a-meta big">
        <span className={`due-chip due-${urgency(a.due_date, a.done)}`}>{a.done ? `Finished ${a.completed_on ? niceDate(a.completed_on) : ''}` : dueLabel(a.due_date)}</span>
        <span className="muted">{niceDate(a.due_date)}</span>
        <SizeStars size={a.size} /> <span className="muted">+{SIZE_POINTS[a.size]} ★</span>
      </div>
      {a.notes && <p className="notes">{a.notes}</p>}

      {/* Timer */}
      {!a.done && (
        <div className={`timer-panel ${running ? 'is-running' : ''} ${myFocus?.phase === 'break' ? 'is-break' : ''}`}>
          {myFocus ? (
            <Ring value={1 - focusLeft / ((myFocus.phase === 'work' ? FOCUS_WORK_MIN : FOCUS_BREAK_MIN) * 60)} size={120} stroke={10}
              color={myFocus.phase === 'break' ? '#2ec4b6' : 'var(--accent)'}>
              <div className="ring-clock">{myFocus.phase === 'ready' ? '✓' : fmtClock(focusLeft)}</div>
              <div className="ring-label">{myFocus.phase === 'work' ? (running ? 'focus' : 'paused') : myFocus.phase === 'break' ? 'break' : 'ready'}</div>
            </Ring>
          ) : (
            <div className="big-clock">{fmtClock(total)}</div>
          )}
          <div className="timer-info">
            {myFocus && <div className="muted small">Total on this: <b>{fmtDuration(total)}</b></div>}
            {myFocus?.phase === 'break' && <div className="focus-msg">🧃 Stretch, get water, wiggle!</div>}
            {myFocus?.phase === 'ready' && <div className="focus-msg">💪 Ready for another round?</div>}
            {!myFocus && !running && total === 0 && <div className="muted small">Start the timer to track how long this takes.</div>}
            <div className="timer-btns">
              {running ? (
                <button className="btn btn-lg" onClick={() => run(pause)}>⏸ Pause</button>
              ) : (
                <>
                  <button className="btn btn-primary btn-lg" onClick={() => run(() => start(a.id))} disabled={busy}>
                    ▶ {total > 0 ? 'Resume' : 'Start'}
                  </button>
                  {!myFocus && (
                    <button className="btn btn-lg" onClick={() => run(() => start(a.id, true))} disabled={busy} title={`${FOCUS_WORK_MIN} min work, ${FOCUS_BREAK_MIN} min break`}>
                      🎯 Focus mode
                    </button>
                  )}
                </>
              )}
              {myFocus && <button className="btn btn-ghost" onClick={stopFocus}>End focus mode</button>}
            </div>
          </div>
        </div>
      )}

      {/* Steps */}
      <div className="section">
        <h3>Steps {steps.length > 0 && <span className="muted">({steps.filter((s) => s.done).length}/{steps.length})</span>}</h3>
        {steps.map((s) => (
          <label key={s.id} className={`step ${(stepOverride[s.id] ?? s.done) ? 'done' : ''}`}>
            <input type="checkbox" checked={stepOverride[s.id] ?? s.done} onChange={(e) => toggleStep(s.id, e.target.checked)} />
            <span>{s.title}</span>
            <button className="icon-btn small" onClick={(e) => { e.preventDefault(); run(async () => { await api.deleteStep(s.id); await reload(['assignments']); }); }} aria-label="Delete step">✕</button>
          </label>
        ))}
        <div className="row">
          <input value={newStep} onChange={(e) => setNewStep(e.target.value)} placeholder="Add a step…"
            onKeyDown={(e) => e.key === 'Enter' && addStep()} />
          <button className="btn" onClick={addStep}>Add</button>
        </div>
      </div>

      {/* Done button */}
      <div className="section">
        <h3>📸 Photo <span className="muted small">(optional — show your work!)</span></h3>
        <PhotoInput folder={kid.id} value={a.photo_path || null} label="📷 Snap a photo of it"
          onChange={(path) => run(async () => { await api.setAssignmentPhoto(a.id, path); await reload(['assignments']); }, path ? 'Photo added 📸' : undefined)} />
      </div>

      <div className="section center">
        {a.done ? (
          <button className="btn" onClick={() => run(async () => { await uncomplete(a); onClose(); })}>↩️ Not done yet</button>
        ) : (
          <button className="btn btn-done btn-xl" onClick={async (e) => { const ok = await complete(a, { x: e.clientX, y: e.clientY }); if (ok) onClose(); }}>
            ✅ I finished it!
          </button>
        )}
      </div>

      {/* Time log */}
      <div className="section">
        <div className="row-between">
          <h3>Time log <span className="muted">· {fmtDuration(total)}</span></h3>
          <button className="btn btn-small" onClick={() => setAddTime(!addTime)}>+ Add time</button>
        </div>
        {addTime && (
          <div className="inline-form">
            <label>Started <input type="datetime-local" value={manualDate} onChange={(e) => setManualDate(e.target.value)} /></label>
            <label>Minutes <input type="number" min={1} max={600} value={manualMin} onChange={(e) => setManualMin(+e.target.value)} /></label>
            <button className="btn btn-primary btn-small" onClick={() => run(async () => {
              await api.addManualSession(kid.id, a.id, new Date(manualDate), manualMin);
              await reload(['sessions']);
              setAddTime(false);
            }, 'Time added')}>Save</button>
          </div>
        )}
        {mine.length === 0 && <p className="muted small">No time logged yet.</p>}
        <ul className="log">
          {[...mine].reverse().map((s) => (
            <li key={s.id}>
              {editSession?.id === s.id ? (
                <div className="inline-form">
                  <label>Start <input type="datetime-local" value={es.start} onChange={(e) => setEs({ ...es, start: e.target.value })} /></label>
                  <label>End <input type="datetime-local" value={es.end} onChange={(e) => setEs({ ...es, end: e.target.value })} /></label>
                  <button className="btn btn-primary btn-small" onClick={() => run(async () => {
                    const st = new Date(es.start), en = new Date(es.end);
                    if (!(en > st)) throw new Error('End must be after start');
                    await api.updateSession(s.id, st.toISOString(), en.toISOString());
                    await reload(['sessions']);
                    setEditSession(null);
                  })}>Save</button>
                  <button className="btn btn-small" onClick={() => setEditSession(null)}>Cancel</button>
                </div>
              ) : (
                <>
                  <span className="log-day">{niceDate(dayOf(s.started_at))}</span>
                  <span>{fmtTime(s.started_at)} – {s.ended_at ? fmtTime(s.ended_at) : <b className="live">now</b>}</span>
                  <b>{fmtDuration(sessionSeconds(s, now))}</b>
                  {s.manual && <span className="tag">edited</span>}
                  {s.ended_at && (
                    <span className="log-actions">
                      <button className="icon-btn small" aria-label="Edit" onClick={() => { setEditSession(s); setEs({ start: toLocalInput(s.started_at), end: toLocalInput(s.ended_at!) }); }}>✏️</button>
                      <button className="icon-btn small" aria-label="Delete" onClick={() => confirm('Delete this time entry?') && run(async () => { await api.deleteSession(s.id); await reload(['sessions']); })}>🗑️</button>
                    </span>
                  )}
                </>
              )}
            </li>
          ))}
        </ul>
      </div>

      <div className="section row-between">
        <button className="btn btn-ghost" onClick={() => setEditing(true)}>✏️ Edit</button>
        <button className="btn btn-ghost danger" onClick={() => confirm('Delete this assignment?') && run(async () => {
          await api.deleteAssignment(a.id);
          await reload(['assignments', 'ledger']);
          onClose();
        })}>🗑️ Delete</button>
      </div>
    </Sheet>
  );
}
