import { useCallback, useEffect, useMemo, useState } from 'react';
import * as api from '../../lib/api';
import type { Assignment, Chore, ChoreCompletion, Kid, LedgerEntry, Redemption, Reward, Subject, TimeSession } from '../../lib/types';
import { ChoreForm } from '../../components/ChoreForm';
import { PurchaseHistory, StarHistory, sourceOf } from '../../components/History';
import { PracticeParent } from '../../components/PracticeReview';
import { LEVELS } from '../../practice/levels';
import { Photo } from '../../components/photos';
import { choreStreak, completionFor, isOnDay, repeatLabel } from '../../lib/chores';
import { resolveWishes } from '../../lib/wish';
import { ProgressBar } from '../../components/ui';
import { Avatar } from '../../avatar/Avatar';
import { StatsView } from '../../components/StatsView';
import { AssignmentForm } from '../../components/AssignmentForm';
import { SubjectManager } from '../../components/SubjectManager';
import { Empty, Sheet, Wallet, cur, useAction } from '../../components/ui';
import { points, secondsForAssignment } from '../../lib/stats';
import { dueLabel, fmtDuration, todayStr, urgency } from '../../lib/dates';
import { SizeStars } from '../kid/AssignmentCard';

type Tab = 'overview' | 'homework' | 'chores' | 'practice' | 'history' | 'settings';

