import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { ART, ERASER, MAX_OPS, PALETTE, SIZES, drawStroke, floodFill, renderArt, type Op } from './engine';

export type Tool = 'pen' | 'fill' | 'eraser';

/** The drawing paper: pen, paint bucket, eraser, undo and clear. `overlay` is SVG drawn on top in 0..400 space. */
export function DrawCanvas({ ops, onChange, overlay, tool: toolIn, onTool, reserve = 250 }: {
  ops: Op[]; onChange: (ops: Op[]) => void; overlay?: ReactNode;
  tool?: Tool; onTool?: (t: Tool) => void;
  /** Screen height kept free for other things (instructions, buttons). */
  reserve?: number;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState(320);
  const [toolOwn, setToolOwn] = useState<Tool>('pen');
  const tool = toolIn ?? toolOwn;
  const setTool = (t: Tool) => { setToolOwn(t); onTool?.(t); };
  const [color, setColor] = useState(PALETTE[0]);
  const [width, setWidth] = useState(SIZES[1]);
  const live = useRef<number[] | null>(null);
  const activeId = useRef<number | null>(null);
  const penSeen = useRef(false);
  const drawn = useRef<Op[]>([]);

  useLayoutEffect(() => {
    const el = wrap.current; if (!el) return;
    const fit = () => setSize(Math.max(240, Math.min(el.clientWidth, window.innerHeight - reserve, 700)));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    window.addEventListener('resize', fit);
    return () => { ro.disconnect(); window.removeEventListener('resize', fit); };
  }, [reserve]);

  // Draw only what's new when a stroke is added; replay everything after undo / clear.
  useEffect(() => {
    const c = cv.current; if (!c) return;
    const ctx = c.getContext('2d', { willReadFrequently: true })!;
    const prev = drawn.current;
    const appended = ops.length >= prev.length && prev.every((o, i) => o === ops[i]);
    if (appended && prev.length) {
      for (const op of ops.slice(prev.length)) op.t === 'p' ? drawStroke(ctx, op) : floodFill(ctx, op.x, op.y, op.c);
    } else renderArt(ctx, ops);
    drawn.current = ops;
  }, [ops]);

  const endStroke = () => {
    const d = live.current; live.current = null; activeId.current = null;
    if (d) onChange([...ops, { t: 'p', c: penColor, w: width, p: d }]);
  };
  const pt = (e: { clientX: number; clientY: number }) => {
    const r = cv.current!.getBoundingClientRect();
    return [Math.round(((e.clientX - r.left) * ART) / r.width), Math.round(((e.clientY - r.top) * ART) / r.height)];
  };
  const full = ops.length >= MAX_OPS;
  const penColor = tool === 'eraser' ? ERASER : color;

  return (
    <div className="draw" ref={wrap}>
      <div className="draw-paper" style={{ width: size, height: size }}>
        <canvas ref={cv} width={ART} height={ART} style={{ width: size, height: size, touchAction: 'none' }}
          onPointerDown={(e) => {
            // One finger at a time: a palm or second finger is ignored while a line is being drawn.
            if (full || activeId.current !== null) return;
            // Once a stylus (e.g. Apple Pencil) is used, fingers on the paper are ignored: palm rejection.
            if (e.pointerType === 'pen') penSeen.current = true;
            else if (e.pointerType === 'touch' && penSeen.current) return;
            if (!e.isPrimary && e.pointerType === 'touch') return;
            const [x, y] = pt(e);
            if (tool === 'fill') { onChange([...ops, { t: 'f', c: color, x, y }]); return; }
            try { (e.target as HTMLElement).setPointerCapture(e.pointerId); } catch { /* fine */ }
            activeId.current = e.pointerId;
            live.current = [x, y];
            drawStroke(cv.current!.getContext('2d')!, { t: 'p', c: penColor, w: width, p: [x, y] });
          }}
          onPointerMove={(e) => {
            const d = live.current; if (!d || e.pointerId !== activeId.current) return;
            // Fast strokes: use every point the screen recorded (smooth lines on 120 Hz iPads).
            const evs = (e.nativeEvent.getCoalescedEvents?.() as PointerEvent[] | undefined)?.length ? e.nativeEvent.getCoalescedEvents() : [e.nativeEvent];
            const ctx = cv.current!.getContext('2d')!;
            for (const ev of evs) {
              const [x, y] = pt(ev);
              const lx = d[d.length - 2], ly = d[d.length - 1];
              if (Math.abs(x - lx) + Math.abs(y - ly) < 4) continue;
              d.push(x, y);
              drawStroke(ctx, { t: 'p', c: penColor, w: width, p: [lx, ly, x, y] });
            }
          }}
          onPointerUp={(e) => { if (e.pointerId === activeId.current) endStroke(); }}
          // iPadOS sometimes interrupts a touch (a system gesture): keep the line drawn so far.
          onPointerCancel={(e) => { if (e.pointerId === activeId.current) endStroke(); }}
          onLostPointerCapture={(e) => { if (e.pointerId === activeId.current) endStroke(); }}
          onContextMenu={(e) => e.preventDefault()}
        />
        {overlay && <svg className="draw-overlay" viewBox="0 0 400 400" width={size} height={size} aria-hidden>{overlay}</svg>}
      </div>

      <div className="draw-tools">
        <button className={`tool ${tool === 'pen' ? 'on' : ''}`} onClick={() => setTool('pen')} aria-label="Crayon">✏️<small>Draw</small></button>
        <button className={`tool ${tool === 'fill' ? 'on' : ''}`} onClick={() => setTool('fill')} aria-label="Paint bucket">🪣<small>Fill</small></button>
        <button className={`tool ${tool === 'eraser' ? 'on' : ''}`} onClick={() => setTool('eraser')} aria-label="Eraser">🧽<small>Erase</small></button>
        <span className="tool-sep" />
        {SIZES.map((s) => (
          <button key={s} className={`tool size ${width === s ? 'on' : ''}`} onClick={() => { setWidth(s); if (tool === 'fill') setTool('pen'); }} aria-label={`Size ${s}`}>
            <span style={{ width: 6 + s / 2, height: 6 + s / 2, background: tool === 'eraser' ? '#ccc' : color }} />
          </button>
        ))}
        <span className="tool-sep" />
        <button className="tool" disabled={!ops.length} onClick={() => onChange(ops.slice(0, -1))} aria-label="Undo">↩️<small>Undo</small></button>
        <button className="tool" disabled={!ops.length} onClick={() => { if (confirm('Clear the whole picture?')) onChange([]); }} aria-label="Clear">🗑️<small>Clear</small></button>
      </div>
      <div className="draw-colors">
        {PALETTE.map((c) => (
          <button key={c} className={`swatch ${color === c && tool !== 'eraser' ? 'on' : ''}`} style={{ background: c }} aria-label={`Color ${c}`}
            onClick={() => { setColor(c); if (tool === 'eraser') setTool('pen'); }} />
        ))}
      </div>
      {full && <p className="muted small center">This picture is full! Undo some lines or save it.</p>}
    </div>
  );
}
