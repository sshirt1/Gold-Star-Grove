import { useCallback, useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './lib/supabase';
import * as api from './lib/api';
import type { Kid } from './lib/types';
import { Auth } from './screens/Auth';
import { ProfilePicker } from './screens/ProfilePicker';
import { KidApp } from './screens/kid/KidApp';
import { ParentApp } from './screens/parent/ParentApp';
import { ToastProvider } from './components/ui';

/** Which screen the family device is on. Saved so a reload keeps a kid in their own view. */
type View = { v: 'picker' } | { v: 'parent' } | { v: 'kid'; kidId: string };
const VIEW_KEY = 'gsg-view';
const LOCK_KEY = 'gsg-parent-locked';

const loadView = (): View => {
  try { return JSON.parse(localStorage.getItem(VIEW_KEY) || '') as View; } catch { return { v: 'parent' }; }
};

export default function App() {
  return (
    <ToastProvider>
      <Root />
    </ToastProvider>
  );
}

function Root() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [role, setRole] = useState<{ kind: 'kid'; kid: Kid } | { kind: 'parent'; familyId: string; notice?: string } | null>(null);
  const [kids, setKids] = useState<Kid[]>([]);
  const [view, setViewState] = useState<View>(loadView);
  const [locked, setLockedState] = useState(() => localStorage.getItem(LOCK_KEY) === '1');
  const [err, setErr] = useState('');

  const setView = (v: View) => { setViewState(v); try { localStorage.setItem(VIEW_KEY, JSON.stringify(v)); } catch { /* ignore */ } };
  const setLocked = (on: boolean) => { setLockedState(on); try { localStorage.setItem(LOCK_KEY, on ? '1' : '0'); } catch { /* ignore */ } };

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  const userId = session?.user.id;
  const resolveRole = useCallback(async () => {
    if (!session) { setRole(null); return; }
    try {
      setErr('');
      const kid = await api.getKidForLogin(session.user.id);
      if (kid) { setRole({ kind: 'kid', kid }); return; }
      await api.ensureParentRow(session.user.id, (session.user.user_metadata?.name as string) || '');
      // Joining another parent's family: by the code typed at sign-up (tried once), or by an email invite.
      let notice: string | undefined;
      const code = session.user.user_metadata?.invite_code as string | undefined;
      const triedKey = `gsg-join-tried-${session.user.id}`;
      if (code && !localStorage.getItem(triedKey)) {
        try { localStorage.setItem(triedKey, '1'); } catch { /* ignore */ }
        try { await api.joinFamily(code); notice = 'You joined the family! 🎉'; } catch (e) {
          notice = `Couldn't join with that invite code: ${e instanceof Error ? e.message : e}`;
        }
      }
      if (await api.claimEmailInvite()) notice = 'You joined the family! 🎉';
      const familyId = await api.myFamily();
      const ks = await api.listKids();
      setKids(ks);
      setRole({ kind: 'parent', familyId, notice });
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  useEffect(() => { resolveRole(); }, [resolveRole]);

  const signOut = async () => {
    await api.signOut();
    setRole(null);
    setView({ v: 'parent' });
    setLocked(false);
  };

  if (session === undefined) return <div className="loading full"><div className="spinner" /></div>;
  if (!session) return <Auth />;
  if (err) {
    return (
      <div className="auth-bg"><div className="auth-card">
        <h2>Something's not right 😕</h2>
        <p>{err}</p>
        <button className="btn btn-primary" onClick={resolveRole}>Try again</button>
        <button className="btn btn-ghost" onClick={signOut}>Sign out</button>
      </div></div>
    );
  }
  if (!role) return <div className="loading full"><div className="spinner" /></div>;

  if (role.kind === 'kid') return <KidApp kid={role.kid} mode="own" exit={signOut} />;

  const email = session.user.email || '';
  const refreshKids = async () => setKids(await api.listKids());

  if (view.v === 'kid') {
    const k = kids.find((x) => x.id === view.kidId);
    if (k) return <KidApp key={k.id} kid={k} mode="family" exit={() => { refreshKids(); setView({ v: 'picker' }); }} />;
  }
  // Anything other than an unlocked parent view goes to the picker (so a kid can't slip into Parent mode).
  if ((view.v !== 'parent' || locked) && kids.length > 0) {
    return (
      <ProfilePicker
        kids={kids} email={email} parentLocked={locked}
        onKid={(k) => { setLocked(true); setView({ v: 'kid', kidId: k.id }); }}
        onParent={() => { setLocked(false); setView({ v: 'parent' }); }}
      />
    );
  }
  return (
    <ParentApp
      userId={session.user.id} familyId={role.familyId} notice={role.notice} email={email} onSignOut={signOut}
      onFamilyChange={resolveRole}
      onExit={async () => { await refreshKids(); setView({ v: 'picker' }); }}
    />
  );
}
