import { useCallback, useEffect, useMemo, useState } from 'react';
import * as api from '../../lib/api';
import type { Kid, LedgerEntry, Redemption, Reward } from '../../lib/types';
import { Avatar } from '../../avatar/Avatar';
import { DEFAULT_AVATAR } from '../../avatar/types';
import { HAIR_COLORS, SKIN_TONES, CLOTH_COLORS } from '../../avatar/catalog';
import { Empty, Sheet, useAction } from '../../components/ui';
import { KidDetail } from './KidDetail';
import { niceDate, dayOf } from '../../lib/dates';

type Tab = 'approvals' | 'kids' | 'prizes' | 'account';

export function ParentApp({ userId, email, onExit, onSignOut }: { userId: string; email: string; onExit: () => void; onSignOut: () => void }) {
  const [tab, setTab] = useState<Tab>('approvals');
  const [kids, setKids] = useState<Kid[]>([]);
  const [pending, setPending] = useState<LedgerEntry[]>([]);
  const [requests, setRequests] = useState<Redemption[]>([]);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [selKid, setSelKid] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const { run, busy } = useAction();

  const load = useCallback(async () => {
    const [k, p, r, rw] = await Promise.all([api.listKids(), api.listPendingLedger(), api.listRedemptions(), api.listRewards()]);
    setKids(k); setPending(p); setRequests(r.filter((x) => x.status === 'requested')); setRewards(rw);
    setLoading(false);
  }, []);

  useEffect(() => { run(load); }, [load, run]);
  useEffect(() => { if (!loading && kids.length === 0) setTab('kids'); }, [loading, kids.length]);

  const kidById = useMemo(() => new Map(kids.map((k) => [k.id, k])), [kids]);
  const approvalCount = pending.length + requests.length;
  const sel = selKid ? kidById.get(selKid) : null;

  if (sel) return <KidDetail kid={sel} onBack={() => { setSelKid(null); run(load); }} />;

  return (
    <div className="app-bg parent-bg">
      <header className="topbar parent">
        <div className="brand-small">⭐ Parent mode</div>
        <div className="topbar-right">
          {kids.length > 0 && <button className="btn btn-small" onClick={onExit}>👧 Kid view</button>}
        </div>
      </header>
      <main className="content">
        {tab === 'approvals' && (
          <Approvals kids={kidById} pending={pending} requests={requests} busy={busy}
            onPoints={(ids, ok) => run(async () => { await api.decidePoints(ids, ok); await load(); }, ok ? 'Approved ✓' : 'Rejected')}
            onReward={(id, ok) => run(async () => { await api.decideReward(id, ok); await load(); }, ok ? 'Marked as given 🎁' : 'Denied — stars returned')}
          />
        )}
        {tab === 'kids' && <KidsTab kids={kids} userId={userId} onOpen={setSelKid} reload={load} />}
        {tab === 'prizes' && <PrizesTab rewards={rewards} kids={kids} userId={userId} reload={load} />}
        {tab === 'account' && (
          <div className="screen">
            <h1 className="screen-title">Account</h1>
            <div className="card">
              <p>Signed in as <b>{email}</b></p>
              <button className="btn" onClick={onSignOut}>Sign out</button>
            </div>
            <div className="card">
              <h3>How it works</h3>
              <ul className="help-list">
                <li>⭐ Kids earn stars when they check off an assignment: 5 for quick, 10 for medium, 25 for big ones.</li>
                <li>🎁 Bonuses: +5 for finishing 2+ days early (+2 for one day early), +5 for clearing everything due today, and streak bonuses at 3, 5, 10, 15… days.</li>
                <li>✅ Stars stay <i>pending</i> until you approve them here. Rejecting removes them.</li>
                <li>🛍️ Kids spend approved stars on avatar items and backgrounds, or request real prizes you create. Real prize requests come to your Approvals tab.</li>
                <li>🔒 On a shared device, each kid picks their profile and enters their PIN. Getting back to Parent mode needs your password.</li>
              </ul>
            </div>
          </div>
        )}
      </main>
      <nav className="tabbar">
        <button className={tab === 'approvals' ? 'on' : ''} onClick={() => setTab('approvals')}>
          <span className="tab-icon">✅{approvalCount > 0 && <em className="badge-dot">{approvalCount}</em>}</span><span className="tab-label">Approvals</span>
        </button>
        <button className={tab === 'kids' ? 'on' : ''} onClick={() => setTab('kids')}><span className="tab-icon">👨‍👩‍👧</span><span className="tab-label">Kids</span></button>
        <button className={tab === 'prizes' ? 'on' : ''} onClick={() => setTab('prizes')}><span className="tab-icon">🎁</span><span className="tab-label">Prizes</span></button>
        <button className={tab === 'account' ? 'on' : ''} onClick={() => setTab('account')}><span className="tab-icon">⚙️</span><span className="tab-label">Account</span></button>
      </nav>
    </div>
  );
}

