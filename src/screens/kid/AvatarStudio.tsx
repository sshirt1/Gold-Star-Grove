import { useMemo, useState } from 'react';
import { useKid } from './KidContext';
import * as api from '../../lib/api';
import { Avatar } from '../../avatar/Avatar';
import { withDefaults, type AvatarConfig } from '../../avatar/types';
import {
  ITEMS, CLOTH_COLORS, EYE_COLORS, HAIR_COLORS, SKIN_TONES, unlockText, type Item, type Slot,
} from '../../avatar/catalog';
import { Sheet, useAction } from '../../components/ui';
import { METAL_COLORS, METAL_PACK, METAL_PACK_PRICE, METALS, swatchBg } from '../../avatar/kit';
import { points } from '../../lib/stats';
import { burst, sounds } from '../../lib/fx';

type Cat = { id: string; label: string; emoji: string; slots: { slot: Slot; title?: string }[]; colors?: { field: keyof AvatarConfig; list: string[]; title: string }[] };

const CATS: Cat[] = [
  { id: 'face', label: 'Face', emoji: '🙂', slots: [{ slot: 'eyes', title: 'Eyes' }, { slot: 'brows', title: 'Eyebrows' }, { slot: 'mouth', title: 'Mouth' }],
    colors: [{ field: 'skin', list: SKIN_TONES, title: 'Skin tone' }, { field: 'eyeColor', list: EYE_COLORS, title: 'Eye color' }] },
  { id: 'hair', label: 'Hair', emoji: '💇', slots: [{ slot: 'hair' }], colors: [{ field: 'hairColor', list: HAIR_COLORS, title: 'Hair color' }] },
  { id: 'top', label: 'Tops', emoji: '👕', slots: [{ slot: 'top' }], colors: [{ field: 'topColor', list: CLOTH_COLORS, title: 'Color' }] },
  { id: 'bottom', label: 'Bottoms', emoji: '👖', slots: [{ slot: 'bottom' }], colors: [{ field: 'bottomColor', list: CLOTH_COLORS, title: 'Color' }] },
  { id: 'shoes', label: 'Shoes', emoji: '👟', slots: [{ slot: 'shoes' }], colors: [{ field: 'shoesColor', list: CLOTH_COLORS, title: 'Color' }] },
  { id: 'hat', label: 'Hats', emoji: '🎩', slots: [{ slot: 'hat' }], colors: [{ field: 'hatColor', list: CLOTH_COLORS, title: 'Color' }] },
  { id: 'glasses', label: 'Glasses', emoji: '🕶️', slots: [{ slot: 'glasses' }] },
  { id: 'jewelry', label: 'Jewelry', emoji: '💎', slots: [{ slot: 'earrings', title: 'Earrings' }, { slot: 'necklace', title: 'Necklaces' }, { slot: 'bracelet', title: 'Bracelets' }] },
  { id: 'back', label: 'Wings & more', emoji: '🦋', slots: [{ slot: 'back' }], colors: [{ field: 'backColor', list: CLOTH_COLORS, title: 'Color' }] },
  { id: 'pet', label: 'Pets', emoji: '🐾', slots: [{ slot: 'pet' }] },
];

const HEAD_SLOTS: Slot[] = ['eyes', 'brows', 'mouth', 'hair', 'hat', 'glasses', 'earrings'];

