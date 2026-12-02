import { createContext, useCallback, useContext, useState } from 'react';
import * as api from '../../lib/api';
import { useKid } from './KidContext';
import { burst, bigCelebration, praise, sounds } from '../../lib/fx';
import { useToast } from '../../components/ui';
import { Avatar } from '../../avatar/Avatar';
import type { Assignment, CompleteResult } from '../../lib/types';

interface CelebrateApi {
  complete: (a: Assignment, origin?: { x: number; y: number }) => Promise<boolean>;
  uncomplete: (a: Assignment) => Promise<void>;
  showing: boolean;
}

const Ctx = createContext<CelebrateApi | null>(null);
export const useCelebrate = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error('useCelebrate outside provider');
  return c;
};

export function CelebrateProvider({ children }: { children: React.ReactNode }) {
  const { kid, reload } = useKid();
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

  const total = shown?.result.awards.reduce((t, w) => t + w.amount, 0) || 0;

  return (
    <Ctx.Provider value={{ complete, uncomplete, showing: !!shown }}>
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