function Approvals({
  kids, pending, requests, busy, onPoints, onReward,
}: {
  kids: Map<string, Kid>; pending: LedgerEntry[]; requests: Redemption[]; busy: boolean;
  onPoints: (ids: string[], ok: boolean) => void; onReward: (id: string, ok: boolean) => void;
}) {
  const byKid = new Map<string, LedgerEntry[]>();
  pending.forEach((e) => byKid.set(e.kid_id, [...(byKid.get(e.kid_id) || []), e]));
  return (
    <div className="screen">
      <h1 className="screen-title">Approvals</h1>
      {pending.length === 0 && requests.length === 0 && <Empty emoji="🎉" title="All caught up!"><p>Nothing waiting for you right now.</p></Empty>}

      {requests.length > 0 && (
        <section className="card">
          <h2>🎁 Prize requests</h2>
          {requests.map((r) => {
            const k = kids.get(r.kid_id);
            return (
              <div key={r.id} className="approve-row">
                <span className="prize-emoji">{r.emoji}</span>
                <div className="grow"><b>{k?.name}</b> wants <b>{r.title}</b><div className="muted small">★ {r.cost} · {niceDate(dayOf(r.created_at))}</div></div>
                <button className="btn btn-small" disabled={busy} onClick={() => onReward(r.id, false)}>Deny</button>
                <button className="btn btn-small btn-primary" disabled={busy} onClick={() => onReward(r.id, true)}>Given ✓</button>
              </div>
            );
          })}
        </section>
      )}

      {[...byKid.entries()].map(([kidId, entries]) => {
        const k = kids.get(kidId);
        const total = entries.reduce((t, e) => t + e.amount, 0);
        return (
          <section key={kidId} className="card">
            <div className="row-between">
              <h2 className="with-avatar">{k && <Avatar config={k.avatar} size={36} headOnly />} {k?.name || 'Kid'} <span className="muted">· +{total} ★</span></h2>
              <button className="btn btn-primary btn-small" disabled={busy} onClick={() => onPoints(entries.map((e) => e.id), true)}>Approve all</button>
            </div>
            {entries.map((e) => (
              <div key={e.id} className="approve-row">
                <div className="grow">
                  <span>{e.reason}</span>
                  <div className="muted small">{niceDate(dayOf(e.created_at))}</div>
                </div>
                <b className="ok-text">+{e.amount}</b>
                <button className="btn btn-small" disabled={busy} onClick={() => onPoints([e.id], false)} title="Reject">✕</button>
                <button className="btn btn-small btn-primary" disabled={busy} onClick={() => onPoints([e.id], true)} title="Approve">✓</button>
              </div>
            ))}
          </section>
        );
      })}
    </div>
  );
}

function KidsTab({ kids, userId, onOpen, reload }: { kids: Kid[]; userId: string; onOpen: (id: string) => void; reload: () => Promise<void> }) {
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const [pin, setPinV] = useState('');
  const { run, busy } = useAction();

  const add = () => run(async () => {
    const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
    const avatar = {
      ...DEFAULT_AVATAR,
      skin: pick(SKIN_TONES), hairColor: pick(HAIR_COLORS.slice(0, 8)), topColor: pick(CLOTH_COLORS.slice(0, 11)),
      hair: pick(['short', 'bob', 'long', 'ponytail', 'afro', 'pigtails', 'sidepart', 'bun']),
    };
    const k = await api.createKid(userId, name.trim(), avatar);
    if (pin) await api.setPin(k.id, pin);
    setName(''); setPinV(''); setAdding(false);
    await reload();
  }, 'Kid added! 🎉');

  return (
    <div className="screen">
      <h1 className="screen-title">Kids</h1>
      {kids.length === 0 && !adding && (
        <Empty emoji="👋" title="Welcome to Gold Star Groove!">
          <p>Start by adding a profile for each kid who'll use the app.</p>
        </Empty>
      )}
      <div className="kid-cards">
        {kids.map((k) => (
          <button key={k.id} className="kid-card card" onClick={() => onOpen(k.id)}>
            <Avatar config={k.avatar} size={80} />
            <div className="grow">
              <h3>{k.name}</h3>
              <span className="muted small">{k.login_username ? `Own login: ${k.login_username}` : 'Family device only'}</span>
            </div>
            <span className="chev">›</span>
          </button>
        ))}
      </div>
      {adding ? (
        <div className="card">
          <h3>Add a kid</h3>
          <label className="field"><span>First name</span><input autoFocus value={name} onChange={(e) => setName(e.target.value)} maxLength={30} /></label>
          <label className="field"><span>4-digit PIN <em className="muted">(optional, keeps siblings out)</em></span>
            <input inputMode="numeric" pattern="[0-9]*" maxLength={4} value={pin} onChange={(e) => setPinV(e.target.value.replace(/\D/g, ''))} placeholder="e.g. 1234" />
          </label>
          <div className="form-actions">
            <button className="btn" onClick={() => setAdding(false)}>Cancel</button>
            <button className="btn btn-primary" disabled={!name.trim() || (pin.length > 0 && pin.length < 4) || busy} onClick={add}>Add</button>
          </div>
        </div>
      ) : (
        <button className="btn btn-primary btn-lg" onClick={() => setAdding(true)}>+ Add a kid</button>
      )}
    </div>
  );
}