export function AvatarStudio() {
  const { kid, owned, ledger, reload, setKid, twoWallets } = useKid();
  const { run, busy } = useAction();
  const saved = withDefaults(kid.avatar);
  const [draft, setDraft] = useState<AvatarConfig>(saved);
  const [cat, setCat] = useState('hair');
  const [locked, setLocked] = useState<Item | null>(null);
  const [metalInfo, setMetalInfo] = useState(false);
  const hasMetal = owned.has(METAL_PACK);
  const { stars: balance } = points(ledger, twoWallets);
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  const c = CATS.find((x) => x.id === cat)!;

  const set = (patch: Partial<AvatarConfig>) => { setDraft({ ...draft, ...patch }); sounds.tap(); };

  const pick = (it: Item) => {
    if (!owned.has(it.id)) { setLocked(it); return; }
    set({ [it.slot]: it.value } as Partial<AvatarConfig>);
  };

  const save = () => run(async () => {
    await api.saveLook(kid.id, draft, null);
    setKid({ ...kid, avatar: draft });
    burst(0.5, 0.35);
    sounds.check();
  }, 'Avatar saved! ✨');

  const randomize = () => {
    const next = { ...draft };
    const choose = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
    (['hair', 'top', 'bottom', 'shoes', 'hat', 'glasses', 'eyes', 'mouth', 'earrings', 'necklace', 'back', 'pet'] as Slot[]).forEach((slot) => {
      const opts = ITEMS.filter((i) => i.slot === slot && owned.has(i.id));
      if (opts.length) (next as unknown as Record<string, string>)[slot] = choose(opts).value;
    });
    next.hairColor = choose(HAIR_COLORS);
    next.topColor = choose(CLOTH_COLORS);
    next.bottomColor = choose(CLOTH_COLORS);
    next.shoesColor = choose(CLOTH_COLORS);
    next.hatColor = choose(CLOTH_COLORS);
    setDraft(next);
    sounds.tap();
  };

  const counts = useMemo(() => {
    const m: Record<string, [number, number]> = {};
    CATS.forEach((ct) => {
      const items = ITEMS.filter((i) => ct.slots.some((s) => s.slot === i.slot));
      m[ct.id] = [items.filter((i) => owned.has(i.id)).length, items.length];
    });
    return m;
  }, [owned]);

  return (
    <div className="screen studio">
      <div className="studio-stage card">
        <div className="studio-avatar"><Avatar config={draft} size={210} /></div>
        <div className="studio-actions">
          <button className="btn" onClick={randomize}>🎲 Surprise me</button>
          {dirty && <button className="btn" onClick={() => setDraft(saved)}>↩️ Undo</button>}
          <button className="btn btn-primary" disabled={!dirty || busy} onClick={save}>{dirty ? '💾 Save look' : '✓ Saved'}</button>
        </div>
      </div>

      <div className="cat-tabs">
        {CATS.map((ct) => (
          <button key={ct.id} className={cat === ct.id ? 'on' : ''} onClick={() => setCat(ct.id)}>
            <span>{ct.emoji}</span><small>{ct.label}</small>
            <em>{counts[ct.id][0]}/{counts[ct.id][1]}</em>
          </button>
        ))}
      </div>

      <div className="card studio-panel">
        {c.colors?.map((col) => (
          <div key={col.field} className="swatch-block">
            <h3>{col.title}</h3>
            <div className="swatches">
              {col.list.map((hex) => (
                <button key={hex} className={`swatch ${draft[col.field] === hex ? 'on' : ''}`} style={{ background: hex }}
                  onClick={() => set({ [col.field]: hex } as Partial<AvatarConfig>)} aria-label={hex} />
              ))}
            </div>
            {col.field !== 'skin' && col.field !== 'eyeColor' && (
              <div className="swatches metal-row">
                {METAL_COLORS.map((m) => (
                  <button key={m} className={`swatch metal ${draft[col.field] === m ? 'on' : ''} ${hasMetal ? '' : 'locked'}`} style={{ background: swatchBg(m) }}
                    title={METALS[m.slice(6)].name} aria-label={METALS[m.slice(6)].name}
                    onClick={() => hasMetal ? set({ [col.field]: m } as Partial<AvatarConfig>) : setMetalInfo(true)}>{hasMetal ? '' : '🔒'}</button>
                ))}
                <span className="muted small">✨ Metallic{hasMetal ? '' : ' (Shop)'}</span>
              </div>
            )}
          </div>
        ))}
        {cat === 'face' && (
          <div className="swatch-block">
            <h3>Extras</h3>
            <div className="chip-row">
              <button className={`chip ${draft.blush ? 'chip-on' : ''}`} onClick={() => set({ blush: !draft.blush })}>😊 Rosy cheeks</button>
              <button className={`chip ${draft.freckles ? 'chip-on' : ''}`} onClick={() => set({ freckles: !draft.freckles })}>✨ Freckles</button>
            </div>
          </div>
        )}
        {c.slots.map(({ slot, title }) => (
          <div key={slot}>
            {title && <h3>{title}</h3>}
            <div className="option-grid">
              {ITEMS.filter((i) => i.slot === slot).map((it) => {
                const have = owned.has(it.id);
                const on = draft[slot as keyof AvatarConfig] === it.value;
                return (
                  <button key={it.id} className={`option ${on ? 'on' : ''} ${have ? '' : 'locked'}`} onClick={() => pick(it)} title={it.name}>
                    <Avatar config={{ ...draft, [slot]: it.value }} size={HEAD_SLOTS.includes(slot) ? 70 : 64} headOnly={HEAD_SLOTS.includes(slot)} />
                    <span className="option-name">{it.name}</span>
                    {!have && <span className="option-lock">{it.unlock ? '🏆' : `★${it.price}`}</span>}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <Sheet open={!!locked} onClose={() => setLocked(null)} title={locked?.unlock ? 'Locked 🏆' : 'Get it in the shop'}>
        {locked && (
          <div className="center">
            <Avatar config={{ ...draft, [locked.slot]: locked.value }} size={140} />
            <h2>{locked.name}</h2>
            {locked.unlock ? (
              <p>This one unlocks when you <b>{unlockText(locked.unlock).toLowerCase()}</b>. Keep going!</p>
            ) : balance >= locked.price ? (
              <>
                <p>It costs <b>★ {locked.price}</b>. You have <b>★ {balance}</b>.</p>
                <button className="btn btn-gold btn-lg" disabled={busy} onClick={() => run(async () => {
                  await api.buyItem(kid.id, locked.id, locked.price);
                  sounds.coin(); burst(0.5, 0.5);
                  await reload(['ledger', 'owned']);
                  setDraft({ ...draft, [locked.slot]: locked.value });
                  setLocked(null);
                }, 'You got it! Don\'t forget to save your look.')}>Buy for ★ {locked.price}</button>
              </>
            ) : (
              <p>It costs <b>★ {locked.price}</b>. You need <b>{locked.price - balance}</b> more stars. Finish homework to earn them!</p>
            )}
          </div>
        )}
      </Sheet>

      <Sheet open={metalInfo} onClose={() => setMetalInfo(false)} title="✨ Metallic colors">
        <div className="center">
          <div className="swatches" style={{ justifyContent: 'center' }}>
            {METAL_COLORS.map((m) => <span key={m} className="swatch metal big" style={{ background: swatchBg(m) }} />)}
          </div>
          <p>Gold, silver, bronze and rose gold for hair, clothes, shoes, hats and wings.</p>
          {balance >= METAL_PACK_PRICE ? (
            <button className="btn btn-gold btn-lg" disabled={busy} onClick={() => run(async () => {
              await api.buyItem(kid.id, METAL_PACK, METAL_PACK_PRICE);
              sounds.coin(); burst(0.5, 0.5);
              await reload(['ledger', 'owned']);
              setMetalInfo(false);
            }, 'Shiny! Tap a metallic color to try it.')}>Buy for ★ {METAL_PACK_PRICE}</button>
          ) : (
            <p>It costs <b>★ {METAL_PACK_PRICE}</b>. You need <b>{METAL_PACK_PRICE - balance}</b> more stars.</p>
          )}
        </div>
      </Sheet>
    </div>
  );
}
