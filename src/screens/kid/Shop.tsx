import { useMemo, useState } from 'react';
import { useKid } from './KidContext';
import * as api from '../../lib/api';
import { ITEMS, itemById, meetsUnlock, unlockText, SLOT_FIELD, type Item, type Progress } from '../../avatar/catalog';
import { Avatar } from '../../avatar/Avatar';
import { withDefaults } from '../../avatar/types';
import { BACKGROUNDS, bgById, bgItemId } from '../../lib/themes';
import { points, streaks, totalSeconds } from '../../lib/stats';
import { ProgressBar, Sheet, StarCount, useAction, Empty } from '../../components/ui';
import { burst, sounds } from '../../lib/fx';
import type { Reward } from '../../lib/types';

export const SLOT_EMOJI: Record<string, string> = {
  hair: '💇', top: '👕', bottom: '👖', shoes: '👟', hat: '🎩', glasses: '🕶️', earrings: '💎', necklace: '📿',
  bracelet: '⌚', back: '🦋', pet: '🐾', eyes: '👀', mouth: '😄', brows: '🤨',
};

export function goalInfo(goal: string | undefined, rewards: Reward[]) {
  if (!goal) return null;
  if (goal.startsWith('reward:')) {
    const r = rewards.find((x) => x.id === goal.slice(7));
    return r ? { name: r.title, emoji: r.emoji, cost: r.cost } : null;
  }
  if (goal.startsWith('bg:')) {
    const b = bgById(goal.slice(3));
    return { name: b.name + ' background', emoji: '🖼️', cost: b.price };
  }
  const it = itemById(goal);
  return it && !it.unlock ? { name: it.name, emoji: SLOT_EMOJI[it.slot] || '🎁', cost: it.price } : null;
}

type Tab = 'avatar' | 'backgrounds' | 'prizes';

