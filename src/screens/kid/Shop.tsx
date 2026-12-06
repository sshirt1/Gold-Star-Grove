import { useMemo, useState } from 'react';
import { useKid } from './KidContext';
import * as api from '../../lib/api';
import { METAL_COLORS, METAL_PACK, METAL_PACK_PRICE, swatchBg } from '../../avatar/kit';
import { ITEMS, itemById, meetsUnlock, unlockText, SLOT_FIELD, type Item, type Progress } from '../../avatar/catalog';
import { Avatar } from '../../avatar/Avatar';
import { withDefaults } from '../../avatar/types';
import { BACKGROUNDS, bgItemId } from '../../lib/themes';
import { points, streaks, totalSeconds } from '../../lib/stats';
import { ProgressBar, Sheet, Wallet, cur, curName, useAction, Empty } from '../../components/ui';
import { burst, sounds } from '../../lib/fx';
import { getWishlist, resolveWishes, withWishlist, WISH_MAX } from '../../lib/wish';
import { choresDone } from '../../lib/stats';
import { PurchaseHistory } from '../../components/History';
import { Photo, PhotoInput, PhotoCarousel, prizePhotos } from '../../components/photos';

export { SLOT_EMOJI } from '../../lib/wish';

type Tab = 'avatar' | 'backgrounds' | 'prizes' | 'wishes' | 'mine';

