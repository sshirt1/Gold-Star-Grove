import { useMemo, useState } from 'react';
import type { LedgerEntry, Redemption } from '../lib/types';
import { itemById } from '../avatar/catalog';
import { bgById } from '../lib/themes';
import { niceDate, dayOf } from '../lib/dates';
import { Empty } from './ui';

export type Source = 'homework' | 'chore' | 'practice' | 'shop' | 'grownup';

export function sourceOf(e: LedgerEntry): Source {
  if (e.kind === 'purchase' || e.kind === 'reward' || e.kind === 'refund') return 'shop';
  if (e.chore_id || e.completion_id || e.reason.startsWith('Chore:') || e.reason === 'All chores done today!') return 'chore';
  if (e.practice_id || e.reason.startsWith('Hebrew') || e.reason.startsWith('Finished the lesson') || e.reason.startsWith('Practice:') || e.reason.startsWith('Quiz passed:') || / medal: /.test(e.reason)) return 'practice';
  if (e.assignment_id) return 'homework';
  return e.kind === 'adjust' ? 'grownup' : 'homework';
}

export const SOURCE_LABEL: Record<Source, string> = { homework: '📚 Homework', chore: '🧹 Chore', practice: '🧮 Practice', shop: '🛍️ Shop', grownup: '💛 From a grown-up' };

/** "Bought hair:wavy" → "Wavy (hair)" */
export function purchaseName(e: LedgerEntry) {
  if (e.kind !== 'purchase') return e.reason.replace(/^Prize: /, '');
  const id = e.reason.replace(/^Bought /, '');
  if (id.startsWith('bg:')) return `${bgById(id.slice(3)).name} background`;
  if (id === 'pack:metallic') return 'Metallic colors';
  const it = itemById(id);
  return it ? it.name : id;
}

const by = (names: Record<string, string>, id?: string | null) => (id && names[id] ? names[id] : null);

export function PurchaseHistory({ ledger, redemptions, names, two = false }: { ledger: LedgerEntry[]; redemptions: Redemption[]; names: Record<string, string>; two?: boolean }) {
  const buys = ledger.filter((e) => e.kind === 'purchase');
  const rows = [
    ...buys.map((e) => ({ id: e.id, at: e.created_at, icon: e.reason.includes('bg:') ? '🖼️' : '👕', title: purchaseName(e), cost: -e.amount, status: null as null | string })),
    ...redemptions.map((r) => ({
      id: r.id, at: r.created_at, icon: r.emoji, title: r.title, cost: r.cost,
      status: r.status === 'requested' ? '⏳ Waiting for a grown-up'
        : r.status === 'approved' ? `✅ Given${by(names, r.decided_by) ? ` by ${by(names, r.decided_by)}` : ''}`
        : `↩️ Not this time — stars returned${by(names, r.decided_by) ? ` (${by(names, r.decided_by)})` : ''}`,
    })),
  ].sort((a, b) => b.at.localeCompare(a.at));
  const spent = rows.reduce((t, r) => t + (r.status?.startsWith('↩️') ? 0 : r.cost), 0);
  if (!rows.length) return <Empty emoji="🛍️" title="Nothing bought yet"><p>Things bought in the shop will show up here.</p></Empty>;
  return (
    <div className="history">
      <p className="muted small">{rows.length} purchase{rows.length === 1 ? '' : 's'} · {spent} spent</p>
      {rows.map((r) => (
        <div key={r.id} className="hist-row">
          <span className="hist-icon">{r.icon}</span>
          <div className="grow">
            <b>{r.title}</b>
            <div className="muted small">{niceDate(dayOf(r.at))}{r.status ? ` · ${r.status}` : ''}</div>
          </div>
          <b className="minus">−{r.cost} {two && r.status ? '💵' : '★'}</b>
        </div>
      ))}
    </div>
  );
}

export function StarHistory({ ledger, names, limit = 150, onAdjust }: { ledger: LedgerEntry[]; names: Record<string, string>; limit?: number; onAdjust?: (e: LedgerEntry) => void }) {
  const [filter, setFilter] = useState<Source | 'all'>('all');
  const list = useMemo(
    () => ledger.filter((e) => filter === 'all' || sourceOf(e) === filter).sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, limit),
    [ledger, filter, limit],
  );
  return (
    <div className="history">
      <div className="chip-row">
        {(['all', 'homework', 'chore', 'practice', 'shop', 'grownup'] as const).map((f) => (
          <button key={f} className={`chip ${filter === f ? 'chip-on' : ''}`} onClick={() => setFilter(f)}>{f === 'all' ? 'All' : SOURCE_LABEL[f]}</button>
        ))}
      </div>
      {!list.length && <p className="muted">Nothing here yet.</p>}
      {list.map((e) => {
        const who = by(names, e.decided_by);
        const status = e.status === 'pending' ? '⏳ waiting for approval'
          : e.status === 'rejected' ? `✕ not approved${who ? ` by ${who}` : ''}`
          : e.kind === 'adjust' ? (who ? `adjusted by ${who}` : '')
          : (e.kind === 'earn' || e.kind === 'bonus') && who ? `✓ approved by ${who}` : '';
        return (
          <div key={e.id} className={`hist-row ${e.status}`}>
            <span className="hist-icon">{SOURCE_LABEL[sourceOf(e)].split(' ')[0]}</span>
            <div className="grow">
              <span>{e.kind === 'purchase' ? `Bought ${purchaseName(e)}` : e.reason}</span>
              <div className="muted small">{niceDate(dayOf(e.created_at))}{status ? ` · ${status}` : ''}</div>
              {e.note && <div className="hist-note">💬 {e.note}</div>}
            </div>
            <b className={e.amount >= 0 ? 'plus' : 'minus'}>{e.amount >= 0 ? '+' : '−'}{Math.abs(e.amount)} {e.wallet === 'bucks' ? '💵' : '★'}</b>
            {onAdjust && e.status === 'approved' && e.kind === 'earn' && (
              <button className="btn btn-small btn-ghost" onClick={() => onAdjust(e)} title="Adjust stars">✏️</button>
            )}
          </div>
        );
      })}
    </div>
  );
}
