import { useEffect, useState } from 'react';
import * as api from '../lib/api';
import type { PracticeAttempt } from '../lib/types';
import { artImage } from '../art/engine';
import { artOf, drawingName } from '../screens/kid/Draw';
import { Sheet } from './ui';
import { niceDate } from '../lib/dates';

/** A kid's drawing, loaded on demand (for approvals). Tap to see it big. */
export function DrawingThumb({ attemptId, size = 56 }: { attemptId: string; size?: number }) {
  const [a, setA] = useState<PracticeAttempt | null>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => { api.getPracticeAttempt(attemptId).then(setA).catch(() => {}); }, [attemptId]);
  if (!a) return <span className="drawing-thumb" style={{ width: size, height: size }} />;
  return (
    <>
      <button className="drawing-thumb" style={{ width: size, height: size }} onClick={() => setOpen(true)} aria-label="See the drawing">
        <img src={artImage(artOf(a), 160, a.id)} alt={drawingName(a)} />
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={drawingName(a)}>
        <DrawingDetail a={a} />
        <button className="btn wide sheet-done" onClick={() => setOpen(false)}>Close</button>
      </Sheet>
    </>
  );
}

/** Big picture plus how the tracing went. */
export function DrawingDetail({ a }: { a: PracticeAttempt }) {
  const det = a.details as { mode?: string; scores?: number[] } | undefined;
  const sc = (det?.scores || []).filter((s) => s >= 0);
  return (
    <div className="center form">
      <img className="art-result" src={artImage(artOf(a), 600, a.id)} alt={drawingName(a)} />
      <p className="muted small">
        {niceDate(a.done_on)} · {Math.max(1, Math.round(a.seconds / 60))} min
        {det?.mode === 'trace' && sc.length ? ` · Traced: ${Math.round(sc.reduce((x, y) => x + y, 0) / sc.length)}% on the lines` : ''}
        {det?.mode === 'copy' ? ' · Copied by looking (no tracing)' : ''}
      </p>
    </div>
  );
}
