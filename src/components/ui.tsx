import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ICON_GROUPS } from '../lib/subjects';

// ---------------- Modal / bottom sheet ----------------
export function Sheet({
  open, onClose, title, children, wide,
}: { open: boolean; onClose: () => void; title?: ReactNode; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    // Keep the page behind still while the sheet is open (phones scroll the page otherwise).
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [open, onClose]);
  if (!open) return null;
  // Rendered at the top of the page (a portal) so it always covers the screen you're looking at,
  // even when opened from inside a card (cards use a blur effect that would otherwise trap it).
  const accent = getComputedStyle(document.querySelector('.app-bg') || document.documentElement).getPropertyValue('--accent');
  return createPortal(
    <div className="sheet-backdrop" style={accent ? ({ '--accent': accent } as React.CSSProperties) : undefined}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`sheet ${wide ? 'sheet-wide' : ''}`} role="dialog" aria-modal="true">
        <div className="sheet-head">
          <h2>{title}</h2>
          <button className="icon-btn sheet-close" onClick={onClose} aria-label="Close">✕</button>
        </div>
        <div className="sheet-body">{children}</div>
      </div>
    </div>,
    document.body,
  );
}

// ---------------- Toasts ----------------
type Toast = { id: number; text: string; kind: 'ok' | 'err' | 'info' };
const ToastCtx = createContext<(text: string, kind?: Toast['kind']) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((text: string, kind: Toast['kind'] = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, text, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === 'err' ? 5000 : 3000);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="toasts" aria-live="polite">
        {toasts.map((t) => <div key={t.id} className={`toast toast-${t.kind}`}>{t.text}</div>)}
      </div>
    </ToastCtx.Provider>
  );
}

/** Runs an async action and shows any error as a toast. */
export function useAction() {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const run = useCallback(
    async <T,>(fn: () => Promise<T>, okText?: string): Promise<T | undefined> => {
      setBusy(true);
      try {
        const r = await fn();
        if (okText) toast(okText, 'ok');
        return r;
      } catch (e) {
        toast(e instanceof Error ? e.message : String(e), 'err');
        return undefined;
      } finally {
        setBusy(false);
      }
    },
    [toast],
  );
  return { run, busy };
}

// ---------------- PIN pad ----------------
export function PinPad({ onDone, title, error }: { onDone: (pin: string) => void; title: string; error?: string }) {
  const [pin, setPin] = useState('');
  useEffect(() => { if (error) setPin(''); }, [error]);
  const press = (d: string) => {
    if (pin.length >= 4) return;
    const next = pin + d;
    setPin(next);
    if (next.length === 4) setTimeout(() => { onDone(next); setPin(''); }, 120);
  };
  return (
    <div className="pinpad">
      <p className="pin-title">{title}</p>
      <div className={`pin-dots ${error ? 'shake' : ''}`}>
        {[0, 1, 2, 3].map((i) => <span key={i} className={i < pin.length ? 'on' : ''} />)}
      </div>
      {error && <p className="err-text">{error}</p>}
      <div className="pin-keys">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
          <button key={d} onClick={() => press(d)}>{d}</button>
        ))}
        <span />
        <button onClick={() => press('0')}>0</button>
        <button onClick={() => setPin(pin.slice(0, -1))} aria-label="Delete">⌫</button>
      </div>
    </div>
  );
}

// ---------------- Charts ----------------
export function BarChart({
  data, color = 'var(--accent)', height = 140, format,
}: { data: { label: string; value: number; highlight?: boolean }[]; color?: string; height?: number; format: (v: number) => string }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="barchart" style={{ height }}>
      {data.map((d, i) => (
        <div className="bar-col" key={i} title={`${d.label}: ${format(d.value)}`}>
          <div className="bar-val">{d.value > 0 ? format(d.value) : ''}</div>
          <div className="bar-track">
            <div
              className="bar"
              style={{ height: `${(d.value / max) * 100}%`, background: d.highlight ? 'var(--gold)' : color, opacity: d.value ? 1 : 0.25, minHeight: 4 }}
            />
          </div>
          <div className="bar-label">{d.label}</div>
        </div>
      ))}
    </div>
  );
}

export function Ring({ value, size = 64, stroke = 8, children, color = 'var(--accent)' }: { value: number; size?: number; stroke?: number; children?: ReactNode; color?: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(0,0,0,0.08)" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(1, Math.max(0, value)))}
          transform={`rotate(-90 ${size / 2} ${size / 2})`} style={{ transition: 'stroke-dashoffset .6s ease' }}
        />
      </svg>
      <div className="ring-inner">{children}</div>
    </div>
  );
}

export function ProgressBar({ value, color }: { value: number; color?: string }) {
  return (
    <div className="pbar"><div style={{ width: `${Math.min(100, Math.max(0, value * 100))}%`, background: color }} /></div>
  );
}

export function StarCount({ n, pending }: { n: number; pending?: number }) {
  return (
    <span className="starcount">
      <span className="star-ico">★</span>{n}
      {pending ? <span className="pending-pts" title="Waiting for a grown-up to approve">+{pending} waiting</span> : null}
    </span>
  );
}

/** Shows ⭐ Stars and 💵 Prize Bucks (or just stars when the family uses one wallet). */
export function Wallet({ w, only }: { w: { stars: number; bucks: number; pending: number; two: boolean }; only?: 'stars' | 'bucks' }) {
  if (!w.two) return <StarCount n={w.stars} pending={w.pending} />;
  return (
    <span className="wallet">
      {only !== 'bucks' && <span className="starcount"><span className="star-ico">★</span>{w.stars}</span>}
      {only !== 'stars' && <span className="buckcount" title="Prize Bucks"><span className="buck-ico">💵</span>{w.bucks}</span>}
      {w.pending ? <span className="pending-pts" title="Waiting for a grown-up to approve">+{w.pending} waiting</span> : null}
    </span>
  );
}

/** Currency label for a price. */
export const cur = (two: boolean, wallet: 'stars' | 'bucks') => (two && wallet === 'bucks' ? '💵' : '★');
export const curName = (two: boolean, wallet: 'stars' | 'bucks', n = 2) =>
  two && wallet === 'bucks' ? (n === 1 ? 'Prize Buck' : 'Prize Bucks') : n === 1 ? 'star' : 'stars';

export function Empty({ emoji, title, children }: { emoji: string; title: string; children?: ReactNode }) {
  return (
    <div className="empty">
      <div className="empty-emoji">{emoji}</div>
      <h3>{title}</h3>
      {children}
    </div>
  );
}

/** Emoji picker with category chips (used for subjects and chores). */
export function IconPicker({ value, onChange, start = 0 }: { value: string; onChange: (icon: string) => void; start?: number }) {
  const initial = Math.max(0, ICON_GROUPS.findIndex((g) => g.icons.includes(value)));
  const [group, setGroup] = useState(value ? initial : start);
  return (
    <div className="icon-picker">
      <div className="chip-row">
        {ICON_GROUPS.map((g, i) => (
          <button key={g.name} type="button" className={`chip ${group === i ? 'chip-on' : ''}`} onClick={() => setGroup(i)}>{g.icons[0]} {g.name}</button>
        ))}
      </div>
      <div className="icon-pick">
        {ICON_GROUPS[group].icons.map((ic) => (
          <button key={ic} type="button" className={value === ic ? 'on' : ''} onClick={() => onChange(ic)}>{ic}</button>
        ))}
      </div>
    </div>
  );
}
