import { useState } from 'react';
import { useKid } from './KidContext';
import { AssignmentCard } from './AssignmentCard';
import { Empty } from '../../components/ui';
import type { Assignment, Subject } from '../../lib/types';
import { todayStr } from '../../lib/dates';

export function Subjects({ onOpen, onAdd }: { onOpen: (a: Assignment) => void; onAdd: (subjectId?: string) => void }) {
  const { subjects, assignments } = useKid();
  const [sel, setSel] = useState<Subject | null>(null);
  const today = todayStr();

  if (sel) {
    const list = assignments.filter((a) => a.subject_id === sel.id);
    const open = list.filter((a) => !a.done);
    const done = list.filter((a) => a.done).sort((x, y) => (y.completed_at || '').localeCompare(x.completed_at || ''));
    return (
      <div className="screen">
        <button className="btn btn-ghost back" onClick={() => setSel(null)}>← All subjects</button>
        <div className="subject-hero" style={{ background: `linear-gradient(135deg, ${sel.color}, ${sel.color}bb)` }}>
          <span className="subject-hero-icon">{sel.icon}</span>
          <div>
            <h1>{sel.name}</h1>
            <p>{open.length} to do · {done.length} finished</p>
          </div>
        </div>
        {open.length === 0 && <Empty emoji="🌟" title={`All caught up in ${sel.name}!`} />}
        {open.map((a) => <AssignmentCard key={a.id} a={a} subject={sel} onOpen={() => onOpen(a)} />)}
        {done.length > 0 && (
          <section className="group">
            <h2 className="group-title">✅ Finished</h2>
            {done.slice(0, 15).map((a) => <AssignmentCard key={a.id} a={a} subject={sel} onOpen={() => onOpen(a)} />)}
          </section>
        )}
        <button className="fab" onClick={() => onAdd(sel.id)} aria-label="Add assignment">+</button>
      </div>
    );
  }

  return (
    <div className="screen">
      <h1 className="screen-title">My subjects</h1>
      {subjects.length === 0 && <Empty emoji="📚" title="No subjects yet"><p>Pick your subjects in <b>Settings ⚙️</b>.</p></Empty>}
      <div className="subject-grid">
        {subjects.map((s) => {
          const open = assignments.filter((a) => a.subject_id === s.id && !a.done);
          const late = open.filter((a) => a.due_date < today).length;
          const dueToday = open.filter((a) => a.due_date === today).length;
          return (
            <button key={s.id} className="subject-tile" style={{ background: `linear-gradient(145deg, ${s.color}, ${s.color}cc)` }} onClick={() => setSel(s)}>
              <span className="tile-icon">{s.icon}</span>
              <span className="tile-name">{s.name}</span>
              <span className="tile-count">
                {open.length === 0 ? 'All done ✓' : `${open.length} to do`}
                {late > 0 && <em> · {late} late</em>}
                {dueToday > 0 && <em> · {dueToday} today</em>}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
