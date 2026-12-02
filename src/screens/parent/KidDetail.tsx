import { useCallback, useEffect, useMemo, useState } from 'react';
import * as api from '../../lib/api';
import type { Assignment, Kid, LedgerEntry, Subject, TimeSession } from '../../lib/types';
import { Avatar } from '../../avatar/Avatar';
import { StatsView } from '../../components/StatsView';
import { AssignmentForm } from '../../components/AssignmentForm';
import { SubjectManager } from '../../components/SubjectManager';
import { Empty, Sheet, StarCount, useAction } from '../../components/ui';
import { points, secondsForAssignment } from '../../lib/stats';
import { dueLabel, fmtDuration, urgency } from '../../lib/dates';
import { SizeStars } from '../kid/AssignmentCard';

type Tab = 'overview' | 'homework' | 'settings';

export function KidDetail({ kid: initial, onBack }: { kid: Kid; onBack: () => void }) {
  const [kid, setKid] = useState(initial);
  const [tab, setTab] = useState<Tab>('overview');
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [sessions, setSessions] = useState<TimeSession[]>([]);
  const [ledger, setLedger] = useState<LedgerEntry[]>([]);
  const [adding, setAdding] = useState(false);
  const [editA, setEditA] = useState<Assignment | null>(null);
  const [showDone, setShowDone] = useState(false);
  const { run, busy } = useAction();

  const load = useCallback(async () => {
    const [s, a, t, l] = await Promise.all([api.listSubjects(kid.id), api.listAssignments(kid.id), api.listSessions(kid.id), api.listLedger(kid.id)]);
    setSubjects(s); setAssignments(a); setSessions(t); setLedger(l);
  }, [kid.id]);
  useEffect(() => { run(load); }, [load, run]);

  const subj = useMemo(() => new Map(subjects.map((s) => [s.id, s])), [subjects]);
  const { balance, pending } = points(ledger);
  const open = assignments.filter((a) => !a.done);
  const done = assignments.filter((a) => a.done).sort((x, y) => (y.completed_at || '').localeCompare(x.completed_at || ''));

  const row = (a: Assignment) => {
    const s = subj.get(a.subject_id || '');
    const secs = secondsForAssignment(sessions, a.id);
    return (
      <div key={a.id} className={`a-card u-${urgency(a.due_date, a.done)} ${a.done ? 'is-done' : ''}`} onClick={() => setEditA(a)}>
        <div className="a-stripe" style={{ background: s?.color || '#9aa0b4' }} />
        <div className="a-icon" style={{ background: (s?.color || '#9aa0b4') + '22' }}>{s?.icon || '📘'}</div>
        <div className="a-main">
          <div className="a-title">{a.title}</div>
          <div className="a-meta">
            <span className={`due-chip due-${urgency(a.due_date, a.done)}`}>{a.done ? 'Done' : dueLabel(a.due_date)}</span>
            <SizeStars size={a.size} />
            {secs > 0 && <span className="muted">⏱ {fmtDuration(secs)}</span>}
            {a.created_by === 'parent' && <span className="tag">added by you</span>}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="app-bg parent-bg">
      <header className="topbar parent">
        <button className="btn btn-ghost" onClick={onBack}>← Kids</button>
        <div className="brand-small with-avatar"><Avatar config={kid.avatar} size={34} headOnly /> {kid.name}</div>
        <StarCount n={balance} pending={pending} />
      </header>
      <main className="content">
        <div className="screen">
          <div className="tabs">
            <button className={tab === 'overview' ? 'on' : ''} onClick={() => setTab('overview')}>📊 Progress</button>
            <button className={tab === 'homework' ? 'on' : ''} onClick={() => setTab('homework')}>📚 Homework</button>
            <button className={tab === 'settings' ? 'on' : ''} onClick={() => setTab('settings')}>⚙️ Settings</button>
          </div>

          {tab === 'overview' && <StatsView assignments={assignments} sessions={sessions} subjects={subjects} ledger={ledger} />}

          {tab === 'homework' && (
            <>
              <button className="btn btn-primary" onClick={() => setAdding(true)} disabled={!subjects.length}>+ Add assignment for {kid.name}</button>
              {!subjects.length && <p className="muted">Add subjects in the Settings tab first.</p>}
              <h2 className="group-title">To do <span className="count">{open.length}</span></h2>
              {open.length === 0 && <Empty emoji="🏖️" title="Nothing to do right now" />}
              {open.map(row)}
              <button className="group-title link" onClick={() => setShowDone(!showDone)}>✅ Finished <span className="count">{done.length}</span> {showDone ? '▲' : '▼'}</button>
              {showDone && done.slice(0, 50).map(row)}
            </>
          )}

          {tab === 'settings' && <KidSettingsParent kid={kid} setKid={setKid} subjects={subjects} reload={load} onDeleted={onBack} />}
        </div>
      </main>

      <Sheet open={adding} onClose={() => setAdding(false)} title={`New assignment for ${kid.name}`}>
        <AssignmentForm subjects={subjects} busy={busy} onCancel={() => setAdding(false)}
          onSave={(input) => run(async () => { await api.addAssignment(kid.id, input, 'parent'); setAdding(false); await load(); }, 'Added')} />
      </Sheet>

      <Sheet open={!!editA} onClose={() => setEditA(null)} title="Edit assignment">
        {editA && (
          <>
            <AssignmentForm subjects={subjects} initial={editA} busy={busy} onCancel={() => setEditA(null)}
              onSave={(input) => run(async () => {
                const { steps: _s, ...fields } = input; void _s;
                await api.updateAssignment(editA.id, fields); setEditA(null); await load();
              }, 'Saved')} />
            <div className="form-actions" style={{ marginTop: 8 }}>
              {!editA.done && <button className="btn" onClick={() => run(async () => { await api.completeAssignment(editA.id); setEditA(null); await load(); }, 'Marked done (stars waiting for approval)')}>✓ Mark done</button>}
              <button className="btn danger" onClick={() => confirm('Delete this assignment?') && run(async () => { await api.deleteAssignment(editA.id); setEditA(null); await load(); })}>Delete</button>
            </div>
          </>
        )}
      </Sheet>
    </div>
  );
}

function KidSettingsParent({ kid, setKid, subjects, reload, onDeleted }: { kid: Kid; setKid: (k: Kid) => void; subjects: Subject[]; reload: () => Promise<void>; onDeleted: () => void }) {
  const { run, busy } = useAction();
  const [name, setName] = useState(kid.name);
  const [pin, setPin] = useState('');
  const [hasPin, setHasPin] = useState<boolean | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [adj, setAdj] = useState({ amount: 10, reason: '' });

  useEffect(() => { api.hasPin(kid.id).then(setHasPin).catch(() => setHasPin(null)); }, [kid.id]);

  return (
    <>
      <section className="card">
        <h2>Name</h2>
        <div className="row">
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={30} />
          <button className="btn" disabled={busy || !name.trim() || name === kid.name} onClick={() => run(async () => { await api.updateKid(kid.id, { name: name.trim() }); setKid({ ...kid, name: name.trim() }); }, 'Saved')}>Save</button>
        </div>
      </section>

      <section className="card">
        <h2>📚 Subjects</h2>
        <SubjectManager kidId={kid.id} subjects={subjects} onChange={reload} />
      </section>

      <section className="card">
        <h2>🔢 PIN for the family device</h2>
        <p className="muted small">{hasPin ? 'A PIN is set.' : 'No PIN. Anyone can open this profile on the family device.'}</p>
        <div className="row">
          <input inputMode="numeric" maxLength={4} placeholder="New 4-digit PIN" value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} />
          <button className="btn" disabled={pin.length !== 4 || busy} onClick={() => run(async () => { await api.setPin(kid.id, pin); setPin(''); setHasPin(true); }, 'PIN saved')}>Set PIN</button>
          {hasPin && <button className="btn btn-ghost" onClick={() => run(async () => { await api.setPin(kid.id, ''); setHasPin(false); }, 'PIN removed')}>Remove</button>}
        </div>
      </section>

      <section className="card">
        <h2>📱 Own login (for their own device)</h2>
        {kid.login_username ? (
          <p>{kid.name} can sign in with username <b>{kid.login_username}</b> and the password you chose.</p>
        ) : (
          <>
            <p className="muted small">Give {kid.name} a username and password to sign in on their own phone or tablet. No email needed.</p>
            <label className="field"><span>Username</span><input value={username} onChange={(e) => setUsername(e.target.value.toLowerCase())} placeholder="e.g. maya_star" autoCapitalize="off" /></label>
            <label className="field"><span>Password (6+ characters)</span><input type="text" value={password} onChange={(e) => setPassword(e.target.value)} autoCapitalize="off" /></label>
            <button className="btn btn-primary" disabled={busy || !username || password.length < 6} onClick={() => run(async () => {
              await api.createKidLogin(kid.id, username, password);
              setKid({ ...kid, login_username: username.trim().toLowerCase() });
              setPassword('');
            }, 'Login created! Write it down somewhere safe.')}>Create login</button>
          </>
        )}
      </section>

      <section className="card">
        <h2>⭐ Give or take stars</h2>
        <div className="row wrap">
          <input type="number" value={adj.amount} onChange={(e) => setAdj({ ...adj, amount: +e.target.value })} style={{ maxWidth: 100 }} />
          <input placeholder="Reason (e.g. Great report card!)" value={adj.reason} onChange={(e) => setAdj({ ...adj, reason: e.target.value })} />
          <button className="btn" disabled={busy || !adj.amount} onClick={() => run(async () => { await api.adjustPoints(kid.id, adj.amount, adj.reason); setAdj({ amount: 10, reason: '' }); await reload(); }, 'Done')}>Apply</button>
        </div>
        <p className="muted small">Use a negative number to take stars away.</p>
      </section>

      <section className="card">
        <h2 className="err-text">Delete profile</h2>
        <p className="muted small">Deletes {kid.name}'s profile, homework, time log, stars and items. This can't be undone.</p>
        <button className="btn danger" onClick={() => {
          if (prompt(`Type ${kid.name} to delete this profile`) === kid.name) run(async () => { await api.deleteKid(kid.id); onDeleted(); }, 'Profile deleted');
        }}>Delete {kid.name}</button>
      </section>
    </>
  );
}
