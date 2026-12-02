import { useState } from 'react';
import * as api from '../lib/api';
import type { Subject } from '../lib/types';
import { SUBJECT_COLORS, SUBJECT_ICONS, SUBJECT_PRESETS } from '../lib/subjects';
import { useAction } from './ui';

export function SubjectManager({ kidId, subjects, onChange }: { kidId: string; subjects: Subject[]; onChange: () => Promise<void> }) {
  const { run, busy } = useAction();
  const [editing, setEditing] = useState<Subject | null>(null);
  const [custom, setCustom] = useState({ name: '', icon: '⭐', color: SUBJECT_COLORS[0] });
  const have = new Set(subjects.map((s) => s.name.toLowerCase()));

  const togglePreset = (p: (typeof SUBJECT_PRESETS)[number]) => {
    const existing = subjects.find((s) => s.name.toLowerCase() === p.name.toLowerCase());
    run(async () => {
      if (existing) {
        if (!confirm(`Remove ${p.name}? Its assignments will be deleted too.`)) return;
        await api.deleteSubject(existing.id);
      } else await api.addSubject(kidId, p, subjects.length);
      await onChange();
    });
  };

  const move = (i: number, dir: -1 | 1) => run(async () => {
    const list = [...subjects];
    const j = i + dir;
    if (j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]];
    await Promise.all(list.map((s, k) => (s.sort_order !== k ? api.updateSubject(s.id, { sort_order: k }) : null)));
    await onChange();
  });

  return (
    <div className="subject-manager">
      <p className="muted small">Tap to add or remove subjects:</p>
      <div className="chip-row">
        {SUBJECT_PRESETS.map((p) => {
          const on = have.has(p.name.toLowerCase());
          return (
            <button key={p.name} disabled={busy} className={`chip ${on ? 'chip-on' : ''}`}
              style={on ? { background: p.color, borderColor: p.color, color: '#fff' } : undefined}
              onClick={() => togglePreset(p)}>
              {p.icon} {p.name} {on ? '✓' : '+'}
            </button>
          );
        })}
      </div>

      {subjects.length > 0 && (
        <>
          <p className="muted small" style={{ marginTop: 16 }}>Your subjects (tap ✏️ to change color or icon):</p>
          <ul className="subject-list">
            {subjects.map((s, i) => (
              <li key={s.id}>
                <span className="subj-dot" style={{ background: s.color }}>{s.icon}</span>
                <span className="grow">{s.name}</span>
                <button className="icon-btn small" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up">▲</button>
                <button className="icon-btn small" onClick={() => move(i, 1)} disabled={i === subjects.length - 1} aria-label="Move down">▼</button>
                <button className="icon-btn small" onClick={() => setEditing(s)} aria-label="Edit">✏️</button>
              </li>
            ))}
          </ul>
        </>
      )}

      {editing && (
        <div className="card inset">
          <label className="field"><span>Name</span><input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></label>
          <div className="field"><span>Icon</span><div className="icon-pick">{SUBJECT_ICONS.map((ic) => <button key={ic} className={editing.icon === ic ? 'on' : ''} onClick={() => setEditing({ ...editing, icon: ic })}>{ic}</button>)}</div></div>
          <div className="field"><span>Color</span><div className="swatches">{SUBJECT_COLORS.map((c) => <button key={c} className={`swatch ${editing.color === c ? 'on' : ''}`} style={{ background: c }} onClick={() => setEditing({ ...editing, color: c })} />)}</div></div>
          <div className="form-actions">
            <button className="btn danger" onClick={() => confirm(`Delete ${editing.name} and its assignments?`) && run(async () => { await api.deleteSubject(editing.id); setEditing(null); await onChange(); })}>Delete</button>
            <button className="btn" onClick={() => setEditing(null)}>Cancel</button>
            <button className="btn btn-primary" onClick={() => run(async () => {
              await api.updateSubject(editing.id, { name: editing.name.trim() || editing.name, icon: editing.icon, color: editing.color });
              setEditing(null); await onChange();
            })}>Save</button>
          </div>
        </div>
      )}

      <details className="custom-subject">
        <summary>+ Add a different subject</summary>
        <div className="card inset">
          <label className="field"><span>Name</span><input value={custom.name} onChange={(e) => setCustom({ ...custom, name: e.target.value })} placeholder="e.g. Robotics" /></label>
          <div className="field"><span>Icon</span><div className="icon-pick">{SUBJECT_ICONS.map((ic) => <button key={ic} className={custom.icon === ic ? 'on' : ''} onClick={() => setCustom({ ...custom, icon: ic })}>{ic}</button>)}</div></div>
          <div className="field"><span>Color</span><div className="swatches">{SUBJECT_COLORS.map((c) => <button key={c} className={`swatch ${custom.color === c ? 'on' : ''}`} style={{ background: c }} onClick={() => setCustom({ ...custom, color: c })} />)}</div></div>
          <button className="btn btn-primary" disabled={!custom.name.trim() || busy} onClick={() => run(async () => {
            await api.addSubject(kidId, { ...custom, name: custom.name.trim() }, subjects.length);
            setCustom({ name: '', icon: '⭐', color: SUBJECT_COLORS[0] });
            await onChange();
          }, 'Subject added')}>Add subject</button>
        </div>
      </details>
    </div>
  );
}
