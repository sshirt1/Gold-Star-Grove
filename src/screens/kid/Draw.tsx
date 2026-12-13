import { useEffect, useMemo, useRef, useState } from 'react';
import { useKid } from './KidContext';
import * as api from '../../lib/api';
import type { PracticeAttempt, PracticeResult } from '../../lib/types';
import { DAILY_CAP, MEDAL_EMOJI, subjectToday } from '../../practice/levels';
import { ART_LESSONS, ART_LEVELS, FREE_DRAW, artLesson, type ArtLesson } from '../../art/lessons';
import { DrawCanvas, type Tool } from '../../art/DrawCanvas';
import { artImage, compact, guidePoints, traceScore, type Op } from '../../art/engine';
import { Sheet, useAction, useToast } from '../../components/ui';
import { bigCelebration, sounds } from '../../lib/fx';
import { niceDate, todayStr } from '../../lib/dates';
import { starsNote } from './PreviewTools';
import { useFocusMode } from '../../lib/focus';

type View = { type: 'home' } | { type: 'lesson'; lesson: ArtLesson; n: number } | { type: 'free'; n: number } | { type: 'gallery' };

function sayEn(text: string) {
  try {
    if (!('speechSynthesis' in window)) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US'; u.rate = 0.95;
    speechSynthesis.speak(u);
  } catch { /* no voice */ }
}

/** The finished lesson picture as line art (for cards and the example box). */
export function LessonPic({ lesson, upTo, size = 96, highlight }: { lesson: ArtLesson; upTo?: number; size?: number; highlight?: number }) {
  const last = upTo ?? lesson.steps.length - 1;
  return (
    <svg viewBox="0 0 400 400" width={size} height={size} className="lesson-pic" aria-hidden>
      {lesson.steps.slice(0, last + 1).map((s, i) => {
        if (s.light && i !== highlight && upTo === undefined) return null;
        const cur = i === highlight;
        return s.d.map((d, k) => (
          <path key={`${i}-${k}`} d={d} fill="none" stroke={cur ? 'var(--accent, #7c5cff)' : s.light ? '#b9b3c9' : '#2d2440'}
            strokeWidth={cur ? 9 : 6} strokeDasharray={s.light ? '10 10' : undefined} strokeLinecap="round" strokeLinejoin="round" />
        ));
      })}
    </svg>
  );
}

const drawingsWord = (t: string) => t.replace(/quizzes/g, 'drawings').replace(/quiz/g, 'drawing').replace(/Quiz/g, 'Drawing');

