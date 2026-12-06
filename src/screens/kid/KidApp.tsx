import { useEffect, useMemo, useRef, useState } from 'react';
import { KidProvider, useKid } from './KidContext';
import { TimerProvider, useTimer } from './Timer';
import { CelebrateProvider, useCelebrate } from './Celebrate';
import { Today } from './Today';
import { Subjects } from './Subjects';
import { Chores } from './Chores';
import { AvatarStudio } from './AvatarStudio';
import { Shop } from './Shop';
import { KidSettings } from './KidSettings';
import { Practice } from './Practice';
import { AssignmentDetail } from './AssignmentDetail';
import { AssignmentForm } from '../../components/AssignmentForm';
import { StatsView } from '../../components/StatsView';
import { Sheet, Wallet, useAction, useToast } from '../../components/ui';
import { Avatar } from '../../avatar/Avatar';
import * as api from '../../lib/api';
import { ITEMS, meetsUnlock, SLOT_FIELD } from '../../avatar/catalog';
import { choresDone, points, sessionSeconds, streaks, totalSeconds } from '../../lib/stats';
import { bgById, ACCENTS } from '../../lib/themes';
import { fmtClock } from '../../lib/dates';
import { bigCelebration, setSoundEnabled, sounds } from '../../lib/fx';
import type { Kid } from '../../lib/types';

type Tab = 'today' | 'subjects' | 'chores' | 'practice' | 'avatar' | 'shop' | 'stats' | 'settings';

export function KidApp({ kid, mode, exit }: { kid: Kid; mode: 'family' | 'own'; exit: () => void }) {
  return (
    <KidProvider initialKid={kid} mode={mode} exit={exit}>
      <TimerProvider>
        <CelebrateProvider>
          <KidShell />
        </CelebrateProvider>
      </TimerProvider>
    </KidProvider>
  );
}

function useBackground() {
  const { kid } = useKid();
  const [photo, setPhoto] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    if (kid.theme.bg === 'photo' && kid.theme.photoPath) api.backgroundUrl(kid.theme.photoPath).then((u) => live && setPhoto(u));
    else setPhoto(null);
    return () => { live = false; };
  }, [kid.theme.bg, kid.theme.photoPath]);
  if (kid.theme.bg === 'photo' && photo) return { background: `center / cover no-repeat url("${photo}")`, dark: true };
  const b = bgById(kid.theme.bg);
  return { background: b.css, dark: !!b.dark };
}

