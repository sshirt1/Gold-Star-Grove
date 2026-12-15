import { useMemo } from 'react';
import { KidProvider, useKid } from '../kid/KidContext';
import { Practice } from '../kid/Practice';
import { LEVELS } from '../../practice/levels';
import { DEFAULT_AVATAR } from '../../avatar/types';
import { bgById } from '../../lib/themes';
import { PREVIEW_ID, resetPreview } from '../../lib/preview';
import type { Kid } from '../../lib/types';

/** Parent mode: try every Practice subject and level as a pretend kid. Nothing is saved. */
export function PracticePreview({ onExit }: { onExit: () => void }) {
  const kid = useMemo<Kid>(() => {
    resetPreview();
    return {
      id: PREVIEW_ID, parent_id: '', name: 'Preview', auth_user_id: null, login_username: null,
      avatar: DEFAULT_AVATAR, theme: { bg: 'sky', sound: true },
      math_level: LEVELS[0].id, hebrew: true, hebrew_translit: true, social: true, drawing: true, keywords: true, created_at: new Date().toISOString(),
    };
  }, []);
  return (
    <KidProvider initialKid={kid} mode="family" exit={onExit} preview>
      <PreviewShell onExit={onExit} />
    </KidProvider>
  );
}

function PreviewShell({ onExit }: { onExit: () => void }) {
  const { kid, setKid, ledger, loading, reload } = useKid();
  const stars = ledger.reduce((n, l) => n + l.amount, 0);
  const bg = bgById('sky');
  return (
    <div className="app-bg preview-mode" style={{ background: bg.css }}>
      <header className="topbar preview-bar">
        <div className="brand-small">👀 Practice preview</div>
        <div className="topbar-right">
          <span className="pill" title="Stars a kid would have earned in this preview">⭐ {stars}</span>
          <button className="btn btn-small" onClick={onExit}>Done</button>
        </div>
      </header>
      <main className="content">
        <div className="card preview-panel">
          <p className="small"><b>You’re seeing exactly what a kid sees.</b> Nothing is saved and no stars are given. Use 🔑 to peek at answers and <b>Skip ▸</b> to move fast.</p>
          <div className="row-between wrap">
            <span className="muted small">Math level:</span>
            <div className="seg preview-levels">
              {LEVELS.map((l) => (
                <button key={l.id} className={kid.math_level === l.id ? 'on' : ''} onClick={() => setKid({ ...kid, math_level: l.id })}>{l.emoji} {l.short}</button>
              ))}
            </div>
          </div>
          <button className="btn btn-small btn-ghost" onClick={() => { resetPreview(); reload(['practice', 'ledger']); }}>↺ Start over (clear preview medals)</button>
        </div>
        {loading ? <div className="loading"><div className="spinner" />Loading…</div> : <Practice key={kid.math_level || ''} />}
      </main>
    </div>
  );
}
