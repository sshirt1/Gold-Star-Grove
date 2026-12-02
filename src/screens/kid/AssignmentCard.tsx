import { useState } from 'react';
import type { Assignment, Subject } from '../../lib/types';
import { SIZE_POINTS } from '../../lib/types';
import { dueLabel, urgency, fmtClock } from '../../lib/dates';
import { useCelebrate } from './Celebrate';
import { useTimer } from './Timer';
import { sessionSeconds } from '../../lib/stats';

export function SizeStars({ size }: { size: Assignment['size'] }) {
  const n = size === 'small' ? 1 : size === 'medium' ? 2 : 3;
  return <span className="size-stars" title={`${SIZE_POINTS[size]} stars`}>{'★'.repeat(n)}<span className="dim">{'★'.repeat(3 - n)}</span></span>;
}

export function AssignmentCard({
  a, subject, onOpen,
}: { a: Assignment; subject?: Subject; onOpen: () => void }) {
  const { complete, uncomplete } = useCelebrate();
  const { active, now } = useTimer();
  const [busy, setBusy] = useState(false);
  const [popping, setPopping] = useState(false);
  const u = urgency(a.due_date, a.done);
  const steps = a.assignment_steps || [];
  const stepsDone = steps.filter((s) => s.done).length;
  const running = active?.assignment_id === a.id;

  const toggle = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (busy) return;
    setBusy(true);
    if (a.done) await uncomplete(a);
    else {
      setPopping(true);
      await complete(a, { x: e.clientX, y: e.clientY });
      setPopping(false);
    }
    setBusy(false);
  };

  return (
    <div className={`a-card u-${u} ${a.done ? 'is-done' : ''}`} onClick={onOpen} role="button" tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onOpen()}>
      <div className="a-stripe" style={{ background: subject?.color || '#9aa0b4' }} />
      <div className="a-icon" style={{ background: (subject?.color || '#9aa0b4') + '22' }}>{subject?.icon || '📘'}</div>
      <div className="a-main">
        <div className="a-title">{a.title}</div>
        <div className="a-meta">
          <span className={`due-chip due-${u}`}>{a.done ? 'Done!' : dueLabel(a.due_date)}</span>
          {subject && <span className="muted">{subject.name}</span>}
          <SizeStars size={a.size} />
          {steps.length > 0 && <span className="muted">· {stepsDone}/{steps.length} steps</span>}
          {running && active && <span className="timer-chip">⏱ {fmtClock(sessionSeconds(active, now))}</span>}
        </div>
      </div>
      <button
        className={`check ${a.done ? 'checked' : ''} ${popping ? 'popping' : ''}`}
        onClick={toggle}
        aria-label={a.done ? 'Mark not done' : 'Mark done'}
        disabled={busy}
      >
        <svg viewBox="0 0 24 24" width="26" height="26"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
    </div>
  );
}
