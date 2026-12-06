import { useMemo, useState } from 'react';
import { useKid } from './KidContext';
import { AssignmentCard } from './AssignmentCard';
import { Avatar } from '../../avatar/Avatar';
import { addDays, daysBetween, todayStr } from '../../lib/dates';
import { points, streaks } from '../../lib/stats';
import { Empty, ProgressBar, Ring, Wallet, cur } from '../../components/ui';
import type { Assignment } from '../../lib/types';
import { resolveWishes } from '../../lib/wish';
import { choresForToday, completionFor } from '../../lib/chores';
import { Photo } from '../../components/photos';

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export function Today({ onOpen, onAdd, onGoShop, onGoChores }: { onOpen: (a: Assignment) => void; onAdd: () => void; onGoShop: () => void; onGoChores: () => void }) {
  const { kid, assignments, subjects, ledger, rewards, owned, chores, completions, twoWallets } = useKid();
  const [showDone, setShowDone] = useState(false);
  const today = todayStr();
  const subj = useMemo(() => new Map(subjects.map((s) => [s.id, s])), [subjects]);
  const wallet = points(ledger, twoWallets);
  const { current: streak } = streaks(assignments);

  const open = assignments.filter((a) => !a.done);
  const groups: { key: string; title: string; items: Assignment[] }[] = [
    { key: 'late', title: '⏰ Catch up', items: open.filter((a) => a.due_date < today) },
    { key: 'today', title: '📌 Due today', items: open.filter((a) => a.due_date === today) },
    { key: 'tomorrow', title: '🌙 Due tomorrow', items: open.filter((a) => a.due_date === addDays(today, 1)) },
    { key: 'week', title: '📅 This week', items: open.filter((a) => { const d = daysBetween(today, a.due_date); return d >= 2 && d <= 7; }) },
    { key: 'later', title: '🔭 Coming up later', items: open.filter((a) => daysBetween(today, a.due_date) > 7) },
  ];
  const recentDone = assignments
    .filter((a) => a.done && a.completed_on && daysBetween(a.completed_on, today) <= 3)
    .sort((x, y) => (y.completed_at || '').localeCompare(x.completed_at || ''));

  // Today's progress: everything due today or earlier, plus anything finished today.
  const doneToday = assignments.filter((a) => a.done && a.completed_on === today).length;
  const leftToday = open.filter((a) => a.due_date <= today).length;
  const totalToday = doneToday + leftToday;
  const wishes = resolveWishes(kid.theme, rewards, owned);
  const goal = wishes[0];
  const gw = goal?.kind === 'reward' ? 'bucks' : 'stars';
  const have = gw === 'bucks' ? wallet.bucks : wallet.stars;
  const { daily: choresToday } = choresForToday(chores, completions, today);
  const choresDoneToday = choresToday.filter((c) => completionFor(c, completions, today)).length;

  return (
    <div className="screen">
      <div className="hero card">
        <div className="hero-avatar"><Avatar config={kid.avatar} size={96} /></div>
        <div className="hero-text">
          <p className="muted">{greeting()},</p>
          <h1>{kid.name}!</h1>
          <div className="hero-stats">
            <Wallet w={wallet} />
            <span className="streak-pill" title="Days in a row with homework finished (weekends don't count against you)">🔥 {streak}</span>
          </div>
        </div>
        <Ring value={totalToday ? doneToday / totalToday : 0} size={78} stroke={9}>
          <div className="ring-num">{doneToday}/{totalToday}</div>
          <div className="ring-label">today</div>
        </Ring>
      </div>

      {goal && (
        <button className="goal card" onClick={onGoShop}>
          {goal.photo ? <Photo path={goal.photo} size={44} alt={goal.name} /> : <span className="goal-emoji">{goal.emoji}</span>}
          <div className="goal-main">
            <div className="row-between"><b>💖 Top wish: {goal.name}</b><span className="muted">{Math.min(have, goal.cost)}/{goal.cost} {cur(twoWallets, gw)}</span></div>
            <ProgressBar value={goal.cost ? have / goal.cost : 1} color="var(--gold)" />
            {have >= goal.cost && <small className="ok-text">You have enough! Tap to get it 🎉</small>}
          </div>
        </button>
      )}

      {choresToday.length > 0 && (
        <button className="chores-mini card" onClick={onGoChores}>
          <span className="goal-emoji">🧹</span>
          <div className="goal-main">
            <div className="row-between"><b>Today's chores</b><span className="muted">{choresDoneToday}/{choresToday.length}</span></div>
            <ProgressBar value={choresDoneToday / choresToday.length} color="#3fae5a" />
            <small className="muted">{choresDoneToday === choresToday.length ? 'All done! 🌟' : choresToday.filter((c) => !completionFor(c, completions, today)).slice(0, 3).map((c) => `${c.icon} ${c.title}`).join(' · ')}</small>
          </div>
        </button>
      )}

      {subjects.length === 0 && (
        <Empty emoji="🎒" title="Let's set up your subjects!">
          <p>Go to <b>Settings ⚙️</b> and pick the subjects you have at school.</p>
        </Empty>
      )}

      {subjects.length > 0 && open.length === 0 && (
        <Empty emoji="🏖️" title="No homework right now!">
          <p>Got something new? Tap the <b>+</b> button to add it.</p>
        </Empty>
      )}

      {groups.filter((g) => g.items.length).map((g) => (
        <section key={g.key} className={`group group-${g.key}`}>
          <h2 className="group-title">{g.title} <span className="count">{g.items.length}</span></h2>
          {g.items.map((a) => <AssignmentCard key={a.id} a={a} subject={subj.get(a.subject_id || '')} onOpen={() => onOpen(a)} />)}
        </section>
      ))}

      {recentDone.length > 0 && (
        <section className="group">
          <button className="group-title link" onClick={() => setShowDone(!showDone)}>
            ✅ Recently finished <span className="count">{recentDone.length}</span> <span className="muted">{showDone ? '▲' : '▼'}</span>
          </button>
          {showDone && recentDone.map((a) => <AssignmentCard key={a.id} a={a} subject={subj.get(a.subject_id || '')} onOpen={() => onOpen(a)} />)}
        </section>
      )}

      {subjects.length > 0 && <button className="fab" onClick={onAdd} aria-label="Add assignment">+</button>}
    </div>
  );
}
