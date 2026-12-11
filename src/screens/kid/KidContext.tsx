import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as api from '../../lib/api';
import type { Assignment, Chore, ChoreCompletion, Kid, LedgerEntry, PracticeAttempt, PracticeLearned, PracticeMedal, PrizeRequest, Redemption, Reward, Subject, TimeSession } from '../../lib/types';
import { ITEMS, isStarter } from '../../avatar/catalog';
import { BACKGROUNDS, bgItemId } from '../../lib/themes';

export interface KidData {
  kid: Kid;
  subjects: Subject[];
  assignments: Assignment[];
  sessions: TimeSession[];
  ledger: LedgerEntry[];
  owned: Set<string>;
  rewards: Reward[];
  redemptions: Redemption[];
  chores: Chore[];
  completions: ChoreCompletion[];
  prizeRequests: PrizeRequest[];
  /** parent id → display name, for "Approved by Mom" */
  names: Record<string, string>;
  twoWallets: boolean;
  practice: PracticeAttempt[];
  medals: PracticeMedal[];
  learned: PracticeLearned[];
  loading: boolean;
  error: string | null;
  /** 'family' = kid picked their profile on a parent's device; 'own' = kid logged in themselves */
  mode: 'family' | 'own';
  /** A parent trying Practice as a pretend kid: nothing is saved. */
  preview: boolean;
  reload: (what?: Part[]) => Promise<void>;
  setKid: (k: Kid) => void;
  exit: () => void;
}

export type Part = 'kid' | 'subjects' | 'assignments' | 'sessions' | 'ledger' | 'owned' | 'rewards' | 'redemptions' | 'chores' | 'completions' | 'prizeRequests' | 'names' | 'settings' | 'practice';

const Ctx = createContext<KidData | null>(null);
export const useKid = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error('useKid outside provider');
  return c;
};

const STARTERS = [
  ...ITEMS.filter(isStarter).map((i) => i.id),
  ...BACKGROUNDS.filter((b) => b.price === 0).map((b) => bgItemId(b.id)),
];

export function KidProvider({
  initialKid, mode, exit, children, preview = false,
}: { initialKid: Kid; mode: 'family' | 'own'; exit: () => void; children: React.ReactNode; preview?: boolean }) {
  const [kid, setKid] = useState(initialKid);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [sessions, setSessions] = useState<TimeSession[]>([]);
  const [ledger, setLedger] = useState<LedgerEntry[]>([]);
  const [ownedList, setOwned] = useState<string[]>([]);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [redemptions, setRedemptions] = useState<Redemption[]>([]);
  const [chores, setChores] = useState<Chore[]>([]);
  const [completions, setCompletions] = useState<ChoreCompletion[]>([]);
  const [prizeRequests, setPrizeRequests] = useState<PrizeRequest[]>([]);
  const [names, setNames] = useState<Record<string, string>>({});
  const [twoWallets, setTwoWallets] = useState(true);
  const [practice, setPractice] = useState<PracticeAttempt[]>([]);
  const [medals, setMedals] = useState<PracticeMedal[]>([]);
  const [learned, setLearned] = useState<PracticeLearned[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(
    async (what?: Part[]) => {
      const want = (p: Part) => (!what || what.includes(p)) && (!preview || p === 'practice' || p === 'ledger');
      const id = initialKid.id;
      try {
        await Promise.all([
          want('kid') && api.listKids().then((ks) => { const k = ks.find((x) => x.id === id); if (k) setKid(k); }),
          want('subjects') && api.listSubjects(id).then(setSubjects),
          want('assignments') && api.listAssignments(id).then(setAssignments),
          want('sessions') && api.listSessions(id).then(setSessions),
          want('ledger') && api.listLedger(id).then(setLedger),
          want('owned') && api.listOwned(id).then(setOwned),
          want('rewards') && api.listRewards().then((rs) => setRewards(rs.filter((r) => r.active && (!r.kid_id || r.kid_id === id)))),
          want('redemptions') && api.listRedemptions(id).then(setRedemptions),
          want('chores') && api.listChores(id).then(setChores),
          want('completions') && api.listChoreCompletions(id).then(setCompletions),
          want('prizeRequests') && api.listPrizeRequests(id).then(setPrizeRequests),
          want('names') && api.familyNames().then(setNames).catch(() => {}),
          want('settings') && api.kidTwoWallets(id).then(setTwoWallets).catch(() => {}),
          want('practice') && Promise.all([api.listPractice(id), api.listMedals(id), api.listLearned(id).catch(() => [])]).then(([p, m, l]) => { setPractice(p); setMedals(m); setLearned(l); }),
        ]);
        setError(null);
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      } finally {
        setLoading(false);
      }
    },
    [initialKid.id, preview],
  );

  useEffect(() => { reload(); }, [reload]);

  // Refresh when the app comes back to the foreground (e.g. a parent approved points on another phone).
  useEffect(() => {
    const onVis = () => document.visibilityState === 'visible' && reload(['ledger', 'redemptions', 'assignments', 'sessions', 'chores', 'completions', 'prizeRequests', 'rewards', 'settings']);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [reload]);

  const owned = useMemo(() => new Set([...STARTERS, ...ownedList]), [ownedList]);

  const value: KidData = {
    kid, subjects, assignments, sessions, ledger, owned, rewards, redemptions, chores, completions, prizeRequests, names, twoWallets, practice, medals, learned, loading, error, mode, preview, reload, setKid, exit,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
