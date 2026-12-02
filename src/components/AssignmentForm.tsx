import { useState } from 'react';
import type { Assignment, Size, Subject } from '../lib/types';
import { SIZE_LABEL, SIZE_POINTS } from '../lib/types';
import { addDays, todayStr } from '../lib/dates';
import type { AssignmentInput } from '../lib/api';

export function AssignmentForm({
  subjects, initial, defaultSubject, onSave, onCancel, busy,
}: {
  subjects: Subject[];
  initial?: Assignment;
  defaultSubject?: string;
  onSave: (input: AssignmentInput) => void;
  onCancel: () => void;
  busy?: boolean;
}) {
  const today = todayStr();
  const [title, setTitle] = useState(initial?.title || '');
  const [subjectId, setSubjectId] = useState<string | null>(initial?.subject_id ?? defaultSubject ?? subjects[0]?.id ?? null);
  const [due, setDue] = useState(initial?.due_date || addDays(today, 1));
  const [size, setSize] = useState<Size>(initial?.size || 'medium');
  const [notes, setNotes] = useState(initial?.notes || '');
  const [steps, setSteps] = useState<string[]>([]);
  const [stepText, setStepText] = useState('');

  const quickDates = [
    { label: 'Today', v: today },
    { label: 'Tomorrow', v: addDays(today, 1) },
    { label: 'In 2 days', v: addDays(today, 2) },
    { label: 'Next week', v: addDays(today, 7) },
  ];

  const addStep = () => {
    if (!stepText.trim()) return;
    setSteps([...steps, stepText.trim()]);
    setStepText('');
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const allSteps = stepText.trim() ? [...steps, stepText.trim()] : steps;
    onSave({ title: title.trim(), subject_id: subjectId, due_date: due, size, notes, steps: allSteps });
  };

  return (
    <form onSubmit={submit} className="form">
      <label className="field">
        <span>What's the assignment?</span>
        <input autoFocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Math worksheet p. 42" maxLength={120} required />
      </label>

      <div className="field">
        <span>Subject</span>
        <div className="chip-row">
          {subjects.map((s) => (
            <button type="button" key={s.id} className={`chip ${subjectId === s.id ? 'chip-on' : ''}`}
              style={subjectId === s.id ? { background: s.color, borderColor: s.color, color: '#fff' } : { borderColor: s.color + '66' }}
              onClick={() => setSubjectId(s.id)}>
              {s.icon} {s.name}
            </button>
          ))}
          {subjects.length === 0 && <span className="muted">Add subjects in Settings first.</span>}
        </div>
      </div>

      <div className="field">
        <span>Due date</span>
        <div className="chip-row">
          {quickDates.map((q) => (
            <button type="button" key={q.label} className={`chip ${due === q.v ? 'chip-on' : ''}`} onClick={() => setDue(q.v)}>{q.label}</button>
          ))}
          <input type="date" value={due} onChange={(e) => e.target.value && setDue(e.target.value)} className="date-input" />
        </div>
      </div>

      <div className="field">
        <span>How big is it?</span>
        <div className="size-pick">
          {(['small', 'medium', 'big'] as Size[]).map((s) => (
            <button type="button" key={s} className={`size-opt ${size === s ? 'on' : ''}`} onClick={() => setSize(s)}>
              <span className="size-emoji">{s === 'small' ? '🐭' : s === 'medium' ? '🐶' : '🐘'}</span>
              <b>{SIZE_LABEL[s]}</b>
              <small>+{SIZE_POINTS[s]} ★</small>
            </button>
          ))}
        </div>
      </div>

      {!initial && (
        <div className="field">
          <span>Break it into steps <em className="muted">(optional, great for big projects)</em></span>
          {steps.map((s, i) => (
            <div key={i} className="step-preview">
              <span>{i + 1}. {s}</span>
              <button type="button" className="icon-btn" onClick={() => setSteps(steps.filter((_, j) => j !== i))}>✕</button>
            </div>
          ))}
          <div className="row">
            <input value={stepText} onChange={(e) => setStepText(e.target.value)} placeholder="Add a step…"
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addStep(); } }} />
            <button type="button" className="btn" onClick={addStep}>Add</button>
          </div>
        </div>
      )}

      <label className="field">
        <span>Notes <em className="muted">(optional)</em></span>
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} placeholder="Pages, links, reminders…" />
      </label>

      <div className="form-actions">
        <button type="button" className="btn" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={busy || !title.trim()}>{initial ? 'Save' : 'Add assignment'}</button>
      </div>
    </form>
  );
}
