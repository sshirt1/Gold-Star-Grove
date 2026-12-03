import { createContext, useCallback, useContext, useState } from 'react';
import * as api from '../../lib/api';
import { useKid } from './KidContext';
import { burst, bigCelebration, praise, sounds } from '../../lib/fx';
import { useToast } from '../../components/ui';
import { Avatar } from '../../avatar/Avatar';
import type { Assignment, Chore, CompleteResult } from '../../lib/types';
import { choreStreak } from '../../lib/chores';
import { todayStr } from '../../lib/dates';

interface CelebrateApi {
  complete: (a: Assignment, origin?: { x: number; y: number }) => Promise<boolean>;
  uncomplete: (a: Assignment) => Promise<void>;
  completeChore: (c: Chore, photo?: string | null, origin?: { x: number; y: number }) => Promise<boolean>;
  uncompleteChore: (completionId: string) => Promise<void>;
  showing: boolean;
}

const Ctx = createContext<CelebrateApi | null>(null);
export const useCelebrate = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error('useCelebrate outside provider');
  return c;
};

export function CelebrateProvider({ children }: { children: React.ReactNode }) {
  const { kid, reload, completions } = useKid();
  const toast = useToast();
  const [shown, setShown] = useState<{ result: CompleteResult; title: string; text: string } | null>(null);

  const complete = useCallback(async (a: Assignment, origin?: { x: number; y: number }) => {
    try {
      const result = await api.completeAssignment(a.id);
      const x = origin ? origin.x / window.innerWidth : 0.5;
      const y = origin ? origin.y / window.innerHeight : 0.6;
      burst(x, y);
      if (result.allDone) { sounds.fanfare(); bigCelebration(); } else sounds.check();
      setShown({ result, title: a.title, text: result.allDone ? 'All done for today! 🎉' : praise() });
      await reload(['assignments', 'ledger', 'sessions']);
      return true;
    } catch (e) {
      sounds.oops();
      toast(e instanceof Error ? e.message : String(e), 'err');
      return false;
    }
  }, [reload, toast]);

  const uncomplete = useCallback(async (a: Assignment) => {
    try {
      await api.uncompleteAssignment(a.id);
      await reload(['assignments', 'ledger']);
    } catch (e) {
      toast(e instanceof Error ? e.message : String(e), 'err');
    }
  }, [reload, toast]);

  const completeChore = useCallback(async (c: Chore, photo?: string | null, origin?: { x: number; y: number }) => {
    try {
      const result = await api.completeChore(c.id, photo);
      const x = origin ? origin.x / window.innerWidth : 0.5;
      const y = origin ? origin.y / window.innerHeight : 0.6;
      burst(x, y);
      if (result.allDone) { sounds.fanfare(); bigCelebration(); } else sounds.check();
      const today = todayStr();
      const streak = choreStreak(c, [...completions, {
        id: result.completionId, chore_id: c.id, kid_id: c.kid_id, completed_on: today, completed_at: new Date().toISOString(), photo_path: null,
        period_key: c.repeat === 'weekly' ? '' : today,
      }]);
      setShown({ result: { ...result, streak: c.repeat === 'weekly' ? 0 : streak }, title: c.title, text: result.allDone ? 'All chores done today! 🌟' : praise() });
      await reload(['completions', 'ledger']);
      return true;
    } catch (e) {
      sounds.oops();
      toast(e instanceof Error ? e.message : String(e), 'err');
      return false;
    }
  }, [reload, toast, completions]);

  const uncompleteChore = useCallback(async (id: string) => {
    try {
      await api.uncompleteChore(id);
      await reload(['completions', 'ledger']);
    } catch (e) {
      toast(e instanceof Error ? e.message : String(e), 'err');
    }
  }, [reload, toast]);

  const total = shown?.result.awards.reduce((t, w) => t + w.amount, 0) || 0;

  return (
    <Ctx.Provider value={{ complete, uncomplete, completeChore, uncompleteChore, showing: !!shown }}>
      {children}
      {shown && (
        <div className="celebrate-backdrop" onClick={() => setShown(null)}>
          <div className="celebrate-card pop-in" onClick={(e) => e.stopPropagation()}>
            <div className="celebrate-avatar"><Avatar config={kid.avatar} size={130} bounce /></div>
            <h2 className="celebrate-title">{shown.text}</h2>
            <p className="celebrate-sub">“{shown.title}” is done!</p>
            <div className="celebrate-awards">
              {shown.result.awards.map((w, i) => (
                <div key={i} className="award-row" style={{ animationDelay: `${0.15 + i * 0.18}s` }}>
                  <span>{w.reason}</span><b>+{w.amount} ★</b>
                </div>
              ))}
            </div>
            <div className="celebrate-total">+{total} <span className="star-ico">★</span></div>
            <p className="muted small">Stars get added once a grown-up approves them.</p>
            {shown.result.streak >= 2 && <p className="streak-line">🔥 {shown.result.streak}-day streak!</p>}
            <button className="btn btn-primary btn-lg" onClick={() => setShown(null)}>Yay! 🙌</button>
          </div>
        </div>
      )}
    </Ctx.Provider>
  );
}
