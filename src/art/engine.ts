// Drawing engine: a picture is a list of operations replayed on an 800×800 canvas,
// so it looks the same everywhere (kid's screen, gallery, grown-up review).

/** Canvas size in pixels. Lesson guides are written in 0..400 and scaled ×2. */
export const ART = 800;
export const GUIDE_SCALE = ART / 400;

/** A pen (or eraser = white pen) stroke, or a paint-bucket fill. Points are [x, y, x, y, …] ints. */
export type Op = { t: 'p'; c: string; w: number; p: number[] } | { t: 'f'; c: string; x: number; y: number };
export interface Art { v: 1; ops: Op[] }

export const PALETTE = [
  '#222233', '#8a8f99', '#e63946', '#ff9f43', '#ffd23f', '#3fae5a', '#1f7a3a',
  '#8fd3ff', '#2f6fe0', '#8e5bd8', '#ff8cc6', '#8d6748', '#f2c9a0', '#ffffff',
];
export const SIZES = [8, 18, 34];
export const ERASER = '#ffffff';
export const MAX_OPS = 1500;

export function drawStroke(ctx: CanvasRenderingContext2D, op: Extract<Op, { t: 'p' }>) {
  ctx.strokeStyle = op.c; ctx.fillStyle = op.c; ctx.lineWidth = op.w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const p = op.p;
  if (p.length <= 2) { ctx.beginPath(); ctx.arc(p[0], p[1], op.w / 2, 0, Math.PI * 2); ctx.fill(); return; }
  ctx.beginPath(); ctx.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]);
  ctx.stroke();
}

const hex = (c: string) => { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };

/** Paint bucket: fills the area around (x, y) that is about the same color. */
export function floodFill(ctx: CanvasRenderingContext2D, x0: number, y0: number, color: string) {
  const W = ctx.canvas.width, H = ctx.canvas.height;
  x0 = Math.round(x0); y0 = Math.round(y0);
  if (x0 < 0 || y0 < 0 || x0 >= W || y0 >= H) return;
  const img = ctx.getImageData(0, 0, W, H);
  const d = img.data;
  const i0 = (y0 * W + x0) * 4;
  const tr = d[i0], tg = d[i0 + 1], tb = d[i0 + 2];
  const [fr, fg, fb] = hex(color);
  if (Math.abs(tr - fr) + Math.abs(tg - fg) + Math.abs(tb - fb) < 6) return;
  const TOL = 110;
  const same = (i: number) => Math.abs(d[i] - tr) + Math.abs(d[i + 1] - tg) + Math.abs(d[i + 2] - tb) <= TOL;
  const mask = new Uint8Array(W * H);
  const stack = [x0, y0];
  while (stack.length) {
    const y = stack.pop()!, x = stack.pop()!;
    let l = x;
    while (l >= 0 && !mask[y * W + l] && same((y * W + l) * 4)) l--;
    l++;
    let r = x;
    while (r < W && !mask[y * W + r] && same((y * W + r) * 4)) r++;
    for (let k = l; k < r; k++) {
      mask[y * W + k] = 1;
      if (y > 0 && !mask[(y - 1) * W + k] && same(((y - 1) * W + k) * 4)) stack.push(k, y - 1);
      if (y < H - 1 && !mask[(y + 1) * W + k] && same(((y + 1) * W + k) * 4)) stack.push(k, y + 1);
    }
  }
  // paint the area, plus a 1px rim so no pale halo is left along the lines
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const m = y * W + x;
    const on = mask[m] || (x > 0 && mask[m - 1]) || (x < W - 1 && mask[m + 1]) || (y > 0 && mask[m - W]) || (y < H - 1 && mask[m + W]);
    if (!on) continue;
    const i = m * 4;
    if (!mask[m]) {
      // rim pixel: only blend if it's lighter than a line (keeps outlines crisp)
      if (d[i] + d[i + 1] + d[i + 2] < 200) continue;
      d[i] = (d[i] + fr) >> 1; d[i + 1] = (d[i + 1] + fg) >> 1; d[i + 2] = (d[i + 2] + fb) >> 1;
    } else { d[i] = fr; d[i + 1] = fg; d[i + 2] = fb; }
    d[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
}

/** Replays a picture onto a canvas that is ART×ART. */
export function renderArt(ctx: CanvasRenderingContext2D, ops: Op[]) {
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, ART, ART);
  for (const op of ops) {
    if (op.t === 'p') drawStroke(ctx, op);
    else floodFill(ctx, op.x, op.y, op.c);
  }
  ctx.restore();
}

