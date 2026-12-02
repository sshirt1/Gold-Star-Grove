import { useState } from 'react';
import * as api from '../lib/api';
import type { Kid } from '../lib/types';
import { Avatar } from '../avatar/Avatar';
import { PinPad, Sheet } from '../components/ui';
import { sounds } from '../lib/fx';

export function ProfilePicker({
  kids, email, parentLocked, onKid, onParent,
}: { kids: Kid[]; email: string; parentLocked: boolean; onKid: (k: Kid) => void; onParent: () => void }) {
  const [pinFor, setPinFor] = useState<Kid | null>(null);
  const [pinErr, setPinErr] = useState('');
  const [askPw, setAskPw] = useState(false);
  const [pw, setPw] = useState('');
  const [pwErr, setPwErr] = useState('');
  const [busy, setBusy] = useState(false);

  const chooseKid = async (k: Kid) => {
    sounds.tap();
    setBusy(true);
    try {
      if (await api.hasPin(k.id)) { setPinErr(''); setPinFor(k); }
      else onKid(k);
    } finally { setBusy(false); }
  };

  const checkPin = async (pin: string) => {
    if (!pinFor) return;
    if (await api.verifyPin(pinFor.id, pin)) { setPinFor(null); onKid(pinFor); }
    else { setPinErr('Oops, try again!'); sounds.oops(); }
  };

  const checkPw = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setPwErr('');
    const ok = await api.verifyParentPassword(email, pw);
    setBusy(false);
    if (ok) { setAskPw(false); setPw(''); onParent(); } else setPwErr('Wrong password.');
  };

  return (
    <div className="auth-bg">
      <div className="picker">
        <h1 className="logo">Who's doing homework? ⭐</h1>
        <div className="picker-grid">
          {kids.map((k) => (
            <button key={k.id} className="picker-kid pop-in" onClick={() => chooseKid(k)} disabled={busy}>
              <Avatar config={k.avatar} size={110} />
              <span>{k.name}</span>
            </button>
          ))}
        </div>
        <button className="btn btn-ghost parent-link" onClick={() => (parentLocked ? setAskPw(true) : onParent())}>🔒 Grown-ups</button>
      </div>

      <Sheet open={!!pinFor} onClose={() => setPinFor(null)} title={pinFor ? `Hi ${pinFor.name}!` : ''}>
        {pinFor && (
          <div className="center">
            <Avatar config={pinFor.avatar} size={90} headOnly />
            <PinPad title="Enter your PIN" onDone={checkPin} error={pinErr} />
          </div>
        )}
      </Sheet>

      <Sheet open={askPw} onClose={() => setAskPw(false)} title="Grown-ups only 🔒">
        <form onSubmit={checkPw} className="form">
          <p className="muted">Enter the password for <b>{email}</b>.</p>
          <input type="password" autoFocus value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" />
          {pwErr && <p className="err-text">{pwErr}</p>}
          <button className="btn btn-primary" disabled={busy || !pw}>Unlock</button>
        </form>
      </Sheet>
    </div>
  );
}