function KidShell() {
  const data = useKid();
  const { kid, assignments, subjects, sessions, ledger, chores, completions, twoWallets, loading, error, reload } = data;
  const { active, now, pause } = useTimer();
  const toast = useToast();
  const { run, busy } = useAction();
  const [tab, setTab] = useState<Tab>('today');
  const [openId, setOpenId] = useState<string | null>(null);
  const [adding, setAdding] = useState<{ subjectId?: string } | null>(null);
  const [unlocked, setUnlocked] = useState<string[]>([]);
  const bg = useBackground();
  const granting = useRef(false);
  const { showing: celebrating } = useCelebrate();
  const showUnlock = unlocked.length > 0 && !celebrating;

  // Unlock party waits until the check-off celebration is closed.
  useEffect(() => {
    if (showUnlock) { bigCelebration(); sounds.fanfare(); }
  }, [showUnlock]);

  useEffect(() => { setSoundEnabled(kid.theme.sound !== false); }, [kid.theme.sound]);

  // Milestone unlocks: hand out items as soon as their goal is reached.
  useEffect(() => {
    if (loading || granting.current) return;
    const progress = {
      tasks: assignments.filter((a) => a.done).length, bestStreak: streaks(assignments).best, hours: totalSeconds(sessions) / 3600,
      chores: choresDone(ledger),
    };
    const newly = ITEMS.filter((i) => i.unlock && !data.owned.has(i.id) && meetsUnlock(i.unlock, progress)).map((i) => i.id);
    if (!newly.length) return;
    granting.current = true;
    api.grantItems(kid.id, newly)
      .then(() => reload(['owned']))
      .then(() => setUnlocked(newly))
      .catch(() => {})
      .finally(() => { granting.current = false; });
  }, [loading, assignments, sessions, ledger, data.owned, kid.id, reload]);

  const openA = useMemo(() => assignments.find((a) => a.id === openId) || null, [assignments, openId]);
  const activeA = active ? assignments.find((a) => a.id === active.assignment_id) : null;
  const wallet = points(ledger, twoWallets);
  const accent = kid.theme.accent || ACCENTS[0];

  const tabs: { id: Tab; label: string; icon: string }[] = [
    { id: 'today', label: 'Homework', icon: '📚' },
    { id: 'chores', label: 'Chores', icon: '🧹' },
    { id: 'practice', label: 'Practice', icon: '🧮' },
    { id: 'avatar', label: 'Avatar', icon: '🧑‍🎤' },
    { id: 'shop', label: 'Shop', icon: '🛍️' },
  ];

  if (error) {
    return (
      <div className="app-bg center-screen" style={{ background: bg.background }}>
        <div className="card center" style={{ maxWidth: 420 }}>
          <h2>Uh oh 😕</h2>
          <p>{error}</p>
          <button className="btn btn-primary" onClick={() => reload()}>Try again</button>
          <button className="btn btn-ghost" onClick={data.exit}>Back</button>
        </div>
      </div>
    );
  }

  return (
    <div className={`app-bg ${bg.dark ? 'bg-dark' : ''}`} style={{ background: bg.background, ['--accent' as string]: accent }}>
      <header className="topbar">
        <button className="topbar-me" onClick={() => setTab('avatar')}>
          <Avatar config={kid.avatar} size={40} headOnly />
          <span>{kid.name}</span>
        </button>
        <div className="topbar-right">
          <button className="pill" onClick={() => setTab('shop')}><Wallet w={wallet} /></button>
          <button className={`icon-btn ${tab === 'settings' ? 'on' : ''}`} onClick={() => setTab('settings')} aria-label="Settings">⚙️</button>
        </div>
      </header>

      {active && (
        <div className="timer-banner" onClick={() => activeA && setOpenId(activeA.id)}>
          <span className="pulse-dot" />
          <span className="grow">⏱ <b>{fmtClock(sessionSeconds(active, now))}</b> · {activeA?.title || 'Homework'}</span>
          <button className="btn btn-small" onClick={(e) => { e.stopPropagation(); run(pause); }} disabled={busy}>⏸ Pause</button>
        </div>
      )}

      <main className="content">
        {loading ? (
          <div className="loading"><div className="spinner" />Loading…</div>
        ) : (
          <>
            {(tab === 'today' || tab === 'subjects' || tab === 'stats') && (
              <div className="seg hw-toggle">
                <button className={tab === 'today' ? 'on' : ''} onClick={() => setTab('today')}>🏠 Today</button>
                <button className={tab === 'subjects' ? 'on' : ''} onClick={() => setTab('subjects')}>📚 Subjects</button>
                <button className={tab === 'stats' ? 'on' : ''} onClick={() => setTab('stats')}>📊 Progress</button>
              </div>
            )}
            {tab === 'today' && <Today onOpen={(a) => setOpenId(a.id)} onAdd={() => setAdding({})} onGoShop={() => setTab('shop')} onGoChores={() => setTab('chores')} />}
            {tab === 'subjects' && <Subjects onOpen={(a) => setOpenId(a.id)} onAdd={(sid) => setAdding({ subjectId: sid })} />}
            {tab === 'chores' && <Chores />}
            {tab === 'practice' && <Practice />}
            {tab === 'avatar' && <AvatarStudio />}
            {tab === 'shop' && <Shop />}
            {tab === 'stats' && (
              <div className="screen">
                <h1 className="screen-title">My progress</h1>
                <StatsView assignments={assignments} sessions={sessions} subjects={subjects} ledger={ledger} chores={chores} completions={completions} />
              </div>
            )}
            {tab === 'settings' && <KidSettings onGoShop={() => setTab('shop')} />}
          </>
        )}
      </main>

      <nav className="tabbar">
        {tabs.map((t) => (
          <button key={t.id} className={tab === t.id || (t.id === 'today' && (tab === 'subjects' || tab === 'stats')) ? 'on' : ''} onClick={() => { setTab(t.id); window.scrollTo({ top: 0 }); }}>
            <span className="tab-icon">{t.icon}</span>
            <span className="tab-label">{t.label}</span>
          </button>
        ))}
      </nav>

      {openA && <AssignmentDetail a={openA} onClose={() => setOpenId(null)} />}

      <Sheet open={!!adding} onClose={() => setAdding(null)} title="New assignment ✏️">
        {adding && (
          <AssignmentForm
            subjects={subjects} defaultSubject={adding.subjectId} busy={busy}
            onCancel={() => setAdding(null)}
            onSave={(input) => run(async () => {
              await api.addAssignment(kid.id, input, 'kid');
              await reload(['assignments']);
              setAdding(null);
              sounds.tap();
              toast('Added! You got this 💪', 'ok');
            })}
          />
        )}
      </Sheet>

      <Sheet open={showUnlock} onClose={() => setUnlocked([])} title="🏆 New stuff unlocked!">
        <div className="center">
          <p>You worked hard and unlocked:</p>
          <div className="unlock-row">
            {unlocked.map((id) => {
              const it = ITEMS.find((i) => i.id === id)!;
              return (
                <div key={id} className="unlock-item">
                  <Avatar config={{ ...kid.avatar, [SLOT_FIELD[it.slot]]: it.value }} size={90} headOnly={['hat', 'glasses', 'eyes', 'hair', 'mouth', 'brows', 'earrings'].includes(it.slot)} />
                  <b>{it.name}</b>
                </div>
              );
            })}
          </div>
          <button className="btn btn-primary btn-lg" onClick={() => { setUnlocked([]); setTab('avatar'); }}>Try it on!</button>
        </div>
      </Sheet>
    </div>
  );
}