let scratch: HTMLCanvasElement | null = null;
const cache = new Map<string, string>();
/** A PNG picture of the art (for galleries and grown-ups). key = something unique, like the attempt id. */
export function artImage(ops: Op[], size = 240, key?: string): string {
  const k = key && `${key}@${size}`;
  if (k && cache.has(k)) return cache.get(k)!;
  scratch ??= document.createElement('canvas');
  scratch.width = ART; scratch.height = ART;
  renderArt(scratch.getContext('2d', { willReadFrequently: true })!, ops);
  const out = document.createElement('canvas');
  out.width = size; out.height = size;
  const o = out.getContext('2d')!;
  o.imageSmoothingQuality = 'high';
  o.drawImage(scratch, 0, 0, size, size);
  const url = out.toDataURL('image/png');
  if (k) cache.set(k, url);
  return url;
}

// ---------------------------------------------------------------------
// Tracing score: how much of the dotted guide got drawn over?
// ---------------------------------------------------------------------
/** Points along guide paths (guide space 0..400), returned in canvas space. */
export function guidePoints(paths: string[], every = 6): number[][] {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const out: number[][] = [];
  for (const d of paths) {
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', d);
    svg.appendChild(p);
    let len = 0;
    try { len = p.getTotalLength(); } catch { len = 0; }
    for (let s = 0; s <= len; s += every) { const pt = p.getPointAtLength(s); out.push([pt.x * GUIDE_SCALE, pt.y * GUIDE_SCALE]); }
  }
  return out;
}

/** Share (0..1) of guide points that have ink near them. */
export function traceScore(guide: number[][], ops: Op[], near = 30): number {
  if (!guide.length) return 1;
  const CELL = near;
  const grid = new Map<number, number[]>();
  const key = (x: number, y: number) => Math.floor(x / CELL) * 1000 + Math.floor(y / CELL);
  for (const op of ops) {
    if (op.t !== 'p' || op.c === ERASER) continue;
    const p = op.p;
    for (let i = 0; i < p.length; i += 2) {
      // fill in long segments so fast strokes still count
      const x = p[i], y = p[i + 1];
      const pts: number[] = [x, y];
      if (i >= 2) {
        const px = p[i - 2], py = p[i - 1], dist = Math.hypot(x - px, y - py);
        for (let s = 10; s < dist; s += 10) pts.push(px + ((x - px) * s) / dist, py + ((y - py) * s) / dist);
      }
      for (let j = 0; j < pts.length; j += 2) {
        const k = key(pts[j], pts[j + 1]);
        let cell = grid.get(k); if (!cell) grid.set(k, (cell = []));
        cell.push(pts[j], pts[j + 1]);
      }
    }
  }
  let hit = 0;
  for (const [gx, gy] of guide) {
    let ok = false;
    const cx = Math.floor(gx / CELL), cy = Math.floor(gy / CELL);
    for (let a = -1; a <= 1 && !ok; a++) for (let b = -1; b <= 1 && !ok; b++) {
      const cell = grid.get((cx + a) * 1000 + (cy + b));
      if (!cell) continue;
      for (let i = 0; i < cell.length; i += 2) if (Math.abs(cell[i] - gx) + Math.abs(cell[i + 1] - gy) < near * 1.3) { ok = true; break; }
    }
    if (ok) hit++;
  }
  return hit / guide.length;
}

/** Rounds and thins points so a saved picture stays small. */
export function compact(ops: Op[]): Op[] {
  return ops.map((op) => (op.t === 'p' ? { ...op, p: op.p.map((n) => Math.round(n)) } : { ...op, x: Math.round(op.x), y: Math.round(op.y) }));
}
