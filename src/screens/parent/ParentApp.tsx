import { useCallback, useEffect, useMemo, useState } from 'react';
import * as api from '../../lib/api';
import type { FamilyParent, Kid, LedgerEntry, PendingEntry, PracticeAttempt, PrizeRequest, Redemption, Reward } from '../../lib/types';
import { Avatar } from '../../avatar/Avatar';
import { DEFAULT_AVATAR } from '../../avatar/types';
import { HAIR_COLORS, SKIN_TONES, CLOTH_COLORS } from '../../avatar/catalog';
import { Empty, Sheet, useAction, useToast, cur, curName } from '../../components/ui';
import { Photo, MultiPhotoInput, prizePhotos } from '../../components/photos';
import { HebrewVoices } from '../../components/HebrewVoices';
import { SOURCE_LABEL, sourceOf, purchaseName } from '../../components/History';
import { KidDetail } from './KidDetail';
import { PracticePreview } from './PracticePreview';
import { DrawingThumb } from '../../components/DrawingThumb';
import { QuizScoreButton } from '../../components/PracticeReview';
import { niceDate, dayOf, fmtTime } from '../../lib/dates';

/** Join messages show once per app session, not every time Parent mode reopens. */
const shownNotices = new Set<string>();

type Tab = 'approvals' | 'activity' | 'kids' | 'prizes' | 'account';

export function ParentApp({
  userId, familyId, notice, email, onExit, onSignOut, onFamilyChange,
}: {
  userId: string; familyId: string; notice?: string; email: string;
  onExit: () => void; onSignOut: () => void; onFamilyChange: () => Promise<void> | void;
}) {
  const [tab, setTab] = useState<Tab>('approvals');
  const [kids, setKids] = useState<Kid[]>([]);
  const [pending, setPending] = useState<PendingEntry[]>([]);
  const [requests, setRequests] = useState<Redemption[]>([]);
  const [prizeReqs, setPrizeReqs] = useState<PrizeRequest[]>([]);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [names, setNames] = useState<Record<string, string>>({});
  const [twoWallets, setTwoWalletsState] = useState(true);
  const [selKid, setSelKid] = useState<string | null>(null);
  const [previewing, setPreviewing] = useState(false);
  const [loading, setLoading] = useState(true);
  const { run, busy } = useAction();
  const toast = useToast();

  const load = useCallback(async () => {
    const [k, p, r, rw, pr, n] = await Promise.all([
      api.listKids(), api.listPendingLedger(), api.listRedemptions(), api.listRewards(), api.listPrizeRequests(), api.familyNames(),
    ]);
    api.familySettings().then((f) => setTwoWalletsState(f.two_wallets)).catch(() => {});
    setKids(k); setPending(p); setRequests(r.filter((x) => x.status === 'requested')); setRewards(rw);
    setPrizeReqs(pr.filter((x) => x.status === 'pending')); setNames(n);
    setLoading(false);
  }, []);

  useEffect(() => { run(load); }, [load, run]);
  useEffect(() => { if (!loading && kids.length === 0) setTab('kids'); }, [loading, kids.length]);
  useEffect(() => { if (notice && !shownNotices.has(notice)) { shownNotices.add(notice); toast(notice); } }, [notice, toast]);

  const kidById = useMemo(() => new Map(kids.map((k) => [k.id, k])), [kids]);
  const approvalCount = pending.length + requests.length + prizeReqs.length;
  const sel = selKid ? kidById.get(selKid) : null;

  if (previewing) return <PracticePreview onExit={() => setPreviewing(false)} />;
  if (sel) return <KidDetail kid={sel} names={names} twoWallets={twoWallets} onBack={() => { setSelKid(null); run(load); }} />;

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
          <Approvals kids={kidById} pending={pending} requests={requests} prizeReqs={prizeReqs} busy={busy}
            onPoints={(ids, ok, note) => run(async () => { await api.decidePoints(ids, ok, note); await load(); }, ok ? 'Approved ✓' : 'Not approved')}
            onAmount={(id, amount) => run(async () => { await api.setPendingAmount(id, amount); await load(); }, 'Stars changed')}
            onReward={(id, ok) => run(async () => { await api.decideReward(id, ok); await load(); }, ok ? 'Marked as given 🎁' : 'Denied — stars returned')}
            twoWallets={twoWallets} familyId={familyId}
            onPrizeReq={(id, ok, cost, note, photos) => run(async () => {
              await api.decidePrizeRequest(id, ok, cost, note);
              if (ok) {
                const req = await api.getPrizeRequest(id);
                if (req.reward_id) await api.setRewardPhotos(req.reward_id, photos);
              }
              await load();
            }, ok ? 'Added to the shop 🎁' : 'Request declined')}
          />
        )}
        {tab === 'activity' && <Activity kids={kidById} names={names} />}
        {tab === 'kids' && <KidsTab kids={kids} familyId={familyId} onOpen={setSelKid} reload={load} onPreview={() => setPreviewing(true)} />}
        {tab === 'prizes' && <PrizesTab rewards={rewards} kids={kids} familyId={familyId} twoWallets={twoWallets} reload={load} />}
        {tab === 'account' && (
          <AccountTab userId={userId} familyId={familyId} email={email} hasKids={kids.length > 0} onSignOut={onSignOut} twoWallets={twoWallets}
            onTwoWallets={(on) => run(async () => { await api.setTwoWallets(on); setTwoWalletsState(on); }, on ? 'Two wallets on: ⭐ Stars + 💵 Prize Bucks' : 'One shared wallet')}
            onFamilyChange={async () => { await onFamilyChange(); await load(); }} />
        )}
      </main>
      <nav className="tabbar">
        <button className={tab === 'approvals' ? 'on' : ''} onClick={() => setTab('approvals')}>
          <span className="tab-icon">✅{approvalCount > 0 && <em className="badge-dot">{approvalCount}</em>}</span><span className="tab-label">Approvals</span>
        </button>
        <button className={tab === 'activity' ? 'on' : ''} onClick={() => setTab('activity')}><span className="tab-icon">📰</span><span className="tab-label">Activity</span></button>
        <button className={tab === 'kids' ? 'on' : ''} onClick={() => setTab('kids')}><span className="tab-icon">👨‍👩‍👧</span><span className="tab-label">Kids</span></button>
        <button className={tab === 'prizes' ? 'on' : ''} onClick={() => setTab('prizes')}><span className="tab-icon">🎁</span><span className="tab-label">Prizes</span></button>
        <button className={tab === 'account' ? 'on' : ''} onClick={() => setTab('account')}><span className="tab-icon">⚙️</span><span className="tab-label">Account</span></button>
      </nav>
    </div>
  );
}

