import { useState } from 'react';
import { useKid } from './KidContext';

/** Parent preview only: peek at the answer or skip a question. Renders nothing for kids. */
export function PreviewTools({ answer, onSkip, done }: { answer: string; onSkip: () => void; done?: boolean }) {
  const { preview } = useKid();
  const [peek, setPeek] = useState(false);
  if (!preview) return null;
  return (
    <div className="preview-tools">
      <span className="preview-tag">👀 Preview</span>
      <button className={`btn btn-small ${peek ? 'peeking' : ''}`} onClick={() => setPeek(!peek)}>🔑 {peek ? answer : 'Show answer'}</button>
      {!done && <button className="btn btn-small" onClick={onSkip}>Skip ▸</button>}
    </div>
  );
}

/** Replaces "stars waiting for a grown-up" on results screens while previewing. */
export function starsNote(preview: boolean, stars: number) {
  return preview
    ? `Preview: a kid would get ${stars} star${stars === 1 ? '' : 's'} here, after your approval. Nothing was saved.`
    : `${stars} stars waiting for a grown-up to approve.`;
}
