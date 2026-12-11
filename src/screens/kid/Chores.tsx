import { useState } from 'react';
import { useKid } from './KidContext';
import { useCelebrate } from './Celebrate';
import * as api from '../../lib/api';
import type { Chore } from '../../lib/types';
import { ChoreForm } from '../../components/ChoreForm';
import { Photo, PhotoInput } from '../../components/photos';
import { Empty, Ring, Sheet, useAction } from '../../components/ui';
import { allChoresStreak, choreStreak, choresForToday, completionFor, isOnDay, repeatLabel } from '../../lib/chores';
import { addDays, todayStr, weekdayShort } from '../../lib/dates';
import { ChoreTimer, loadRun, newRun, saveRun, type ChoreRun } from './ChoreTimer';

export function Chores() {
  const { kid, chores, completions, reload } = useKid();
  const { completeChore, uncompleteChore } = useCelebrate();
  const { run, busy } = useAction();
  const [edit, setEdit] = useState<Partial<Chore> | null>(null);
  const [photoFor, setPhotoFor] = useState<{ c: Chore; path: string | null } | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [timerRun, setTimerRunState] = useState<ChoreRun | null>(() => loadRun(kid.id));
  const setTimerRun = (r: ChoreRun | null) => { setTimerRunState(r); saveRun(kid.id, r); };
  const timerChore = timerRun ? chores.find((c) => c.id === timerRun.choreId) || null : null;
  const today = todayStr();
  const { daily, weekly, once } = choresForToday(chores, completions, today);
  const doneToday = daily.filter((c) => completionFor(c, completions, today)).length;
  const allStreak = allChoresStreak(chores, completions, today);
  const upcoming = chores.filter((c) => c.active && c.repeat === 'weekdays' && !isOnDay(c, today));

  const tap = (c: Chore, e: React.MouseEvent) => {
    const done = completionFor(c, completions, today);
    if (done) {
      if (done.completed_on !== today && c.repeat === 'weekly') return; // finished earlier this week
      run(() => uncompleteChore(done.id));
      return;
    }
    if (c.timer_minutes) {
      if (timerRun && timerRun.choreId !== c.id && timerChore && !confirm(`Stop the ${timerChore.title} timer and start this one?`)) return;
      if (!timerRun || timerRun.choreId !== c.id) setTimerRun(newRun(c));
      else setTimerRunState({ ...timerRun });
      return;
    }
    if (c.photo_required) { setPhotoFor({ c, path: null }); return; }
    completeChore(c, null, { x: e.clientX, y: e.clientY });
  };

  const timerDone = async (c: Chore) => {
    if (c.photo_required) { setTimerRun(null); setPhotoFor({ c, path: null }); return; }
    await completeChore(c, null);
    setTimerRun(null);
  };

  const isDone = (c: Chore | null) => !!c && !!completionFor(c, completions, today);

  const row = (c: Chore) => {
    const done = completionFor(c, completions, today);
    const st = choreStreak(c, completions, today);
    const mine = c.created_by === 'kid';
    return (
      <div key={c.id} className={`chore-card ${done ? 'is-done' : ''}`}>
        <button className={`chore-check ${done ? 'on' : ''} ${c.timer_minutes && !done ? 'timed' : ''}`} onClick={(e) => tap(c, e)} disabled={busy}
          aria-label={done ? `Undo ${c.title}` : c.timer_minutes ? `Start the ${c.timer_minutes}-minute timer: ${c.title}` : `Done: ${c.title}`}>
          {done ? '✓' : c.timer_minutes ? '▶' : ''}
        </button>
        <span className="chore-icon">{c.icon}</span>
        <div className="grow" onClick={() => mine && setEdit(c)}>
          <div className="chore-title">{c.title}</div>
          <div className="muted small">
            ★ {c.stars} · {repeatLabel(c)}
            {c.timer_minutes ? ` · ⏱️ ${c.timer_minutes} min` : ''}
            {c.photo_required && ' · 📸 photo'}
            {done && c.repeat === 'weekly' && done.completed_on !== today && ` · done ${weekdayShort(done.completed_on)}`}
          </div>
        </div>
        {done?.photo_path && <Photo path={done.photo_path} size={38} alt={c.title} />}
        {st > 1 && <span className="streak-pill small" title={`${st} in a row`}>🔥 {st}</span>}
        {mine && <button className="btn btn-ghost btn-small" onClick={() => setEdit(c)} aria-label="Edit">✏️</button>}
      </div>
    );
  };

  return (
    <div className="screen">
      <div className="hero card chores-hero">
        <div className="hero-text">
          <p className="muted">Today's chores</p>
          <h1>{daily.length === 0 ? 'No daily chores' : doneToday === daily.length ? 'All done! 🌟' : `${daily.length - doneToday} to go`}</h1>
          <div className="hero-stats">
            <span className="streak-pill" title="Days in a row with every chore done">🌟 {allStreak} day{allStreak === 1 ? '' : 's'} all done</span>
          </div>
        </div>
        <Ring value={daily.length ? doneToday / daily.length : 0} size={78} stroke={9}>
          <div className="ring-num">{doneToday}/{daily.length}</div>
          <div className="ring-label">today</div>
        </Ring>
      </div>

      {chores.length === 0 && (
        <Empty emoji="🧹" title="No chores yet">
          <p>Add a chore you want to do, like making your bed. Every time you do it, you earn stars!</p>
        </Empty>
      )}

      {daily.length > 0 && (
        <section className="group">
          <h2 className="group-title">📅 Today <span className="count">{daily.length}</span></h2>
          {daily.map(row)}
        </section>
      )}
      {weekly.length > 0 && (
        <section className="group">
          <h2 className="group-title">🔁 This week <span className="count">{weekly.length}</span></h2>
          <p className="muted small">Do these any day before Sunday ends.</p>
          {weekly.map(row)}
        </section>
      )}
      {once.length > 0 && (
        <section className="group">
          <h2 className="group-title">1️⃣ One-time jobs <span className="count">{once.length}</span></h2>
          {once.map(row)}
        </section>
      )}
      {upcoming.length > 0 && (
        <section className="group">
          <button className="group-title link" onClick={() => setShowAll(!showAll)}>🗓️ Other days <span className="count">{upcoming.length}</span> <span className="muted">{showAll ? '▲' : '▼'}</span></button>
          {showAll && upcoming.map((c) => {
            let next = addDays(today, 1);
            for (let i = 0; i < 7 && !isOnDay(c, next); i++) next = addDays(next, 1);
            return (
              <div key={c.id} className="chore-card later">
                <span className="chore-icon">{c.icon}</span>
                <div className="grow"><div className="chore-title">{c.title}</div><div className="muted small">★ {c.stars} · next on {weekdayShort(next)}</div></div>
              </div>
            );
          })}
        </section>
      )}

      {timerChore && timerRun && !isDone(timerChore) && (
        <ChoreTimer chore={timerChore} run={timerRun} onChange={setTimerRun} onCancel={() => setTimerRun(null)} onFinish={() => timerDone(timerChore)} />
      )}

      <button className="fab" onClick={() => setEdit({})} aria-label="Add chore">+</button>

      <Sheet open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? 'Edit chore' : 'New chore 🧹'}>
        {edit && (
          <ChoreForm initial={edit} isParent={false} busy={busy} showIdeas onCancel={() => setEdit(null)}
            onDelete={edit.id ? () => confirm('Delete this chore?') && run(async () => { await api.deleteChore(edit.id!); setEdit(null); await reload(['chores']); }) : undefined}
            onSave={(c) => run(async () => {
              if (edit.id) await api.updateChore(edit.id, c);
              else await api.addChore(kid.id, c, 'kid');
              setEdit(null); await reload(['chores']);
            }, edit.id ? 'Saved' : 'Chore added! 💪')} />
        )}
      </Sheet>

      <Sheet open={!!photoFor} onClose={() => setPhotoFor(null)} title="📸 Photo time!">
        {photoFor && (
          <div className="form center">
            <p><b>{photoFor.c.icon} {photoFor.c.title}</b> needs a photo. Take a picture to show it's done!</p>
            <PhotoInput folder={kid.id} value={photoFor.path} required label="📷 Take a photo" onChange={(path) => setPhotoFor({ ...photoFor, path })} />
            <div className="form-actions center">
              <button className="btn" onClick={() => setPhotoFor(null)}>Cancel</button>
              <button className="btn btn-done btn-lg" disabled={!photoFor.path || busy} onClick={async (e) => {
                const ok = await completeChore(photoFor.c, photoFor.path, { x: e.clientX, y: e.clientY });
                if (ok) setPhotoFor(null);
              }}>✓ Done!</button>
            </div>
          </div>
        )}
      </Sheet>
    </div>
  );
}
