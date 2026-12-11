import { useEffect, useRef, useState } from 'react';

export interface Pad { w: number; h: number; strokes: number[][] }
const MAX_POINTS = 6000;

/** Height of the big pad: the whole screen, minus the problem line and the buttons. */
const bigHeight = () => Math.max(300, window.innerHeight - 150);

/** A finger/pencil drawing pad. Strokes are kept as [x1, y1, x2, y2, …] so a grown-up can see the work later. */
export function ScratchPad({ value, onChange, height: small = 220, big = false, onBig, title }: {
  value: Pad | null; onChange: (p: Pad) => void; height?: number;
  /** Shown big: fills the screen. onBig shows the Bigger / Smaller button. */
  big?: boolean; onBig?: (big: boolean) => void;
  /** The problem, shown above the big pad so the kid can still see it. */
  title?: string;
}) {
  const height = big ? bigHeight() : small;
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [w, setW] = useState(320);
  const drawing = useRef<number[] | null>(null);
  const strokes = value?.strokes || [];
  // the saved pad keeps the tallest size used, so work done big still shows in full for grown-ups
  const savedH = Math.round(Math.max(height * (value?.w ? value.w / w : 1), value?.h || 0));

  useEffect(() => {
    const el = wrap.current; if (!el) return;
    const ro = new ResizeObserver(() => setW(Math.max(200, Math.floor(el.clientWidth))));
    ro.observe(el);
    return () => ro.disconnect();
  }, [big]);

  // redraw
  useEffect(() => {
    const c = canvas.current; if (!c) return;
    const dpr = window.devicePixelRatio || 1;
    c.width = w * dpr; c.height = height * dpr;
    const ctx = c.getContext('2d')!;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, height);
    // scale old strokes if the pad width changed
    const k = value?.w ? w / value.w : 1;
    ctx.strokeStyle = '#2d2140'; ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const st of strokes) drawStroke(ctx, st, k);
  }, [w, height, strokes, value?.w]);

  const point = (e: React.PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect();
    return [Math.round(e.clientX - r.left), Math.round(e.clientY - r.top)];
  };
  const total = strokes.reduce((n, s) => n + s.length / 2, 0);

  return (
    <div className={`pad ${big ? 'pad-big' : ''}`} ref={wrap}>
      {big && title && <div className="pad-title">{title}</div>}
      <canvas ref={canvas} style={{ width: w, height, touchAction: 'none' }}
        onPointerDown={(e) => {
          if (total > MAX_POINTS) return;
          (e.target as HTMLElement).setPointerCapture(e.pointerId);
          drawing.current = point(e);
        }}
        onPointerMove={(e) => {
          const d = drawing.current; if (!d) return;
          const [x, y] = point(e);
          const lx = d[d.length - 2], ly = d[d.length - 1];
          if (Math.abs(x - lx) + Math.abs(y - ly) < 3) return;
          d.push(x, y);
          const ctx = canvas.current!.getContext('2d')!;
          ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(x, y); ctx.stroke();
        }}
        onPointerUp={() => {
          const d = drawing.current; drawing.current = null;
          if (!d) return;
          if (d.length === 2) d.push(d[0] + 1, d[1] + 1); // a dot
          const k = value?.w ? value.w / w : 1;
          onChange({ w: value?.w || w, h: savedH, strokes: [...strokes, k === 1 ? d : d.map((n) => Math.round(n * k))] });
        }}
      />
      <div className="pad-tools">
        <span className="muted small">{big ? '' : '✏️ Scratch pad'}</span>
        {onBig && (big
          ? <button type="button" className="btn btn-small" onClick={() => onBig(false)} aria-label="Make the scratch pad smaller">🔽 Smaller</button>
          : <button type="button" className="btn btn-small" onClick={() => onBig(true)} aria-label="Make the scratch pad bigger">⤢ Bigger</button>)}
        <button type="button" className="btn btn-small btn-ghost" disabled={!strokes.length} onClick={() => onChange({ w: value?.w || w, h: savedH, strokes: strokes.slice(0, -1) })}>↩️ Undo</button>
        <button type="button" className="btn btn-small btn-ghost" disabled={!strokes.length} onClick={() => onChange({ w: value?.w || w, h: big ? savedH : small, strokes: [] })}>🧽 Clear</button>
      </div>
    </div>
  );
}

function drawStroke(ctx: CanvasRenderingContext2D, st: number[], k: number) {
  ctx.beginPath();
  ctx.moveTo(st[0] * k, st[1] * k);
  for (let i = 2; i < st.length; i += 2) ctx.lineTo(st[i] * k, st[i + 1] * k);
  ctx.stroke();
}

/** Read-only picture of a saved pad (for grown-ups). */
export function PadView({ pad, width = 300 }: { pad: Pad; width?: number }) {
  return (
    <svg viewBox={`0 0 ${pad.w} ${pad.h}`} width={width} height={(width * pad.h) / pad.w} className="pad-view">
      {pad.strokes.map((s, i) => (
        <polyline key={i} points={s.join(' ')} fill="none" stroke="#2d2140" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
      ))}
    </svg>
  );
}