// ---------------------------------------------------------------------
// Home: the art studio
// ---------------------------------------------------------------------
export function Draw({ seg }: { seg: React.ReactNode }) {
  const { practice, medals, ledger } = useKid();
  const [view, setView] = useState<View>({ type: 'home' });
  useEffect(() => { window.scrollTo({ top: 0 }); }, [view]);

  if (view.type === 'lesson') return <LessonView key={`${view.lesson.id}-${view.n}`} lesson={view.lesson} onBack={() => setView({ type: 'home' })} onAgain={() => setView({ ...view, n: view.n + 1 })} onGallery={() => setView({ type: 'gallery' })} />;
  if (view.type === 'free') return <FreeDraw key={view.n} onBack={() => setView({ type: 'home' })} onGallery={() => setView({ type: 'gallery' })} />;
  if (view.type === 'gallery') return <Gallery onBack={() => setView({ type: 'home' })} />;

  const today = todayStr();
  const earnIds = new Set(ledger.filter((l) => l.practice_id && l.kind === 'earn').map((l) => l.practice_id));
  const anyIds = new Set(ledger.filter((l) => l.practice_id && l.amount > 0).map((l) => l.practice_id));
  const mine = practice.filter((a) => a.level === 'draw');
  const subj = subjectToday(mine.filter((a) => a.done_on === today && earnIds.has(a.id)).length);
  const done = (id: string) => medals.some((m) => m.topic === id);

  return (
    <div className="screen">
      {seg}
      <div className="hero card practice-hero art-hero">
        <div className="hero-text">
          <p className="muted">🎨 Drawing</p>
          <h1>Art studio</h1>
          <p className="muted small">Draw step by step, then color it in. Every artist starts with simple shapes!</p>
        </div>
        <div className="medal-total">
          {(['gold', 'silver', 'bronze'] as const).map((m) => <span key={m}>{MEDAL_EMOJI[m]} {medals.filter((x) => x.medal === m && x.topic.startsWith('draw-')).length}</span>)}
        </div>
      </div>
      <p className={`subject-today ${subj.rate === 0 ? 'done' : ''}`}>{drawingsWord(subj.text)}</p>

      <div className="art-quick">
        <button className="card art-quick-btn" onClick={() => setView({ type: 'free', n: 0 })}><span>🖍️</span><b>Free draw</b><small className="muted">Draw anything!</small></button>
        <button className="card art-quick-btn" onClick={() => setView({ type: 'gallery' })}><span>🖼️</span><b>My gallery</b><small className="muted">{mine.length} drawing{mine.length === 1 ? '' : 's'}</small></button>
      </div>

      {ART_LEVELS.map((lv) => (
        <section key={lv.id}>
          <h2 className="group-title">{lv.id === 'easy' ? '🌱' : lv.id === 'medium' ? '🌿' : '🌳'} {lv.name} <span className="muted small">· {lv.ages}</span></h2>
          <div className="art-grid">
            {ART_LESSONS.filter((l) => l.level === lv.id).map((l) => {
              const today3 = mine.filter((a) => a.topic === l.id && a.done_on === today && anyIds.has(a.id)).length;
              return (
                <button key={l.id} className={`card art-card ${done(l.id) ? 'done' : ''}`} onClick={() => setView({ type: 'lesson', lesson: l, n: 0 })}>
                  <LessonPic lesson={l} size={96} />
                  <b>{l.emoji} {l.name}</b>
                  <small className="muted">{done(l.id) ? `${MEDAL_EMOJI[lv.medal]} Done${today3 >= DAILY_CAP ? ' · stars done today' : ' · +5 again'}` : `${MEDAL_EMOJI[lv.medal]} +${lv.stars} ★ first time`}</small>
                </button>
              );
            })}
          </div>
        </section>
      ))}
      <p className="muted small center">Finish a drawing for the first time to win its medal. Drawing it again gets +5 (up to {DAILY_CAP} a day each). A grown-up approves the stars, and gets to see your art!</p>
    </div>
  );
}

// ---------------------------------------------------------------------
// A step-by-step lesson
// ---------------------------------------------------------------------
type Stage = 'steps' | 'color';