export function Shop() {
  const { kid, ledger, owned, rewards, redemptions, assignments, sessions, prizeRequests, names, twoWallets, reload, setKid } = useKid();
  const { run, busy } = useAction();
  const [tab, setTab] = useState<Tab>('avatar');
  const [confirm, setConfirm] = useState<{ id: string; name: string; cost: number; kind: 'item' | 'bg' | 'reward'; preview?: React.ReactNode } | null>(null);
  const [justBought, setJustBought] = useState<Item | null>(null);
  const [filter, setFilter] = useState<string>('all');
  const [asking, setAsking] = useState<{ title: string; note: string; cost: number; photo: string | null } | null>(null);
  const wallet = points(ledger, twoWallets);
  const { stars: balance, bucks } = wallet;
  const CB = cur(twoWallets, 'bucks');
  const progress: Progress = useMemo(() => ({
    tasks: assignments.filter((a) => a.done).length,
    bestStreak: streaks(assignments).best,
    hours: totalSeconds(sessions) / 3600,
    chores: choresDone(ledger),
  }), [assignments, sessions, ledger]);
  const avatar = withDefaults(kid.avatar);
  const wishlist = getWishlist(kid.theme);
  const isWish = (id: string) => wishlist.includes(id);
  const saveWishes = async (list: string[]) => {
    const theme = withWishlist(kid.theme, list);
    await api.saveLook(kid.id, null, theme);
    setKid({ ...kid, theme });
  };
  const toggleWish = (id: string) => {
    if (isWish(id)) return run(() => saveWishes(wishlist.filter((x) => x !== id)), 'Removed from wish list');
    if (wishlist.length >= WISH_MAX) return run(async () => { throw new Error(`Your wish list is full (${WISH_MAX}). Remove one first.`); });
    return run(() => saveWishes([...wishlist, id]), 'Added to your wish list 💖');
  };
  const moveWish = (id: string, dir: -1 | 1) => {
    const i = wishlist.indexOf(id); const j = i + dir;
    if (i < 0 || j < 0 || j >= wishlist.length) return;
    const next = [...wishlist]; [next[i], next[j]] = [next[j], next[i]];
    run(() => saveWishes(next));
  };
  const heart = (id: string, cls = '') => (
    <button className={`goal-btn ${cls} ${isWish(id) ? 'on' : ''}`} onClick={() => toggleWish(id)} title={isWish(id) ? 'Remove from wish list' : 'Add to wish list'} aria-label="Wish list">
      {isWish(id) ? '❤️' : '🤍'}
    </button>
  );

  const buy = () => {
    if (!confirm) return;
    const c = confirm;
    run(async () => {
      if (c.kind === 'reward') await api.requestReward(kid.id, c.id);
      else await api.buyItem(kid.id, c.id, c.cost);
      sounds.coin();
      burst(0.5, 0.5);
      const wid = c.kind === 'reward' ? `reward:${c.id}` : c.id;
      if (isWish(wid)) await saveWishes(wishlist.filter((x) => x !== wid));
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
    const isGoal = isWish(it.id);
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
        {!have && heart(it.id)}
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
        <div className="balance-big"><Wallet w={wallet} /></div>
      </div>
      <div className="tabs">
        <button className={tab === 'avatar' ? 'on' : ''} onClick={() => setTab('avatar')}>🧑‍🎤 Avatar stuff</button>
        <button className={tab === 'backgrounds' ? 'on' : ''} onClick={() => setTab('backgrounds')}>🖼️ Backgrounds</button>
        <button className={tab === 'prizes' ? 'on' : ''} onClick={() => setTab('prizes')}>🎁 Real prizes</button>
        <button className={tab === 'wishes' ? 'on' : ''} onClick={() => setTab('wishes')}>💖 Wish list{wishlist.length ? ` (${wishlist.length})` : ''}</button>
        <button className={tab === 'mine' ? 'on' : ''} onClick={() => setTab('mine')}>🧾 My stuff</button>
      </div>

      {tab === 'avatar' && (
        <>
          <div className="chip-row">
            {FILTERS.map((x) => (
              <button key={x.id} className={`chip ${filter === x.id ? 'chip-on' : ''}`} onClick={() => setFilter(x.id)}>{x.label}</button>
            ))}
          </div>
          {['all', 'hair', 'clothes', 'hats', 'back'].includes(filter) && (
            <div className={`card metal-pack ${owned.has(METAL_PACK) ? 'owned' : ''}`}>
              <div className="swatches">{METAL_COLORS.map((m) => <span key={m} className="swatch metal" style={{ background: swatchBg(m) }} />)}</div>
              <div className="grow">
                <b>✨ Metallic colors</b>
                <div className="muted small">Gold, silver, bronze & rose gold for hair, clothes, shoes, hats and wings.</div>
              </div>
              {owned.has(METAL_PACK) ? <span className="muted small">✓ Yours! Pick them in Avatar.</span> : (
                <button className={`btn btn-small ${balance >= METAL_PACK_PRICE ? 'btn-gold' : ''}`} disabled={balance < METAL_PACK_PRICE}
                  onClick={() => setConfirm({ id: METAL_PACK, name: 'Metallic colors', cost: METAL_PACK_PRICE, kind: 'item',
                    preview: <Avatar config={{ ...avatar, hairColor: 'metal:gold', topColor: 'metal:silver', shoesColor: 'metal:rosegold' }} size={110} /> })}>★ {METAL_PACK_PRICE}</button>
              )}
            </div>
          )}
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
            const isGoal = isWish(id);
            return (
              <div key={b.id} className={`shop-card ${have ? 'owned' : ''} ${isGoal ? 'is-goal' : ''}`}>
                {!have && heart(id)}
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
          <div className="prize-cards">
            {rewards.map((r) => {
              const can = bucks >= r.cost;
              const gid = `reward:${r.id}`;
              const isGoal = isWish(gid);
              const photos = prizePhotos(r);
              return (
                <div key={r.id} className={`prize-card card ${isGoal ? 'is-goal' : ''}`}>
                  {heart(gid)}
                  {photos.length ? <PhotoCarousel paths={photos} alt={r.title} /> : <div className="prize-noimg">{r.emoji}</div>}
                  <b>{r.emoji} {r.title}</b>
                  <ProgressBar value={bucks / r.cost} color="var(--gold)" />
                  <div className="row-between">
                    <small className={can ? 'ok-text' : 'muted'}>{can ? 'You can get this!' : `${r.cost - bucks} more to go`}</small>
                    <button className={`btn btn-small ${can ? 'btn-gold' : ''}`} disabled={!can}
                      onClick={() => setConfirm({ id: r.id, name: r.title, cost: r.cost, kind: 'reward', preview: photos.length ? <Photo path={photos[0]} size={140} alt={r.title} /> : <span className="prize-emoji big">{r.emoji}</span> })}>
                      {CB} {r.cost}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="card ask-card">
            <h3>💡 Got an idea for a prize?</h3>
            <p className="muted small">Ask a grown-up to add it. Suggest a price, and they'll decide.</p>
            <button className="btn btn-primary" onClick={() => setAsking({ title: '', note: '', cost: 100, photo: null })}>Ask for a new prize</button>
          </div>
          {prizeRequests.length > 0 && (
            <>
              <h2 className="group-title">My prize ideas</h2>
              <ul className="log">
                {prizeRequests.map((r) => (
                  <li key={r.id}>
                    <span>💡 {r.title} <span className="muted small">(asked {CB}{r.suggested_cost})</span></span>
                    <span className={`tag tag-${r.status === 'pending' ? 'requested' : r.status === 'approved' ? 'approved' : 'denied'}`}>
                      {r.status === 'pending' ? 'Waiting for a grown-up' : r.status === 'approved' ? `Added for ${CB}${r.final_cost}${names[r.decided_by || ''] ? ` by ${names[r.decided_by || '']}` : ''}!` : 'Not this time'}
                    </span>
                    {r.parent_note && <span className="hist-note">💬 {r.parent_note}</span>}
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      )}

      {tab === 'wishes' && (() => {
        const ws = resolveWishes(kid.theme, rewards, owned);
        return (
          <>
            <p className="muted">Tap 🤍 on anything in the shop to add it (up to {WISH_MAX}). Your top wish shows on your home screen.</p>
            {!ws.length && <Empty emoji="💖" title="Your wish list is empty"><p>Find something you love in the shop and tap the heart!</p></Empty>}
            {ws.map((w, i) => {
              const have = w.kind === 'reward' ? bucks : balance;
              const C = w.kind === 'reward' ? CB : '★';
              const can = have >= w.cost;
              return (
                <div key={w.id} className={`wish card ${i === 0 ? 'top' : ''}`}>
                  <div className="wish-rank">{i === 0 ? '⭐' : i + 1}</div>
                  {w.photo ? <Photo path={w.photo} size={48} alt={w.name} /> : <span className="prize-emoji">{w.emoji}</span>}
                  <div className="prize-main">
                    <div className="row-between"><b>{w.name}</b><span className="muted small">{Math.min(have, w.cost)}/{w.cost} {C}</span></div>
                    <ProgressBar value={w.cost ? have / w.cost : 1} color="var(--gold)" />
                    <small className={can ? 'ok-text' : 'muted'}>{can ? 'You have enough! 🎉' : `${w.cost - have} more ${curName(twoWallets, w.kind === 'reward' ? 'bucks' : 'stars')} to go`}</small>
                  </div>
                  <div className="wish-actions">
                    <button className="btn btn-small btn-ghost" disabled={i === 0} onClick={() => moveWish(w.id, -1)} aria-label="Move up">▲</button>
                    <button className="btn btn-small btn-ghost" disabled={i === ws.length - 1} onClick={() => moveWish(w.id, 1)} aria-label="Move down">▼</button>
                  </div>
                  {can ? (
                    <button className="btn btn-gold btn-small" onClick={() => setConfirm({
                      id: w.kind === 'reward' ? w.id.slice(7) : w.id, name: w.name, cost: w.cost, kind: w.kind,
                      preview: w.kind === 'item' ? <Avatar config={{ ...avatar, [SLOT_FIELD[itemById(w.id)!.slot]]: itemById(w.id)!.value }} size={110} /> : <span className="prize-emoji big">{w.emoji}</span>,
                    })}>Get it</button>
                  ) : (
                    <button className="btn btn-small btn-ghost" onClick={() => toggleWish(w.id)} aria-label="Remove">✕</button>
                  )}
                </div>
              );
            })}
          </>
        );
      })()}

      {tab === 'mine' && <PurchaseHistory ledger={ledger} redemptions={redemptions} names={names} two={twoWallets} />}

      <Sheet open={!!asking} onClose={() => setAsking(null)} title="💡 Ask for a new prize">
        {asking && (
          <form className="form" onSubmit={(e) => {
            e.preventDefault();
            run(async () => {
              await api.requestPrize(kid.id, { title: asking.title.trim(), note: asking.note.trim(), suggested_cost: Math.max(0, Math.round(asking.cost) || 0), photo_path: asking.photo });
              await reload(['prizeRequests']);
              setAsking(null);
            }, 'Sent to a grown-up! 🤞');
          }}>
            <label className="field"><span>What prize?</span><input value={asking.title} onChange={(e) => setAsking({ ...asking, title: e.target.value })} placeholder="e.g. Trip to the trampoline park" maxLength={60} autoFocus /></label>
            <label className="field"><span>Why do you want it? <em className="muted">(optional)</em></span><input value={asking.note} onChange={(e) => setAsking({ ...asking, note: e.target.value })} maxLength={140} /></label>
            <label className="field"><span>How many {curName(twoWallets, 'bucks')} should it cost?</span>
              <input type="number" min={0} value={asking.cost} onChange={(e) => setAsking({ ...asking, cost: +e.target.value })} />
            </label>
            <div className="field"><span>Photo <em className="muted">(optional)</em></span>
              <PhotoInput folder={kid.id} value={asking.photo} onChange={(photo) => setAsking({ ...asking, photo })} label="📷 Add a picture" />
            </div>
            <div className="form-actions">
              <button type="button" className="btn" onClick={() => setAsking(null)}>Cancel</button>
              <button className="btn btn-primary" disabled={busy || !asking.title.trim()}>Send</button>
            </div>
          </form>
        )}
      </Sheet>

      <Sheet open={!!confirm} onClose={() => setConfirm(null)} title="Get this?">
        {confirm && (
          <div className="center">
            <div className="confirm-preview">{confirm.preview}</div>
            <h2>{confirm.name}</h2>
            {(() => { const C = confirm.kind === 'reward' ? CB : '★'; const h = confirm.kind === 'reward' ? bucks : balance; return <p>This costs <b>{C} {confirm.cost}</b>. You'll have <b>{C} {h - confirm.cost}</b> left.</p>; })()}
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