export function KidDetail({ kid: initial, names, twoWallets, onBack }: { kid: Kid; names: Record<string, string>; twoWallets: boolean; onBack: () => void }) {
  const [kid, setKid] = useState(initial);
  const [tab, setTab] = useState<Tab>('overview');
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [sessions, setSessions] = useState<TimeSession[]>([]);
  const [ledger, setLedger] = useState<LedgerEntry[]>([]);
  const [chores, setChores] = useState<Chore[]>([]);
  const [comps, setComps] = useState<ChoreCompletion[]>([]);
  const [redemptions, setRedemptions] = useState<Redemption[]>([]);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [editChore, setEditChore] = useState<Partial<Chore> | null>(null);
  const [adjust, setAdjust] = useState<{ e: LedgerEntry; amount: number; reason: string } | null>(null);
  const [adding, setAdding] = useState(false);
  const [editA, setEditA] = useState<Assignment | null>(null);
  const [showDone, setShowDone] = useState(false);
  const { run, busy } = useAction();

  const load = useCallback(async () => {
    const [s, a, t, l, c, cc, r, rw] = await Promise.all([
      api.listSubjects(kid.id), api.listAssignments(kid.id), api.listSessions(kid.id), api.listLedger(kid.id),
      api.listChores(kid.id), api.listChoreCompletions(kid.id), api.listRedemptions(kid.id), api.listRewards(),
    ]);
    setSubjects(s); setAssignments(a); setSessions(t); setLedger(l); setChores(c); setComps(cc); setRedemptions(r); setRewards(rw);
  }, [kid.id]);
  useEffect(() => { run(load); }, [load, run]);

  const subj = useMemo(() => new Map(subjects.map((s) => [s.id, s])), [subjects]);
  const wallet = points(ledger, twoWallets);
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
        <Wallet w={wallet} />
      </header>
      <main className="content">
        <div className="screen">
          <div className="tabs">
            <button className={tab === 'overview' ? 'on' : ''} onClick={() => setTab('overview')}>📊 Progress</button>
            <button className={tab === 'homework' ? 'on' : ''} onClick={() => setTab('homework')}>📚 Homework</button>
            <button className={tab === 'chores' ? 'on' : ''} onClick={() => setTab('chores')}>🧹 Chores</button>
            <button className={tab === 'practice' ? 'on' : ''} onClick={() => setTab('practice')}>🧮 Practice</button>
            <button className={tab === 'history' ? 'on' : ''} onClick={() => setTab('history')}>🧾 History</button>
            <button className={tab === 'settings' ? 'on' : ''} onClick={() => setTab('settings')}>⚙️ Settings</button>
          </div>

          {tab === 'overview' && <StatsView assignments={assignments} sessions={sessions} subjects={subjects} ledger={ledger} chores={chores} completions={comps} />}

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

          {tab === 'chores' && (
            <>
              <button className="btn btn-primary" onClick={() => setEditChore({})}>+ Add a chore for {kid.name}</button>
              {chores.length === 0 && <Empty emoji="🧹" title="No chores yet"><p>Add chores like "Make my bed" or "Feed the dog". They can repeat every day, on certain days, or once a week.</p></Empty>}
              {chores.length > 0 && <h2 className="group-title">All chores <span className="count">{chores.length}</span></h2>}
              {chores.map((c) => {
                const done = completionFor(c, comps);
                const on = isOnDay(c, todayStr());
                const st = choreStreak(c, comps);
                return (
                  <div key={c.id} className={`chore-row card ${c.active ? '' : 'inactive'}`} onClick={() => setEditChore(c)}>
                    <span className="chore-icon">{c.icon}</span>
                    <div className="grow">
                      <b>{c.title}</b>
                      <div className="muted small">
                        {repeatLabel(c)} · ★ {c.stars}{c.photo_required ? ' · 📸 photo' : ''}{c.timer_minutes ? ` · ⏱️ ${c.timer_minutes} min` : ''}{c.created_by === 'kid' ? ` · added by ${kid.name}` : ''}{!c.active ? ' · paused' : ''}
                      </div>
                    </div>
                    {st > 1 && <span className="streak-pill small">🔥 {st}</span>}
                    {done ? <span className="tag tag-approved">✓ {c.repeat === 'weekly' ? 'this week' : c.repeat === 'once' ? 'done' : 'today'}</span>
                      : on ? <span className="tag">to do</span> : <span className="muted small">not today</span>}
                    {done?.photo_path && <Photo path={done.photo_path} size={40} alt={c.title} />}
                  </div>
                );
              })}
            </>
          )}

          {tab === 'history' && (
            <>
              <section className="card">
                <h2>💖 Wish list</h2>
                {(() => {
                  const ws = resolveWishes(kid.theme, rewards);
                  if (!ws.length) return <p className="muted">{kid.name} hasn't picked any wishes yet.</p>;
                  return ws.map((w, i) => (
                    <div key={w.id} className="wish-row">
                      <span className="hist-icon">{i === 0 ? '⭐' : w.emoji}</span>
                      <div className="grow">
                        <div className="row-between"><b>{w.name}</b><span className="muted small">{Math.min(w.kind === 'reward' ? wallet.bucks : wallet.stars, w.cost)}/{w.cost} {cur(twoWallets, w.kind === 'reward' ? 'bucks' : 'stars')}</span></div>
                        <ProgressBar value={w.cost ? (w.kind === 'reward' ? wallet.bucks : wallet.stars) / w.cost : 1} color="var(--gold)" />
                      </div>
                    </div>
                  ));
                })()}
              </section>
              <section className="card">
                <h2>🛍️ Purchases</h2>
                <PurchaseHistory ledger={ledger} redemptions={redemptions} names={names} two={twoWallets} />
              </section>
              <section className="card">
                <h2>⭐ Star history</h2>
                <p className="muted small">Tap ✏️ on an approved task to add or take away stars. It shows as its own line.</p>
                <StarHistory ledger={ledger} names={names}
                  onAdjust={(e) => setAdjust({ e, amount: 0, reason: '' })} />
              </section>
            </>
          )}

          {tab === 'practice' && <PracticeParent kid={kid} onLevel={() => setTab('settings')} />}
          {tab === 'settings' && <KidSettingsParent kid={kid} setKid={setKid} subjects={subjects} reload={load} onDeleted={onBack} />}
        </div>
      </main>

      <Sheet open={!!editChore} onClose={() => setEditChore(null)} title={editChore?.id ? 'Edit chore' : `New chore for ${kid.name}`}>
        {editChore && (
          <ChoreForm initial={editChore} isParent busy={busy} showIdeas onCancel={() => setEditChore(null)}
            onDelete={editChore.id ? () => confirm('Delete this chore? Its history stays in the star log.') && run(async () => { await api.deleteChore(editChore.id!); setEditChore(null); await load(); }, 'Chore deleted') : undefined}
            onSave={(c) => run(async () => {
              if (editChore.id) await api.updateChore(editChore.id, c);
              else await api.addChore(kid.id, c, 'parent');
              setEditChore(null); await load();
            }, 'Chore saved')} />
        )}
      </Sheet>

      <Sheet open={!!adjust} onClose={() => setAdjust(null)} title="Adjust stars">
        {adjust && (
          <div className="form">
            <p>{adjust.e.reason} <span className="muted">(+{adjust.e.amount} ★)</span></p>
            <label className="field"><span>Add or take away</span>
              <div className="row">
                <button className="btn btn-small" onClick={() => setAdjust({ ...adjust, amount: adjust.amount - 1 })}>−</button>
                <input type="number" value={adjust.amount} onChange={(ev) => setAdjust({ ...adjust, amount: Math.round(+ev.target.value) })} style={{ maxWidth: 90, textAlign: 'center' }} />
                <button className="btn btn-small" onClick={() => setAdjust({ ...adjust, amount: adjust.amount + 1 })}>+</button>
              </div>
            </label>
            <label className="field"><span>Why? <em className="muted">({kid.name} will see it)</em></span>
              <input value={adjust.reason} onChange={(ev) => setAdjust({ ...adjust, reason: ev.target.value })} placeholder="e.g. Extra effort on this one!" maxLength={100} />
            </label>
            <div className="form-actions">
              <button className="btn" onClick={() => setAdjust(null)}>Cancel</button>
              <button className="btn btn-primary" disabled={busy || !adjust.amount} onClick={() => run(async () => {
                const src = sourceOf(adjust.e);
                const what = adjust.e.reason.replace(/^(Finished|Chore): /, '');
                await api.adjustTaskPoints(kid.id, adjust.amount, adjust.reason.trim() || `Adjusted: ${what}`,
                  src === 'chore' ? { chore: adjust.e.chore_id || undefined } : { assignment: adjust.e.assignment_id || undefined });
                setAdjust(null); await load();
              }, 'Stars adjusted')}>{adjust.amount >= 0 ? `Add ${adjust.amount}` : `Take away ${-adjust.amount}`} ★</button>
            </div>
          </div>
        )}
      </Sheet>

      <Sheet open={adding} onClose={() => setAdding(false)} title={`New assignment for ${kid.name}`}>
        <AssignmentForm subjects={subjects} busy={busy} onCancel={() => setAdding(false)}
          onSave={(input) => run(async () => { await api.addAssignment(kid.id, input, 'parent'); setAdding(false); await load(); }, 'Added')} />
      </Sheet>

      <Sheet open={!!editA} onClose={() => setEditA(null)} title="Edit assignment">
        {editA && (
          <>
            {editA.photo_path && <div className="field"><span>📸 Photo from {kid.name}</span><Photo path={editA.photo_path} size={120} alt={editA.title} /></div>}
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
        <h2>🧮 Math practice level</h2>
        <p className="muted small">{kid.name} only sees practice for this level.</p>
        <div className="level-pick">
          {[{ id: null as string | null, name: 'Off', emoji: '⏸️' }, ...LEVELS].map((l) => (
            <button key={l.id ?? 'off'} className={`repeat-opt ${(kid.math_level ?? null) === l.id ? 'on' : ''}`} disabled={busy}
              onClick={() => run(async () => { await api.setMathLevel(kid.id, l.id); setKid({ ...kid, math_level: l.id }); }, l.id ? `Math level: ${l.name}` : 'Practice turned off')}>
              <b>{l.emoji} {l.name}</b>
              {'topics' in l && <small>{l.topics.map((t) => t.name).join(', ')}</small>}
            </button>
          ))}
        </div>
      </section>

      <section className="card">
        <h2>🇮🇱 Hebrew</h2>
        <label className="toggle"><input type="checkbox" checked={!!kid.hebrew} disabled={busy}
          onChange={(e) => { const on = e.target.checked; run(async () => { await api.setKidHebrew(kid.id, { hebrew: on }); setKid({ ...kid, hebrew: on }); }, on ? 'Hebrew turned on' : 'Hebrew turned off'); }} />
          <span>Hebrew practice for {kid.name}</span></label>
        {kid.hebrew && (
          <label className="toggle"><input type="checkbox" checked={kid.hebrew_translit !== false} disabled={busy}
            onChange={(e) => { const on = e.target.checked; run(async () => { await api.setKidHebrew(kid.id, { hebrew_translit: on }); setKid({ ...kid, hebrew_translit: on }); }, 'Saved'); }} />
            <span>Show sound-it-out spelling (e.g. כֶּלֶב “KE-lev”)</span></label>
        )}
        <p className="muted small">Colors, numbers, animals, home, food, body &amp; clothes, family &amp; greetings and the aleph-bet, each with Easy, Medium and Hard. Record your own voice in Account → 🎙️ Hebrew voices.</p>
      </section>

      <section className="card">
        <h2>🔑 Keywords</h2>
        <label className="toggle"><input type="checkbox" checked={!!kid.keywords} disabled={busy}
          onChange={(e) => { const on = e.target.checked; run(async () => { await api.setKidHebrew(kid.id, { keywords: on }); setKid({ ...kid, keywords: on }); }, on ? 'Keywords turned on' : 'Keywords turned off'); }} />
          <span>Keywords (Hebrew vocabulary lists) for {kid.name}</span></label>
        <p className="muted small">Multiple-choice quizzes on school word lists: see the Hebrew and pick the English, or the other way around. Every word right on the first try earns +5 ★, once a day. {kid.name} can practice as many times as she likes. Each quiz shows up in Approvals with its score.</p>
      </section>

      <section className="card">
        <h2>🤝 Social skills</h2>
        <label className="toggle"><input type="checkbox" checked={!!kid.social} disabled={busy}
          onChange={(e) => { const on = e.target.checked; run(async () => { await api.setKidHebrew(kid.id, { social: on }); setKid({ ...kid, social: on }); }, on ? 'Social skills turned on' : 'Social skills turned off'); }} />
          <span>Social skills practice for {kid.name}</span></label>
        <p className="muted small">8 units, from reading faces to friendships and group work, each with a lesson and Easy, Medium and Hard quizzes. Picture scenes, mostly from a girl’s point of view, with lots of sibling situations. Typed answers show up in the 🧮 Practice tab for you to read.</p>
      </section>

      <section className="card">
        <h2>🎨 Drawing</h2>
        <label className="toggle"><input type="checkbox" checked={!!kid.drawing} disabled={busy}
          onChange={(e) => { const on = e.target.checked; run(async () => { await api.setKidHebrew(kid.id, { drawing: on }); setKid({ ...kid, drawing: on }); }, on ? 'Drawing turned on' : 'Drawing turned off'); }} />
          <span>Drawing lessons for {kid.name}</span></label>
        <p className="muted small">21 step-by-step drawing lessons (Easy for ages 5+, Medium 7+, Hard 9+), plus free drawing and a gallery. The first time a lesson is finished it wins a medal (+10 / +15 / +25). You’ll see each drawing when you approve its stars, and all of them in the 🧮 Practice tab.</p>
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
