import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as api from '../../lib/api';
import { useKid } from './KidContext';
import { sounds } from '../../lib/fx';
import { useToast } from '../../components/ui';
import type { TimeSession } from '../../lib/types';

export const FOCUS_WORK_MIN = 20;
export const FOCUS_BREAK_MIN = 5;

interface Focus { assignmentId: string; phase: 'work' | 'break' | 'ready'; phaseStart: number }

interface TimerApi {
  active: TimeSession | null;
  now: number;
  focus: Focus | null;
  start: (assignmentId: string, focusMode?: boolean) => Promise<void>;
  pause: () => Promise<void>;
  stopFocus: () => void;
}

const Ctx = createContext<TimerApi | null>(null);
export const useTimer = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error('useTimer outside provider');
  return c;
};

export function TimerProvider({ children }: { children: React.ReactNode }) {
  const { kid, sessions, reload } = useKid();
  const toast = useToast();
  const key = `gsg-focus-${kid.id}`;
  const [now, setNow] = useState(Date.now());
  const [focus, setFocusState] = useState<Focus | null>(() => {
    try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch { return null; }
  });
  const setFocus = useCallback((f: Focus | null) => {
    setFocusState(f);
    try { if (f) localStorage.setItem(key, JSON.stringify(f)); else localStorage.removeItem(key); } catch { /* ignore */ }
  }, [key]);

  const active = useMemo(() => sessions.find((s) => !s.ended_at) || null, [sessions]);

  useEffect(() => {
    if (!active && !focus) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [active, focus]);

  const start = useCallback(async (assignmentId: string, focusMode?: boolean) => {
    await api.startSession(kid.id, assignmentId);
    if (focusMode) setFocus({ assignmentId, phase: 'work', phaseStart: Date.now() });
    else if (focus && focus.assignmentId !== assignmentId) setFocus(null);
    else if (focus) setFocus({ ...focus, phase: 'work', phaseStart: Date.now() });
    sounds.tap();
    await reload(['sessions']);
  }, [kid.id, focus, setFocus, reload]);

  const pause = useCallback(async () => {
    if (active) await api.stopSession(active.id);
    await reload(['sessions']);
  }, [active, reload]);

  const stopFocus = useCallback(() => setFocus(null), [setFocus]);

  // Focus mode: work 20 min → automatic break 5 min → ready to go again.
  useEffect(() => {
    if (!focus) return;
    const elapsedMin = (now - focus.phaseStart) / 60000;
    if (focus.phase === 'work') {
      if (!active) return; // paused by hand
      if (elapsedMin >= FOCUS_WORK_MIN) {
        api.stopSession(active.id).then(() => reload(['sessions']));
        setFocus({ ...focus, phase: 'break', phaseStart: Date.now() });
        sounds.chime();
        toast(`Great focus! Take a ${FOCUS_BREAK_MIN}-minute break 🧃`, 'ok');
      }
    } else if (focus.phase === 'break' && elapsedMin >= FOCUS_BREAK_MIN) {
      setFocus({ ...focus, phase: 'ready', phaseStart: Date.now() });
      sounds.chime();
      toast('Break\'s over! Ready for another round? 💪', 'info');
    }
  }, [now, focus, active, setFocus, reload, toast]);

  return <Ctx.Provider value={{ active, now, focus, start, pause, stopFocus }}>{children}</Ctx.Provider>;
}
