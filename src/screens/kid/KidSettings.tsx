import { useRef } from 'react';
import { useKid } from './KidContext';
import * as api from '../../lib/api';
import { SubjectManager } from '../../components/SubjectManager';
import { ACCENTS, BACKGROUNDS, bgItemId } from '../../lib/themes';
import { useAction } from '../../components/ui';
import type { Theme } from '../../lib/types';
import { setSoundEnabled, sounds } from '../../lib/fx';

export function KidSettings({ onGoShop }: { onGoShop: () => void }) {
  const { kid, subjects, owned, reload, setKid, exit, mode } = useKid();
  const { run, busy } = useAction();
  const fileRef = useRef<HTMLInputElement>(null);
  const theme = kid.theme;

  const saveTheme = (patch: Partial<Theme>) => run(async () => {
    const next = { ...theme, ...patch };
    await api.saveLook(kid.id, null, next);
    setKid({ ...kid, theme: next });
  });

  const onPhoto = (f: File | undefined) => {
    if (!f) return;
    if (f.size > 8 * 1024 * 1024) { alert('That photo is too big (max 8 MB).'); return; }
    run(async () => {
      const path = await api.uploadBackground(kid.id, f);
      const next = { ...theme, bg: 'photo', photoPath: path };
      await api.saveLook(kid.id, null, next);
      setKid({ ...kid, theme: next });
    }, 'Background photo set! 📸');
  };

  return (
    <div className="screen">
      <h1 className="screen-title">Settings</h1>

      <section className="card">
        <h2>📚 My subjects</h2>
        <SubjectManager kidId={kid.id} subjects={subjects} onChange={() => reload(['subjects', 'assignments'])} />
      </section>

      <section className="card">
        <h2>🖼️ Background</h2>
        <div className="bg-grid">
          {BACKGROUNDS.map((b) => {
            const have = owned.has(bgItemId(b.id));
            const on = theme.bg === b.id || (!theme.bg && b.id === 'sky');
            return (
              <button key={b.id} className={`bg-opt ${on ? 'on' : ''} ${have ? '' : 'locked'}`} style={{ background: b.css }}
                onClick={() => (have ? saveTheme({ bg: b.id }) : onGoShop())} title={b.name}>
                <span>{have ? b.name : `🔒 ★${b.price}`}</span>
              </button>
            );
          })}
          <button className={`bg-opt photo ${theme.bg === 'photo' ? 'on' : ''}`} onClick={() => fileRef.current?.click()} disabled={busy}>
            <span>📸 My photo</span>
          </button>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => onPhoto(e.target.files?.[0])} />
        </div>
        <h3>Accent color</h3>
        <div className="swatches">
          {ACCENTS.map((c) => (
            <button key={c} className={`swatch ${(theme.accent || ACCENTS[0]) === c ? 'on' : ''}`} style={{ background: c }} onClick={() => saveTheme({ accent: c })} aria-label={c} />
          ))}
        </div>
      </section>

      <section className="card">
        <h2>🔊 Sounds</h2>
        <label className="toggle">
          <input type="checkbox" checked={theme.sound !== false} onChange={(e) => { setSoundEnabled(e.target.checked); if (e.target.checked) sounds.check(); saveTheme({ sound: e.target.checked }); }} />
          <span>Play fun sounds</span>
        </label>
      </section>

      <section className="card">
        <h2>{mode === 'family' ? '👋 Switch person' : '👋 Log out'}</h2>
        <p className="muted small">{mode === 'family' ? 'Go back to the "Who\'s doing homework?" screen.' : `Logged in as ${kid.login_username || kid.name}.`}</p>
        <button className="btn" onClick={exit}>{mode === 'family' ? 'Switch person' : 'Log out'}</button>
      </section>
    </div>
  );
}