function Approvals({
  kids, pending, requests, prizeReqs, busy, onPoints, onAmount, onReward, onPrizeReq, twoWallets, familyId,
}: {
  kids: Map<string, Kid>; pending: PendingEntry[]; requests: Redemption[]; prizeReqs: PrizeRequest[]; busy: boolean;
  onPoints: (ids: string[], ok: boolean, note?: string) => void; onAmount: (id: string, amount: number) => void;
  onReward: (id: string, ok: boolean) => void; onPrizeReq: (id: string, ok: boolean, cost: number | null, note: string, photos: string[]) => void;
  twoWallets: boolean; familyId: string;
}) {
  const [review, setReview] = useState<PendingEntry | null>(null);
  const [reqEdit, setReqEdit] = useState<{ r: PrizeRequest; cost: number; note: string; photos: string[] } | null>(null);
  const C = cur(twoWallets, 'bucks');
  const byKid = new Map<string, PendingEntry[]>();
  pending.forEach((e) => byKid.set(e.kid_id, [...(byKid.get(e.kid_id) || []), e]));
  const nothing = pending.length === 0 && requests.length === 0 && prizeReqs.length === 0;
  return (
    <div className="screen">
      <h1 className="screen-title">Approvals</h1>
      {nothing && <Empty emoji="🎉" title="All caught up!"><p>Nothing waiting for you right now.</p></Empty>}

      {requests.length > 0 && (
        <section className="card">
          <h2>🎁 Prizes to hand out</h2>
          {requests.map((r) => {
            const k = kids.get(r.kid_id);
            return (
              <div key={r.id} className="approve-row">
                <span className="prize-emoji">{r.emoji}</span>
                <div className="grow"><b>{k?.name}</b> bought <b>{r.title}</b><div className="muted small">{C} {r.cost} · {niceDate(dayOf(r.created_at))}</div></div>
                <button className="btn btn-small" disabled={busy} onClick={() => onReward(r.id, false)}>Deny</button>
                <button className="btn btn-small btn-primary" disabled={busy} onClick={() => onReward(r.id, true)}>Given ✓</button>
              </div>
            );
          })}
        </section>
      )}

      {prizeReqs.length > 0 && (
        <section className="card">
          <h2>💡 Prize ideas from your kids</h2>
          {prizeReqs.map((r) => {
            const k = kids.get(r.kid_id);
            return (
              <div key={r.id} className="approve-row">
                {r.photo_path ? <Photo path={r.photo_path} size={48} alt={r.title} /> : <span className="prize-emoji">💡</span>}
                <div className="grow">
                  <b>{k?.name}</b> would like <b>{r.title}</b>
                  <div className="muted small">Suggested {C} {r.suggested_cost} · {niceDate(dayOf(r.created_at))}</div>
                  {r.note && <div className="hist-note">“{r.note}”</div>}
                </div>
                <button className="btn btn-small btn-primary" disabled={busy} onClick={() => setReqEdit({ r, cost: r.suggested_cost, note: '', photos: r.photo_path ? [r.photo_path] : [] })}>Review</button>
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
            {entries.map((e) => {
              const photo = e.chore_completions?.photo_path || e.assignments?.photo_path;
              return (
                <div key={e.id} className="approve-row">
                  {photo && <Photo path={photo} size={44} alt="Proof photo" />}
                  {e.practice_id && e.practice_attempts?.level === 'draw' && <DrawingThumb attemptId={e.practice_id} />}
                  {e.practice_attempts && e.practice_attempts.level !== 'draw' && <QuizScoreButton attempt={e.practice_attempts as PracticeAttempt} />}
                  <div className="grow">
                    <span>{e.reason}</span>
                    <div className="muted small">{SOURCE_LABEL[sourceOf(e)]} · {niceDate(dayOf(e.created_at))}</div>
                  </div>
                  <button className="amount-btn" onClick={() => setReview(e)} title="Change stars or add a note">+{e.amount} ✏️</button>
                  <button className="btn btn-small" disabled={busy} onClick={() => onPoints([e.id], false)} title="Don't approve">✕</button>
                  <button className="btn btn-small btn-primary" disabled={busy} onClick={() => onPoints([e.id], true)} title="Approve">✓</button>
                </div>
              );
            })}
          </section>
        );
      })}

      <Sheet open={!!review} onClose={() => setReview(null)} title="Review stars">
        {review && <ReviewForm entry={review} kid={kids.get(review.kid_id)} busy={busy}
          onDone={async (amount, ok, note) => {
            if (ok && amount !== review.amount) await onAmount(review.id, amount);
            onPoints([review.id], ok, note);
            setReview(null);
          }} />}
      </Sheet>

      <Sheet open={!!reqEdit} onClose={() => setReqEdit(null)} title="Prize idea">
        {reqEdit && (
          <div className="form">
            <p><b>{kids.get(reqEdit.r.kid_id)?.name}</b> asked for <b>{reqEdit.r.title}</b> and suggested <b>{C} {reqEdit.r.suggested_cost}</b>.</p>
            {reqEdit.r.note && <p className="hist-note">“{reqEdit.r.note}”</p>}
            <div className="field"><span>Photos <em className="muted">(optional, up to 3 — {kids.get(reqEdit.r.kid_id)?.name}'s photo is included if they sent one)</em></span>
              <MultiPhotoInput folder={`family/${familyId}`} value={reqEdit.photos} onChange={(photos) => setReqEdit({ ...reqEdit, photos })} label="📷 Add photo" />
            </div>
            <label className="field"><span>Price in {curName(twoWallets, 'bucks')} (change it if you like)</span>
              <input type="number" min={0} value={reqEdit.cost} onChange={(e) => setReqEdit({ ...reqEdit, cost: +e.target.value })} />
            </label>
            <label className="field"><span>Note to {kids.get(reqEdit.r.kid_id)?.name} <em className="muted">(optional)</em></span>
              <input value={reqEdit.note} onChange={(e) => setReqEdit({ ...reqEdit, note: e.target.value })} placeholder="e.g. Great idea!" maxLength={140} />
            </label>
            <p className="muted small">Adding it puts it in {kids.get(reqEdit.r.kid_id)?.name}'s shop only. You can edit it later in Prizes.</p>
            <div className="form-actions">
              <button className="btn" disabled={busy} onClick={() => { onPrizeReq(reqEdit.r.id, false, null, reqEdit.note, []); setReqEdit(null); }}>Not now</button>
              <button className="btn btn-primary" disabled={busy || reqEdit.cost < 0} onClick={() => { onPrizeReq(reqEdit.r.id, true, Math.round(reqEdit.cost), reqEdit.note, reqEdit.photos); setReqEdit(null); }}>
                Add for {C} {Math.round(reqEdit.cost) || 0}
              </button>
            </div>
          </div>
        )}
      </Sheet>
    </div>
  );
}

function ReviewForm({ entry, kid, busy, onDone }: { entry: PendingEntry; kid?: Kid; busy: boolean; onDone: (amount: number, ok: boolean, note: string) => void }) {
  const [amount, setAmount] = useState(entry.amount);
  const [note, setNote] = useState('');
  const photo = entry.chore_completions?.photo_path || entry.assignments?.photo_path;
  return (
    <div className="form">
      <p><b>{kid?.name}</b> · {entry.reason}</p>
      {photo && <Photo path={photo} size={160} alt="Proof photo" />}
      <label className="field"><span>Stars</span>
        <div className="row">
          <button className="btn btn-small" onClick={() => setAmount(Math.max(0, amount - 1))}>−</button>
          <input type="number" min={0} max={1000} value={amount} onChange={(e) => setAmount(Math.max(0, +e.target.value))} style={{ maxWidth: 90, textAlign: 'center' }} />
          <button className="btn btn-small" onClick={() => setAmount(amount + 1)}>+</button>
          {amount !== entry.amount && <span className="muted small">was {entry.amount}</span>}
        </div>
      </label>
      <label className="field"><span>Note <em className="muted">(optional, {kid?.name} will see it)</em></span>
        <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Awesome job on the dishes!" maxLength={140} />
      </label>
      <div className="form-actions">
        <button className="btn" disabled={busy} onClick={() => onDone(amount, false, note)}>Don't approve</button>
        <button className="btn btn-primary" disabled={busy} onClick={() => onDone(amount, true, note)}>Approve +{amount} ★</button>
      </div>
    </div>
  );
}

function Activity({ kids, names }: { kids: Map<string, Kid>; names: Record<string, string> }) {
  const [items, setItems] = useState<LedgerEntry[] | null>(null);
  const [kidFilter, setKidFilter] = useState<string>('');
  useEffect(() => { api.listRecentLedger(30).then(setItems).catch(() => setItems([])); }, []);
  if (!items) return <div className="loading"><div className="spinner" /></div>;
  const list = items.filter((e) => !kidFilter || e.kid_id === kidFilter);
  const days = new Map<string, LedgerEntry[]>();
  list.forEach((e) => { const d = dayOf(e.created_at); days.set(d, [...(days.get(d) || []), e]); });
  const who = (id?: string | null) => (id && names[id]) || null;
  return (
    <div className="screen">
      <h1 className="screen-title">Activity</h1>
      <p className="muted">The last 30 days of homework, chores, stars and shopping.</p>
      {kids.size > 1 && (
        <div className="chip-row">
          <button className={`chip ${!kidFilter ? 'chip-on' : ''}`} onClick={() => setKidFilter('')}>Everyone</button>
          {[...kids.values()].map((k) => <button key={k.id} className={`chip ${kidFilter === k.id ? 'chip-on' : ''}`} onClick={() => setKidFilter(k.id)}>{k.name}</button>)}
        </div>
      )}
      {!list.length && <Empty emoji="📰" title="Nothing yet"><p>When your kids finish homework or chores, it shows up here.</p></Empty>}
      {[...days.entries()].map(([d, es]) => (
        <section key={d} className="card">
          <h3>{niceDate(d)}</h3>
          {es.map((e) => {
            const k = kids.get(e.kid_id);
            const src = sourceOf(e);
            const text = e.kind === 'purchase' ? `bought ${purchaseName(e)}`
              : e.kind === 'reward' ? `cashed in ${e.reason.replace(/^Prize: /, '')}`
              : e.kind === 'refund' ? `got stars back: ${e.reason.replace(/^Refund: /, '')}`
              : e.kind === 'adjust' ? `${e.amount >= 0 ? 'got' : 'lost'} stars: ${e.reason}`
              : e.reason.replace(/^Finished: /, 'finished ').replace(/^Chore: /, 'did a chore: ');
            const status = e.status === 'pending' ? '⏳ waiting'
              : e.status === 'rejected' ? `✕ not approved${who(e.decided_by) ? ` by ${who(e.decided_by)}` : ''}`
              : e.kind === 'adjust' ? (who(e.decided_by) ? `by ${who(e.decided_by)}` : '')
              : (e.kind === 'earn' || e.kind === 'bonus') && who(e.decided_by) ? `✓ ${who(e.decided_by)}` : '';
            return (
              <div key={e.id} className="feed-row">
                {k && <Avatar config={k.avatar} size={30} headOnly />}
                <div className="grow">
                  <span><b>{k?.name}</b> {text}</span>
                  <div className="muted small">{SOURCE_LABEL[src]} · {fmtTime(e.created_at)}{status ? ` · ${status}` : ''}</div>
                  {e.note && <div className="hist-note">💬 {e.note}</div>}
                </div>
                <b className={e.amount >= 0 ? 'plus' : 'minus'}>{e.amount >= 0 ? '+' : '−'}{Math.abs(e.amount)}</b>
              </div>
            );
          })}
        </section>
      ))}
    </div>
  );
}

function AccountTab({ userId, familyId, email, hasKids, onSignOut, onFamilyChange, twoWallets, onTwoWallets }: {
  userId: string; familyId: string; email: string; hasKids: boolean; onSignOut: () => void; onFamilyChange: () => Promise<void>;
  twoWallets: boolean; onTwoWallets: (on: boolean) => void;
}) {
  const [parents, setParents] = useState<FamilyParent[]>([]);
  const [name, setName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [code, setCode] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [voices, setVoices] = useState(false);
  const { run, busy } = useAction();
  const load = useCallback(async () => {
    const ps = await api.familyParents();
    setParents(ps);
    setName(ps.find((p) => p.is_me)?.display_name || '');
  }, []);
  useEffect(() => { run(load); }, [load, run]);
  const me = parents.find((p) => p.is_me);
  const iAmOwner = !!me?.is_owner;
  const alone = parents.length <= 1;

  return (
    <div className="screen">
      <h1 className="screen-title">Account</h1>
      <div className="card">
        <p>Signed in as <b>{email}</b></p>
        <label className="field"><span>Your name <em className="muted">(kids see "Approved by …")</em></span>
          <div className="row">
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder="e.g. Mom, Dad, Grandma" />
            <button className="btn" disabled={busy || !name.trim() || name === me?.display_name} onClick={() => run(async () => { await api.setDisplayName(name); await load(); }, 'Saved')}>Save</button>
          </div>
        </label>
        <button className="btn" onClick={onSignOut}>Sign out</button>
      </div>

      <div className="card">
        <h3>👨‍👩‍👧 Parents in this family</h3>
        {parents.map((p) => (
          <div key={p.id} className="approve-row">
            <span className="prize-emoji">{p.is_owner ? '👑' : '🧑'}</span>
            <div className="grow"><b>{p.display_name || 'Parent'}</b>{p.is_me && <span className="muted"> (you)</span>}<div className="muted small">{p.is_owner ? 'Main account' : 'Parent'}</div></div>
            {!p.is_owner && (iAmOwner || p.is_me) && (
              <button className="btn btn-small danger" disabled={busy} onClick={() => confirm(p.is_me ? 'Leave this family? You will no longer see the kids.' : `Remove ${p.display_name || 'this parent'}?`) && run(async () => {
                await api.removeParent(p.id);
                if (p.is_me) await onFamilyChange(); else await load();
              }, p.is_me ? 'You left the family' : 'Removed')}>{p.is_me ? 'Leave' : 'Remove'}</button>
            )}
          </div>
        ))}
        <p className="muted small">Every parent can add homework and chores, approve stars, and manage prizes. Each approval shows who did it.</p>

        <h3>Invite another parent</h3>
        {code ? (
          <div className="invite-code">
            <p>Share this code. It works once, for 14 days:</p>
            <div className="code-big">{code}</div>
            <p className="muted small">They open Gold Star Groove, tap <b>New account</b>, and enter the code. {inviteEmail && `Or they can just sign up with ${inviteEmail} and they'll join automatically.`}</p>
            {'share' in navigator && <button className="btn" onClick={() => navigator.share({ text: `Join our family on Gold Star Groove! Tap "New account" and use invite code ${code}: ${location.href.split('#')[0]}` }).catch(() => {})}>Share…</button>}
            <button className="btn btn-ghost" onClick={() => { setCode(''); setInviteEmail(''); }}>Done</button>
          </div>
        ) : (
          <>
            <label className="field"><span>Their email <em className="muted">(optional — they join automatically when they sign up with it)</em></span>
              <input type="email" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} placeholder="other.parent@example.com" />
            </label>
            <button className="btn btn-primary" disabled={busy} onClick={() => run(async () => setCode(await api.createInvite(inviteEmail)))}>Create invite code</button>
          </>
        )}
      </div>

      {alone && !hasKids && (
        <div className="card">
          <h3>Have an invite code?</h3>
          <p className="muted small">If another parent already set up your kids, join their family here.</p>
          <div className="row">
            <input value={joinCode} onChange={(e) => setJoinCode(e.target.value.toUpperCase())} maxLength={6} placeholder="K7PX2M" />
            <button className="btn btn-primary" disabled={busy || joinCode.trim().length < 6} onClick={() => run(async () => { await api.joinFamily(joinCode); setJoinCode(''); await onFamilyChange(); }, 'You joined the family! 🎉')}>Join</button>
          </div>
        </div>
      )}

      <div className="card">
        <h3>💰 Wallets</h3>
        <label className="toggle"><input type="checkbox" checked={twoWallets} onChange={(e) => onTwoWallets(e.target.checked)} />
          <span>Two wallets: ⭐ Stars and 💵 Prize Bucks</span></label>
        <p className="muted small">{twoWallets
          ? 'Every task earns the same amount of both. Stars buy avatar items and backgrounds; Prize Bucks buy real prizes, so kids never have to choose between them.'
          : 'One shared wallet: avatar items and real prizes are bought with the same stars.'}</p>
      </div>

      <div className="card">
        <h3>🎙️ Hebrew voices</h3>
        <p className="muted small">Record your own voice for Hebrew words. Kids with Hebrew turned on will hear you instead of the device voice.</p>
        <button className="btn" onClick={() => setVoices(true)}>🎙️ Record Hebrew words</button>
      </div>
      <Sheet open={voices} onClose={() => setVoices(false)} title="🎙️ Hebrew voices">
        {voices && <HebrewVoices familyId={familyId} userId={userId} />}
      </Sheet>

      <div className="card">
        <h3>How it works</h3>
        <ul className="help-list">
          <li>⭐ Homework earns 5 (quick), 10 (medium) or 25 (big) stars, plus bonuses for finishing early, clearing the day, and streaks.</li>
          <li>🧹 Chores earn the stars you set. They can repeat every day, on certain days, or once a week. Missed chores just disappear (and reset the streak).</li>
          <li>✅ Stars stay <i>pending</i> until a parent approves them. Tap the star amount to change it or add a note before approving.</li>
          <li>📸 Mark a chore "photo required" and your kid snaps a picture to check it off.</li>
          <li>🛍️ Kids spend stars on avatar items, backgrounds and real prizes, and can suggest new prizes for you to price.</li>
          <li>🔒 On a shared device, each kid picks their profile and enters their PIN. Getting back to Parent mode needs your password.</li>
        </ul>
        <p className="muted small">Account id: {userId.slice(0, 8)}</p>
      </div>
    </div>
  );
}

function KidsTab({ kids, familyId, onOpen, reload, onPreview }: { kids: Kid[]; familyId: string; onOpen: (id: string) => void; reload: () => Promise<void>; onPreview: () => void }) {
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
    const k = await api.createKid(familyId, name.trim(), avatar);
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
      <button className="card preview-card" onClick={onPreview}>
        <span className="preview-card-emoji">👀</span>
        <span className="grow">
          <b>Preview practice</b>
          <span className="muted small">Try any Math level, Hebrew or Social skills lesson and quiz, just like your kids see it. Nothing is saved.</span>
        </span>
        <span className="chev">›</span>
      </button>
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
  { emoji: '🍳', title: 'Breakfast in bed', cost: 120 },
  { emoji: '🎳', title: 'Bowling or mini golf', cost: 400 },
  { emoji: '👯', title: 'Sleepover with a friend', cost: 350 },
  { emoji: '📚', title: 'New book of my choice', cost: 200 },
  { emoji: '🛝', title: 'Trip to the park', cost: 150 },
  { emoji: '🎮', title: 'New game or toy', cost: 500 },
  { emoji: '💵', title: '$5 allowance bonus', cost: 300 },
];

function PrizesTab({ rewards, kids, familyId, twoWallets, reload }: { rewards: Reward[]; kids: Kid[]; familyId: string; twoWallets: boolean; reload: () => Promise<void> }) {
  const C = cur(twoWallets, 'bucks');
  const [edit, setEdit] = useState<Partial<Reward> | null>(null);
  const { run, busy } = useAction();
  const save = () => edit && run(async () => {
    await api.saveReward({ ...edit, parent_id: familyId, title: edit.title?.trim() || 'Prize', cost: Math.max(0, Math.round(edit.cost || 0)) });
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
            {prizePhotos(r).length ? <Photo path={prizePhotos(r)[0]} size={56} alt={r.title} /> : <span className="prize-emoji">{r.emoji}</span>}
            <div className="prize-main">
              <b>{r.title}</b>
              <small className="muted">{C} {r.cost}{prizePhotos(r).length > 1 ? ` · 📷 ${prizePhotos(r).length}` : ''} · {r.kid_id ? `Only ${kids.find((k) => k.id === r.kid_id)?.name}` : 'All kids'}{r.active ? '' : ' · hidden'}</small>
            </div>
            <button className="btn btn-small" onClick={() => setEdit(r)}>Edit</button>
          </div>
        ))}
      </div>
      <button className="btn btn-primary btn-lg" onClick={() => setEdit({ emoji: '🎁', title: '', cost: 50, active: true, kid_id: null })}>+ New prize</button>

      <h2 className="group-title">Ideas — tap to add</h2>
      <div className="chip-row">
        {PRIZE_IDEAS.filter((p) => !rewards.some((r) => r.title === p.title)).map((p) => (
          <button key={p.title} className="chip" onClick={() => setEdit({ ...p, active: true, kid_id: null })}>{p.emoji} {p.title} · {C}{p.cost}</button>
        ))}
      </div>

      <Sheet open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? 'Edit prize' : 'New prize'}>
        {edit && (
          <div className="form">
            <div className="field photo-hint"><span>📷 Photos <em className="muted">(optional, up to 3 — show the real thing!)</em></span>
              <MultiPhotoInput folder={`family/${familyId}`} value={prizePhotos(edit)} onChange={(photo_paths) => setEdit({ ...edit, photo_paths })} label="📷 Add photo" />
            </div>
            <label className="field"><span>Prize</span><input value={edit.title || ''} onChange={(e) => setEdit({ ...edit, title: e.target.value })} placeholder="e.g. Extra screen time" /></label>
            <div className="field"><span>Emoji</span>
              <div className="icon-pick">{['🎁', '📱', '🍕', '🍦', '🌙', '🎬', '🧹', '🛝', '🎮', '💵', '🧸', '📚', '🎨', '⚽', '🏊', '🍪', '🎡', '👯'].map((em) => (
                <button key={em} className={edit.emoji === em ? 'on' : ''} onClick={() => setEdit({ ...edit, emoji: em })}>{em}</button>
              ))}</div>
            </div>
            <label className="field"><span>Cost in {curName(twoWallets, 'bucks')}</span><input type="number" min={0} value={edit.cost ?? 0} onChange={(e) => setEdit({ ...edit, cost: +e.target.value })} /></label>
            <p className="muted small">Tip: a typical day of homework earns about 20–40. Small prizes at 30–80, big ones at 300+ teach saving up.</p>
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
