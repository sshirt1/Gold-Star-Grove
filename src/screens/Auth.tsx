import { useState } from 'react';
import * as api from '../lib/api';
import { Avatar } from '../avatar/Avatar';

type Mode = 'signin' | 'signup' | 'kid';

export function Auth() {
  const [mode, setMode] = useState<Mode>('signin');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setInfo(''); setBusy(true);
    try {
      if (mode === 'signup') {
        const res = await api.signUpParent(email.trim(), password, name.trim(), code);
        if (!res.session) setInfo('Almost there! Check your email to confirm your account, then sign in.');
      } else {
        await api.signIn(email, password);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-bg">
      <div className="auth-card pop-in">
        <div className="auth-hero">
          <Avatar size={92} config={{ hair: 'pigtails', hairColor: '#d9732f', top: 'sweater', topColor: '#7c5cff', eyes: 'sparkle', mouth: 'grin', freckles: true, pet: 'none' }} />
          <Avatar size={92} config={{ hair: 'afro', hairColor: '#2b1d16', skin: '#8a5532', top: 'hoodie', topColor: '#2ec4b6', glasses: 'round', mouth: 'smile', hat: 'none' }} />
        </div>
        <h1 className="logo">Gold Star <span>Groove</span> ⭐</h1>
        <p className="tagline">Do homework. Earn stars. Level up your look!</p>

        <div className="seg auth-seg">
          <button className={mode === 'signin' ? 'on' : ''} onClick={() => setMode('signin')}>Sign in</button>
          <button className={mode === 'signup' ? 'on' : ''} onClick={() => setMode('signup')}>New account</button>
          <button className={mode === 'kid' ? 'on' : ''} onClick={() => setMode('kid')}>Kid login</button>
        </div>

        <form onSubmit={submit} className="form">
          {mode === 'signup' && (
            <label className="field"><span>Your name</span><input value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" /></label>
          )}
          <label className="field">
            <span>{mode === 'kid' ? 'Username' : 'Email'}</span>
            <input value={email} onChange={(e) => setEmail(e.target.value)} required
              type={mode === 'kid' ? 'text' : 'email'} autoCapitalize="off" autoComplete={mode === 'kid' ? 'username' : 'email'} />
          </label>
          <label className="field">
            <span>Password</span>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6}
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} />
          </label>
          {mode === 'signup' && (
            <label className="field">
              <span>Invite code <em className="muted">(only if another parent invited you)</em></span>
              <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} maxLength={6} autoCapitalize="characters" placeholder="e.g. K7PX2M" />
            </label>
          )}
          {error && <p className="err-text">{error}</p>}
          {info && <p className="ok-text">{info}</p>}
          <button className="btn btn-primary btn-lg" disabled={busy}>
            {busy ? '…' : mode === 'signup' ? (code.trim() ? 'Create account & join family' : 'Create family account') : 'Let\'s go!'}
          </button>
          {mode === 'kid' && <p className="muted small center">Kid logins are made by a grown-up in Parent mode.</p>}
          {mode === 'signup' && <p className="muted small center">A grown-up creates the account, then adds a profile for each kid. Kids don't need an email.</p>}
        </form>
      </div>
    </div>
  );
}