function LessonView({ lesson, onBack, onAgain, onGallery }: { lesson: ArtLesson; onBack: () => void; onAgain: () => void; onGallery: () => void }) {
  useFocusMode();
  const { kid, reload, preview } = useKid();
  const lv = ART_LEVELS.find((x) => x.id === lesson.level)!;
  const n = lesson.steps.length;
  const [i, setI] = useState(0);
  const [stage, setStage] = useState<Stage>('steps');
  const [ops, setOps] = useState<Op[]>([]);
  const [starts, setStarts] = useState<number[]>([0]);
  const [scores, setScores] = useState<number[]>([]);
  const [mode, setMode] = useState<'trace' | 'copy'>(lesson.level === 'hard' ? 'copy' : 'trace');
  const [tool, setTool] = useState<Tool>('pen');
  const [lines, setLines] = useState(false);
  const [cheer, setCheer] = useState('');
  const [result, setResult] = useState<PracticeResult | null>(null);
  const started = useRef(Date.now());
  const { run, busy } = useAction();
  const step = lesson.steps[i];
  const drewThisStep = ops.length > (starts[i] ?? 0);

  useEffect(() => { if (stage === 'steps') { const t = setTimeout(() => sayEn(step.say), 300); return () => clearTimeout(t); } }, [i, stage]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { try { speechSynthesis.cancel(); } catch { /* */ } }, []);

  const scoreStep = () => {
    if (mode !== 'trace') return -1;
    return traceScore(guidePoints(step.d), ops.slice(starts[i] ?? 0));
  };
  const next = () => {
    const sc = scoreStep();
    setScores((s) => { const c = [...s]; c[i] = sc; return c; });
    setCheer(sc < 0 ? '' : sc >= 0.75 ? '✨ Great tracing!' : sc >= 0.45 ? '👍 Nice! Keep following the dotted lines.' : '🙂 Good try! Try to draw right on the dotted line.');
    if (sc >= 0.75) sounds.check();
    setTimeout(() => setCheer(''), 2200);
    if (i + 1 < n) { setI(i + 1); setStarts((s) => { const c = [...s]; c[i + 1] = ops.length; return c; }); }
    else { setStage('color'); setTool('fill'); sayEn(`Now color it in! ${lesson.color}`); }
  };
  const finish = () => run(async () => {
    const traced = scores.filter((s) => s >= 0.45).length;
    const r = await api.finishDraw(kid.id, {
      topic: lesson.id, topicName: lesson.name, difficulty: lesson.level,
      score: mode === 'trace' ? traced : n, total: n,
      seconds: (Date.now() - started.current) / 1000,
      details: { v: 1, kind: 'draw', lesson: lesson.id, mode, scores: scores.map((s) => Math.round(s * 100)), art: { v: 1, ops: compact(ops) } },
    });
    setResult(r);
    if (r.awards.some((a) => a.medal)) { bigCelebration(); sounds.fanfare(); } else sounds.chime();
    await reload(['practice', 'ledger']);
  });

  if (result) {
    const stars = result.awards.reduce((s, a) => s + a.amount, 0);
    const medal = result.awards.find((a) => a.medal);
    return (
      <div className="screen">
        <div className="card center quiz-done">
          <h1>{medal ? `${MEDAL_EMOJI[medal.medal!]} You drew a ${lesson.name.toLowerCase()}!` : '🎨 Beautiful!'}</h1>
          <img className="art-result" src={artImage(ops, 520)} alt={`Your ${lesson.name}`} />
          {result.awards.length > 0 && (
            <div className="awards">
              {result.awards.map((a, k) => <div key={k} className="award-row"><span>{a.medal ? MEDAL_EMOJI[a.medal] : '⭐'} {a.reason}</span><b>+{a.amount} ★</b></div>)}
              <p className="muted small">{starsNote(preview, stars)}</p>
            </div>
          )}
          {!result.awards.length && (result.subject_done
            ? <p className="muted small">You’ve used up today’s drawing stars, so this one is just for fun. It’s in your gallery! Stars come back tomorrow. 🌙</p>
            : <p className="muted small">You drew this {DAILY_CAP} times today for stars, so this one is just for fun. It’s in your gallery!</p>)}
          {lesson.tip && <div className="soc-tip">💡 <b>Artist tip:</b> {lesson.tip}</div>}
          <div className="form-actions center wrap">
            <button className="btn" onClick={onBack}>← Studio</button>
            <button className="btn" onClick={onGallery}>🖼️ Gallery</button>
            <button className="btn btn-primary" onClick={onAgain}>Draw it again 🔁</button>
          </div>
        </div>
      </div>
    );
  }

  const overlay = stage === 'color'
    ? (lines ? <GuideOverlay lesson={lesson} upTo={n - 1} current={-1} /> : null)
    : mode === 'trace' ? <GuideOverlay lesson={lesson} upTo={i} current={i} /> : null;

  return (
    <div className="screen art-lesson">
      <div className="quiz-top">
        <button className="btn btn-ghost btn-small" onClick={() => (!ops.length || confirm('Stop this drawing? It won’t be saved.')) && onBack()}>✕</button>
        <div className="grow art-steps-dots">{lesson.steps.map((_, k) => <span key={k} className={k < i || stage === 'color' ? 'done' : k === i ? 'on' : ''} />)}<span className={stage === 'color' ? 'on' : ''}>🖍️</span></div>
        <span className="muted small">{lesson.emoji} {lv.name}</span>
      </div>

      <div className="art-instr card">
        <div className="art-example">
          {stage === 'steps' && mode === 'copy'
            ? <LessonPic lesson={lesson} upTo={i} highlight={i} size={150} />
            : <LessonPic lesson={lesson} size={84} />}
          <small className="muted">{stage === 'steps' && mode === 'copy' ? 'Copy this' : 'Goal'}</small>
        </div>
        <div className="grow">
          {stage === 'steps' ? (
            <>
              <p className="muted small">Step {i + 1} of {n}{step.light ? ' · ✏️ draw lightly' : ''}</p>
              <p className="art-say">{step.say} <button className="speak-btn" onClick={() => sayEn(step.say)} aria-label="Read it to me">🔊</button></p>
            </>
          ) : (
            <>
              <p className="muted small">Last step!</p>
              <p className="art-say">Color it in! 🖍️ {lesson.color}</p>
              <p className="muted small">Tip: tap 🪣 Fill, pick a color, then tap inside a shape.</p>
            </>
          )}
          <div className="seg art-mode">
            {stage === 'steps' ? (
              <>
                <button className={mode === 'trace' ? 'on' : ''} onClick={() => setMode('trace')}>✏️ Trace</button>
                <button className={mode === 'copy' ? 'on' : ''} onClick={() => setMode('copy')}>👀 Copy</button>
              </>
            ) : (
              <>
                <button className={!lines ? 'on' : ''} onClick={() => setLines(false)}>Hide lines</button>
                <button className={lines ? 'on' : ''} onClick={() => setLines(true)}>Show lines</button>
              </>
            )}
          </div>
        </div>
      </div>
      {cheer && <div className="art-cheer">{cheer}</div>}

      <DrawCanvas ops={ops} onChange={setOps} overlay={overlay} tool={tool} onTool={setTool} reserve={330} />

      <div className="art-bottom">
        {stage === 'steps' && preview && <button className="btn" onClick={next}>Skip ▸</button>}
        {stage === 'steps'
          ? <button className="btn btn-primary btn-lg grow" disabled={!drewThisStep} onClick={next}>{drewThisStep ? (i + 1 < n ? 'Next step ▸' : 'Time to color! 🖍️') : 'Draw this step first ✏️'}</button>
          : <button className="btn btn-done btn-lg grow" disabled={busy || (!ops.length && !preview)} onClick={finish}>{busy ? 'Saving…' : 'I’m done! 🎉'}</button>}
      </div>
    </div>
  );
}