const PRIZE_IDEAS = [
  { emoji: '📱', title: '30 min extra screen time', cost: 50 },
  { emoji: '🍕', title: 'Pick what\'s for dinner', cost: 60 },
  { emoji: '🍦', title: 'Ice cream trip', cost: 100 },
  { emoji: '🌙', title: 'Stay up 30 min later', cost: 80 },
  { emoji: '🎬', title: 'Family movie night pick', cost: 120 },
  { emoji: '🧹', title: 'Skip a chore', cost: 90 },
  { emoji: '🛝', title: 'Trip to the park', cost: 150 },
  { emoji: '🎮', title: 'New game or toy', cost: 500 },
  { emoji: '💵', title: '$5 allowance bonus', cost: 300 },
];

function PrizesTab({ rewards, kids, userId, reload }: { rewards: Reward[]; kids: Kid[]; userId: string; reload: () => Promise<void> }) {
  const [edit, setEdit] = useState<Partial<Reward> | null>(null);
  const { run, busy } = useAction();
  const save = () => edit && run(async () => {
    await api.saveReward({ ...edit, parent_id: userId, title: edit.title?.trim() || 'Prize', cost: Math.max(0, Math.round(edit.cost || 0)) });
    setEdit(null);
    await reload();
  }, 'Prize saved');

  return (
    <div className="screen">
      <h1 className="screen-title">Real prizes</h1>
      <p className="muted">Create real-world rewards your kids can spend their stars on. You'll get a request to approve when they cash one in.</p>
      <div className="prize-list">
        {rewards.map((r) => (
          <div key={r.id} className={`prize card ${r.active ? '' : 'inactive'}`}>
            <span className="prize-emoji">{r.emoji}</span>
            <div className="prize-main">
              <b>{r.title}</b>
              <small className="muted">★ {r.cost} · {r.kid_id ? `Only ${kids.find((k) => k.id === r.kid_id)?.name}` : 'All kids'}{r.active ? '' : ' · hidden'}</small>
            </div>
            <button className="btn btn-small" onClick={() => setEdit(r)}>Edit</button>
          </div>
        ))}
      </div>
      <button className="btn btn-primary btn-lg" onClick={() => setEdit({ emoji: '🎁', title: '', cost: 50, active: true, kid_id: null })}>+ New prize</button>

      <h2 className="group-title">Ideas — tap to add</h2>
      <div className="chip-row">
        {PRIZE_IDEAS.filter((p) => !rewards.some((r) => r.title === p.title)).map((p) => (
          <button key={p.title} className="chip" onClick={() => setEdit({ ...p, active: true, kid_id: null })}>{p.emoji} {p.title} · ★{p.cost}</button>
        ))}
      </div>

      <Sheet open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? 'Edit prize' : 'New prize'}>
        {edit && (
          <div className="form">
            <label className="field"><span>Prize</span><input value={edit.title || ''} onChange={(e) => setEdit({ ...edit, title: e.target.value })} placeholder="e.g. Extra screen time" /></label>
            <div className="field"><span>Emoji</span>
              <div className="icon-pick">{['🎁', '📱', '🍕', '🍦', '🌙', '🎬', '🧹', '🛝', '🎮', '💵', '🧸', '📚', '🎨', '⚽', '🏊', '🍪', '🎡', '👯'].map((em) => (
                <button key={em} className={edit.emoji === em ? 'on' : ''} onClick={() => setEdit({ ...edit, emoji: em })}>{em}</button>
              ))}</div>
            </div>
            <label className="field"><span>Cost in stars</span><input type="number" min={0} value={edit.cost ?? 0} onChange={(e) => setEdit({ ...edit, cost: +e.target.value })} /></label>
            <p className="muted small">Tip: a typical day of homework earns about 20–40 stars. Small prizes at 30–80, big ones at 300+ teach saving up.</p>
            <label className="field"><span>Who can get it?</span>
              <select value={edit.kid_id || ''} onChange={(e) => setEdit({ ...edit, kid_id: e.target.value || null })}>
                <option value="">All kids</option>
                {kids.map((k) => <option key={k.id} value={k.id}>{k.name}</option>)}
              </select>
            </label>
            <label className="toggle"><input type="checkbox" checked={edit.active !== false} onChange={(e) => setEdit({ ...edit, active: e.target.checked })} /><span>Show in the shop</span></label>
            <div className="form-actions">
              {edit.id && <button className="btn danger" onClick={() => confirm('Delete this prize?') && run(async () => { await api.deleteReward(edit.id!); setEdit(null); await reload(); })}>Delete</button>}
              <button className="btn" onClick={() => setEdit(null)}>Cancel</button>
              <button className="btn btn-primary" disabled={busy || !edit.title?.trim()} onClick={save}>Save</button>
            </div>
          </div>
        )}
      </Sheet>
    </div>
  );
}