export function Shop() {
  const { kid, ledger, owned, rewards, redemptions, assignments, sessions, reload, setKid } = useKid();
  const { run, busy } = useAction();
  const [tab, setTab] = useState<Tab>('avatar');
  const [confirm, setConfirm] = useState<{ id: string; name: string; cost: number; kind: 'item' | 'bg' | 'reward'; preview?: React.ReactNode } | null>(null);
  const [justBought, setJustBought] = useState<Item | null>(null);
  const [filter, setFilter] = useState<string>('all');
  const { balance, pending } = points(ledger);
  const progress: Progress = useMemo(() => ({
    tasks: assignments.filter((a) => a.done).length,
    bestStreak: streaks(assignments).best,
    hours: totalSeconds(sessions) / 3600,
  }), [assignments, sessions]);
  const avatar = withDefaults(kid.avatar);
  const goal = kid.theme.goalItem;

  const setGoal = (id: string | undefined) =>
    run(async () => {
      const theme = { ...kid.theme, goalItem: goal === id ? undefined : id };
      await api.saveLook(kid.id, null, theme);
      setKid({ ...kid, theme });
    }, goal === id ? 'Goal removed' : 'Saving goal set! ⭐');

  const buy = () => {
    if (!confirm) return;
    const c = confirm;
    run(async () => {
      if (c.kind === 'reward') await api.requestReward(kid.id, c.id);
      else await api.buyItem(kid.id, c.id, c.cost);
      sounds.coin();
      burst(0.5, 0.5);
      if (goal === (c.kind === 'reward' ? `reward:${c.id}` : c.id)) {
        const theme = { ...kid.theme, goalItem: undefined };
        await api.saveLook(kid.id, null, theme);
        setKid({ ...kid, theme });
      }
      await reload(['ledger', 'owned', 'redemptions']);
      setConfirm(null);
      if (c.kind === 'item') setJustBought(itemById(c.id) || null);
    }, c.kind === 'reward' ? 'Prize requested! A grown-up will get it for you.' : 'You got it! 🎉');
  };

  const wear = (it: Item) =>
    run(async () => {
      const next = { ...avatar, [SLOT_FIELD[it.slot]]: it.value };
      await api.saveLook(kid.id, next, null);
      setKid({ ...kid, avatar: next });
      setJustBought(null);
    }, 'Looking good! 😎');

  const FILTERS: { id: string; label: string; slots: string[] }[] = [
    { id: 'all', label: '✨ All', slots: [] },
    { id: 'hair', label: '💇 Hair & face', slots: ['hair', 'eyes', 'mouth', 'brows'] },
    { id: 'clothes', label: '👕 Clothes', slots: ['top', 'bottom', 'shoes'] },
    { id: 'hats', label: '🎩 Hats', slots: ['hat'] },
    { id: 'bling', label: '💎 Jewelry & glasses', slots: ['earrings', 'necklace', 'bracelet', 'glasses'] },
    { id: 'back', label: '🦋 Wings & capes', slots: ['back'] },
    { id: 'pets', label: '🐾 Pets', slots: ['pet'] },
  ];
  const f = FILTERS.find((x) => x.id === filter)!;
  const shopItems = ITEMS.filter((i) => (i.price > 0 || i.unlock) && (filter === 'all' || f.slots.includes(i.slot)));
  const small = shopItems.filter((i) => !i.unlock && i.price < 100);
  const big = shopItems.filter((i) => !i.unlock && i.price >= 100);
  const milestones = shopItems.filter((i) => i.unlock);

  const itemCard = (it: Item) => {
    const have = owned.has(it.id);
    const can = balance >= it.price;
    const isGoal = goal === it.id;
    const preview = <Avatar config={{ ...avatar, [SLOT_FIELD[it.slot]]: it.value }} size={it.slot === 'pet' || it.slot === 'shoes' || it.slot === 'bottom' || it.slot === 'back' ? 92 : 92} headOnly={['hat', 'glasses', 'earrings', 'hair', 'eyes', 'mouth', 'brows'].includes(it.slot)} />;
    if (it.unlock) {
      const ok = meetsUnlock(it.unlock, progress);
      return (
        <div key={it.id} className={`shop-card ${have ? 'owned' : ok ? '' : 'locked'}`}>
          <div className="shop-preview">{preview}{!have && <span className="lock">🔒</span>}</div>
          <div className="shop-name">{it.name}</div>
          <div className="shop-unlock">{have ? '✓ Unlocked' : unlockText(it.unlock)}</div>
        </div>
      );
    }
    return (
      <div key={it.id} className={`shop-card ${have ? 'owned' : ''} ${isGoal ? 'is-goal' : ''}`}>
        {!have && (
          <button className={`goal-btn ${isGoal ? 'on' : ''}`} onClick={() => setGoal(it.id)} title="Save up for this">{isGoal ? '★' : '☆'}</button>
        )}
        <div className="shop-preview">{preview}</div>
        <div className="shop-name">{it.name}</div>
        {have ? (
          <button className="btn btn-small" onClick={() => wear(it)}>Wear</button>
        ) : (
          <button className={`btn btn-small ${can ? 'btn-gold' : ''}`} disabled={!can}
            onClick={() => setConfirm({ id: it.id, name: it.name, cost: it.price, kind: 'item', preview })}>
            ★ {it.price}
          </button>
        )}
        {!have && !can && <ProgressBar value={balance / it.price} color="var(--gold)" />}
      </div>
    );
  };

  return (
    <div className="screen">
      <div className="row-between">
        <h1 className="screen-title">Prize shop</h1>
        <div className="balance-big"><StarCount n={balance} pending={pending} /></div>
      </div>
      <div className="tabs">
        <button className={tab === 'avatar' ? 'on' : ''} onClick={() => setTab('avatar')}>🧑‍🎤 Avatar stuff</button>
        <button className={tab === 'backgrounds' ? 'on' : ''} onClick={() => setTab('backgrounds')}>🖼️ Backgrounds</button>
        <button className={tab === 'prizes' ? 'on' : ''} onClick={() => setTab('prizes')}>🎁 Real prizes</button>
      </div>

      {tab === 'avatar' && (
        <>
          <div className="chip-row">
            {FILTERS.map((x) => (
              <button key={x.id} className={`chip ${filter === x.id ? 'chip-on' : ''}`} onClick={() => setFilter(x.id)}>{x.label}</button>
            ))}
          </div>
          {small.length > 0 && <h2 className="group-title">Little treats</h2>}
          <div className="shop-grid">{small.map(itemCard)}</div>
          {big.length > 0 && <h2 className="group-title">Big prizes — save up! 💰</h2>}
          <div className="shop-grid">{big.map(itemCard)}</div>
          {milestones.length > 0 && <>
          <h2 className="group-title">🏆 Unlock by working hard</h2>
          <p className="muted small">These can't be bought. They unlock on their own when you reach the goal!</p>
          </>}
          <div className="shop-grid">{milestones.map(itemCard)}</div>
        </>
      )}

      {tab === 'backgrounds' && (
        <div className="shop-grid">
          {BACKGROUNDS.filter((b) => b.price > 0).map((b) => {
            const id = bgItemId(b.id);
            const have = owned.has(id);
            const can = balance >= b.price;
            const isGoal = goal === id;
            return (
              <div key={b.id} className={`shop-card ${have ? 'owned' : ''} ${isGoal ? 'is-goal' : ''}`}>
                {!have && <button className={`goal-btn ${isGoal ? 'on' : ''}`} onClick={() => setGoal(id)}>{isGoal ? '★' : '☆'}</button>}
                <div className="shop-preview bg-swatch" style={{ background: b.css }} />
                <div className="shop-name">{b.name}</div>
                {have ? <span className="owned-tag">✓ Yours</span> : (
                  <button className={`btn btn-small ${can ? 'btn-gold' : ''}`} disabled={!can}
                    onClick={() => setConfirm({ id, name: `${b.name} background`, cost: b.price, kind: 'bg', preview: <div className="bg-swatch big" style={{ background: b.css }} /> })}>
                    ★ {b.price}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {tab === 'prizes' && (
        <>
          {rewards.length === 0 && (
            <Empty emoji="🎁" title="No real prizes yet">
              <p>Ask a grown-up to add some prizes in Parent mode, like extra screen time or picking dinner!</p>
            </Empty>
          )}
          <div className="prize-list">
            {rewards.map((r) => {
              const can = balance >= r.cost;
              const gid = `reward:${r.id}`;
              const isGoal = goal === gid;
              return (
                <div key={r.id} className={`prize card ${isGoal ? 'is-goal' : ''}`}>
                  <span className="prize-emoji">{r.emoji}</span>
                  <div className="prize-main">
                    <b>{r.title}</b>
                    <ProgressBar value={balance / r.cost} color="var(--gold)" />
                    <small className="muted">{can ? 'You can get this!' : `${r.cost - balance} more stars to go`}</small>
                  </div>
                  <button className={`goal-btn static ${isGoal ? 'on' : ''}`} onClick={() => setGoal(gid)} title="Save up for this">{isGoal ? '★' : '☆'}</button>
                  <button className={`btn ${can ? 'btn-gold' : ''}`} disabled={!can}
                    onClick={() => setConfirm({ id: r.id, name: r.title, cost: r.cost, kind: 'reward', preview: <span className="prize-emoji big">{r.emoji}</span> })}>
                    ★ {r.cost}
                  </button>
                </div>
              );
            })}
          </div>
          {redemptions.length > 0 && (
            <>
              <h2 className="group-title">My prizes</h2>
              <ul className="log">
                {redemptions.map((d) => (
                  <li key={d.id}>
                    <span>{d.emoji} {d.title}</span>
                    <span className={`tag tag-${d.status}`}>{d.status === 'requested' ? 'Waiting for grown-up' : d.status === 'approved' ? 'Got it! ✓' : 'Not this time (stars returned)'}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      )}

      <Sheet open={!!confirm} onClose={() => setConfirm(null)} title="Get this?">
        {confirm && (
          <div className="center">
            <div className="confirm-preview">{confirm.preview}</div>
            <h2>{confirm.name}</h2>
            <p>This costs <b>★ {confirm.cost}</b>. You'll have <b>★ {balance - confirm.cost}</b> left.</p>
            {confirm.kind === 'reward' && <p className="muted small">A grown-up will approve it and give you your prize.</p>}
            <div className="form-actions center">
              <button className="btn" onClick={() => setConfirm(null)}>Not yet</button>
              <button className="btn btn-gold btn-lg" onClick={buy} disabled={busy}>Yes, get it!</button>
            </div>
          </div>
        )}
      </Sheet>

      <Sheet open={!!justBought} onClose={() => setJustBought(null)} title="It's yours! 🎉">
        {justBought && (
          <div className="center">
            <Avatar config={{ ...avatar, [SLOT_FIELD[justBought.slot]]: justBought.value }} size={150} bounce />
            <p>Want to put on your new <b>{justBought.name}</b> now?</p>
            <div className="form-actions center">
              <button className="btn" onClick={() => setJustBought(null)}>Later</button>
              <button className="btn btn-primary btn-lg" onClick={() => wear(justBought)}>Wear it!</button>
            </div>
          </div>
        )}
      </Sheet>
    </div>
  );
}