/** Dotted guide lines on the paper: earlier steps faint, the current step bright. */
function GuideOverlay({ lesson, upTo, current }: { lesson: ArtLesson; upTo: number; current: number }) {
  return (
    <g>
      {lesson.steps.slice(0, upTo + 1).map((s, i) => s.d.map((d, k) => (
        <path key={`${i}-${k}`} d={d} fill="none" className={i === current ? 'guide-now' : 'guide-old'}
          strokeDasharray={i === current ? '9 7' : s.light ? '6 8' : undefined} strokeLinecap="round" strokeLinejoin="round" />
      )))}
    </g>
  );
}

// ---------------------------------------------------------------------
// Free drawing
// ---------------------------------------------------------------------
function FreeDraw({ onBack, onGallery }: { onBack: () => void; onGallery: () => void }) {
  useFocusMode();
  const { kid, reload } = useKid();
  const [ops, setOps] = useState<Op[]>([]);
  const [saved, setSaved] = useState(false);
  const started = useRef(Date.now());
  const { run, busy } = useAction();
  const toast = useToast();
  const save = () => run(async () => {
    await api.finishDraw(kid.id, {
      topic: FREE_DRAW, topicName: 'Free drawing', difficulty: 'free', score: 1, total: 1,
      seconds: (Date.now() - started.current) / 1000, details: { v: 1, kind: 'draw', lesson: FREE_DRAW, art: { v: 1, ops: compact(ops) } },
    });
    sounds.chime(); toast('Saved to your gallery! 🖼️');
    setSaved(true);
    await reload(['practice']);
  });
  if (saved) {
    return (
      <div className="screen">
        <div className="card center">
          <h1>🖼️ Saved!</h1>
          <img className="art-result" src={artImage(ops, 520)} alt="Your drawing" />
          <div className="form-actions center wrap">
            <button className="btn" onClick={onBack}>← Studio</button>
            <button className="btn" onClick={onGallery}>🖼️ Gallery</button>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="screen art-lesson">
      <div className="row-between">
        <button className="btn btn-ghost btn-small" onClick={() => (!ops.length || confirm('Leave without saving?')) && onBack()}>← Studio</button>
        <b>🖍️ Free draw</b>
        <span />
      </div>
      <DrawCanvas ops={ops} onChange={setOps} reserve={230} />
      <div className="art-bottom">
        <button className="btn btn-done btn-lg grow" disabled={!ops.length || busy} onClick={save}>{busy ? 'Saving…' : 'Save to my gallery 🖼️'}</button>
      </div>
      <p className="muted small center">Free drawings are just for fun, so no stars. Try a lesson to win medals!</p>
    </div>
  );
}

// ---------------------------------------------------------------------
// Gallery
// ---------------------------------------------------------------------
export const artOf = (a: PracticeAttempt): Op[] => ((a.details as { art?: { ops?: Op[] } } | undefined)?.art?.ops) || [];
export const drawingName = (a: PracticeAttempt) => (a.topic === FREE_DRAW ? 'Free drawing' : artLesson(a.topic)?.name || 'Drawing');

export function ArtGrid({ items, onOpen }: { items: PracticeAttempt[]; onOpen: (a: PracticeAttempt) => void }) {
  return (
    <div className="art-gallery">
      {items.map((a) => (
        <button key={a.id} className="art-thumb" onClick={() => onOpen(a)}>
          <img src={artImage(artOf(a), 240, a.id)} alt={drawingName(a)} loading="lazy" />
          <small>{drawingName(a)}</small>
        </button>
      ))}
    </div>
  );
}

function Gallery({ onBack }: { onBack: () => void }) {
  const { kid } = useKid();
  const [list, setList] = useState<PracticeAttempt[] | null>(null);
  const [open, setOpen] = useState<PracticeAttempt | null>(null);
  useEffect(() => { api.listDrawings(kid.id).then(setList).catch(() => setList([])); }, [kid.id]);
  const big = useMemo(() => (open ? artImage(artOf(open), 600, open.id) : ''), [open]);
  return (
    <div className="screen">
      <div className="row-between">
        <button className="btn btn-ghost btn-small" onClick={onBack}>← Studio</button>
        <b>🖼️ My gallery</b>
        <span />
      </div>
      {list === null && <div className="loading"><div className="spinner" />Loading…</div>}
      {list && !list.length && <p className="muted center">No drawings yet. Try a lesson or Free draw!</p>}
      {list && <ArtGrid items={list} onOpen={setOpen} />}
      <Sheet open={!!open} onClose={() => setOpen(null)} title={open ? drawingName(open) : ''}>
        {open && <div className="center"><img className="art-result" src={big} alt={drawingName(open)} /><p className="muted small">{niceDate(open.done_on)}</p></div>}
      </Sheet>
    </div>
  );
}
