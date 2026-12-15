import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useKid } from './KidContext';
import * as api from '../../lib/api';
import type { PracticeResult } from '../../lib/types';
import { DAILY_CAP, MEDAL_EMOJI, earnNeeded, levelById, subjectToday } from '../../practice/levels';
import type { Level, Problem, QuestionLog, Topic } from '../../practice/types';
import { sameValue } from '../../practice/num';
import { BlocksPic, ClockPic, ShapePic } from '../../practice/Shapes';
import { ScratchPad, type Pad } from '../../practice/ScratchPad';
import { Empty, ProgressBar, useAction } from '../../components/ui';
import { bigCelebration, burst, praise, sounds } from '../../lib/fx';
import { todayStr } from '../../lib/dates';
import { Hebrew } from './Hebrew';
import { Social } from './Social';
import { Draw } from './Draw';
import { Keywords } from './Keywords';
import { PreviewTools, starsNote } from './PreviewTools';
import { reveal, toTop, useFocusMode } from '../../lib/focus';

type View = { type: 'home' } | { type: 'lesson'; topic: Topic } | { type: 'quiz'; topic: Topic; mode: 'quiz' | 'challenge'; n: number };

export function say(text: string) {
  try {
    if (!('speechSynthesis' in window)) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/□/g, 'blank').replace(/−/g, ' minus ').replace(/\+/g, ' plus '));
    u.rate = 0.88;
    speechSynthesis.speak(u);
  } catch { /* no voice available */ }
}

const SUBJECT_KEY = 'gsg-practice-subject';
type Subject = 'math' | 'hebrew' | 'kw' | 'social' | 'draw';

export function Practice() {
  const { kid, reload } = useKid();
  const level = levelById(kid.math_level);
  const he = !!kid.hebrew;
  const soc = !!kid.social;
  const art = !!kid.drawing;
  const kw = !!kid.keywords;
  const [subject, setSubject] = useState<Subject>(() => {
    try { return (localStorage.getItem(SUBJECT_KEY) as Subject) || 'math'; } catch { return 'math'; }
  });
  useEffect(() => { reload(['kid', 'practice']); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const pickSubject = (x: Subject) => { setSubject(x); try { localStorage.setItem(SUBJECT_KEY, x); } catch { /* private mode */ } };

  const on: Subject[] = [...(level ? ['math' as const] : []), ...(he ? ['hebrew' as const] : []), ...(kw ? ['kw' as const] : []), ...(soc ? ['social' as const] : []), ...(art ? ['draw' as const] : [])];
  if (!on.length) {
    return (
      <div className="screen">
        <Empty emoji="🧮" title="Practice is almost ready!">
          <p>Ask a grown-up to turn on math, Hebrew, keywords, social skills or drawing for you. (Grown-ups: Parent mode → Kids → {kid.name} → ⚙️ Settings.)</p>
        </Empty>
      </div>
    );
  }
  const shown: Subject = on.includes(subject) ? subject : on[0];
  const LABEL: Record<Subject, string> = { math: '🧮 Math', hebrew: '🇮🇱 Hebrew', kw: '🔑 Keywords', social: '🤝 Social', draw: '🎨 Draw' };
  const seg = on.length > 1 ? (
    <div className="seg subject-seg">
      {on.map((x) => <button key={x} className={shown === x ? 'on' : ''} onClick={() => pickSubject(x)}>{LABEL[x]}</button>)}
    </div>
  ) : null;
  if (shown === 'hebrew') return <Hebrew seg={seg} />;
  if (shown === 'kw') return <Keywords seg={seg} />;
  if (shown === 'social') return <Social seg={seg} />;
  if (shown === 'draw') return <Draw seg={seg} />;
  return <MathPractice level={level!} seg={seg} />;
}

function MathPractice({ level, seg }: { level: Level; seg: React.ReactNode }) {
  const { practice, medals, ledger } = useKid();
  const [view, setView] = useState<View>({ type: 'home' });
  useEffect(() => { window.scrollTo({ top: 0 }); }, [view]);

  if (view.type === 'lesson') return <LessonView level={level} topic={view.topic} onBack={() => setView({ type: 'home' })} onQuiz={() => setView({ type: 'quiz', topic: view.topic, mode: 'quiz', n: 0 })} />;
  if (view.type === 'quiz') return <QuizView key={`${view.topic.id}-${view.mode}-${view.n}`} level={level} topic={view.topic} mode={view.mode} onBack={() => setView({ type: 'home' })} onAgain={() => setView({ ...view, n: view.n + 1 })} />;

  const today = todayStr();
  const earnedIds = new Set(ledger.filter((l) => l.practice_id && l.kind === 'earn').map((l) => l.practice_id));
  const subj = subjectToday(practice.filter((a) => a.level !== 'he' && a.level !== 'social' && a.level !== 'draw' && a.level !== 'kw' && a.done_on === today && earnedIds.has(a.id)).length);

  return (
    <div className="screen">
      {seg}
      <div className="hero card practice-hero">
        <div className="hero-text">
          <p className="muted">{level.emoji} {level.name} math</p>
          <h1>Practice</h1>
          <p className="muted small">Learn a trick, then try a quiz. Right answers earn stars, and harder levels earn more!</p>
        </div>
        <div className="medal-total">
          {(['gold', 'silver', 'bronze'] as const).map((m) => <span key={m}>{MEDAL_EMOJI[m]} {medals.filter((x) => x.medal === m && !x.topic.startsWith('he-') && !x.topic.startsWith('soc-') && !x.topic.startsWith('draw-')).length}</span>)}
        </div>
      </div>
      <p className={`subject-today ${subj.rate === 0 ? 'done' : ''}`}>{subj.text}</p>

      {level.topics.map((t) => {
        const mine = practice.filter((a) => a.topic === t.id);
        const has = (m: string) => medals.some((x) => x.topic === t.id && x.medal === m);
        const best = mine.reduce((b, a) => Math.max(b, a.score / a.total), -1);
        const left = Math.max(0, DAILY_CAP - mine.filter((a) => a.done_on === today && earnedIds.has(a.id)).length);
        const passes = mine.filter((a) => a.passed).length;
        return (
          <div key={t.id} className="card topic-card">
            <div className="topic-head">
              <span className="topic-emoji">{t.emoji}</span>
              <div className="grow">
                <div className="topic-name">{t.name}</div>
                <div className="muted small">{t.blurb}</div>
              </div>
              <div className="topic-medals" title="Bronze: pass a quiz · Silver: pass 3 quizzes · Gold: 100% on a challenge">
                {(['bronze', 'silver', 'gold'] as const).map((m) => <span key={m} className={has(m) ? '' : 'dim'}>{MEDAL_EMOJI[m]}</span>)}
              </div>
            </div>
            <div className="topic-meta muted small">
              {best >= 0 ? <>Best: <b>{Math.round(best * 100)}%</b> · </> : null}
              {!has('silver') && <>Passed {Math.min(passes, 3)}/3 for 🥈 · </>}
              {left > 0 ? <>⭐ {left} star quiz{left === 1 ? '' : 'zes'} left today</> : <>⭐ Star limit reached today (medals still count!)</>}
            </div>
            <div className="topic-actions">
              <button className="btn btn-small" onClick={() => setView({ type: 'lesson', topic: t })}>📖 Learn</button>
              <button className="btn btn-small btn-primary" onClick={() => setView({ type: 'quiz', topic: t, mode: 'quiz', n: 0 })}>✏️ Quiz</button>
              <button className={`btn btn-small ${has('silver') ? 'btn-gold' : ''}`} disabled={!has('silver')} onClick={() => setView({ type: 'quiz', topic: t, mode: 'challenge', n: 0 })}
                title={has('silver') ? 'Harder questions. 100% earns gold!' : 'Earn silver to unlock'}>
                {has('silver') ? '🏆 Challenge' : '🔒 Challenge'}
              </button>
            </div>
          </div>
        );
      })}

      {level.soon && (
        <div className="card soon-card">
          <b>Coming soon</b>
          <div className="chip-row">{level.soon.map((s) => <span key={s} className="chip">{s}</span>)}</div>
        </div>
      )}
      <p className="muted small center">🥉 Pass a quiz (80%+) · 🥈 Pass 3 quizzes · 🥇 Get 100% on a challenge</p>
    </div>
  );
}

// ---------------------------------------------------------------------
// Lesson: the trick + worked examples revealed one step at a time
// ---------------------------------------------------------------------
function LessonView({ level, topic, onBack, onQuiz }: { level: Level; topic: Topic; onBack: () => void; onQuiz: () => void }) {
  useFocusMode();
  const [examples, setExamples] = useState<Problem[]>(() => [topic.gen(false)]);
  const [shown, setShown] = useState(0);
  const ex = examples[examples.length - 1];
  const lines = useMemo(() => [
    ...(ex.steps || []).map((s) => (s.label.endsWith('= ?') ? s.label.replace(/= \?$/, `= ${s.answer}`) : /[=…]$/.test(s.label) ? `${s.label} ${s.answer}` : `${s.label} → ${s.answer}`)),
    ...(ex.steps?.length ? ex.solution.slice(-1) : ex.solution),
    ...(ex.choices ? [`Answer: ${ex.answer}`] : []),
  ], [ex]);
  const done = shown >= lines.length;

  return (
    <div className="screen">
      <button className="btn btn-ghost btn-small" onClick={onBack}>← Topics</button>
      <div className="card lesson-card">
        <p className="muted small">{topic.emoji} {topic.name} · Mini-lesson</p>
        <h1>{topic.lesson.title}</h1>
        <ol className="lesson-tips">
          {topic.lesson.tip.map((t, i) => <li key={i}>{t}</li>)}
        </ol>
        {level.little && <button className="btn btn-small" onClick={() => say(topic.lesson.tip.join(' '))}>🔊 Read to me</button>}
      </div>

      <div className="card lesson-card">
        <h2>👀 Watch me solve one {examples.length > 1 ? `(#${examples.length})` : ''}</h2>
        <ProblemView p={ex} little={!!level.little} />
        {ex.choices && <div className="chip-row center">{ex.choices.map((c) => <span key={c} className={`chip ${done && c === ex.answer ? 'chip-on' : ''}`}>{ex.shapeChoices ? <ShapePic id={c} size={44} /> : c}</span>)}</div>}
        <div className="worked">
          {lines.slice(0, shown).map((l, i) => <div key={i} className="worked-line">{l}</div>)}
        </div>
        <div className="form-actions center">
          {!done
            ? <button className="btn btn-primary" onClick={() => { setShown(shown + 1); if (level.little) say(lines[shown]); }}>{shown === 0 ? 'Show the first step ▸' : 'Next step ▸'}</button>
            : examples.length < 3 && <button className="btn" onClick={() => { setExamples([...examples, topic.gen(false)]); setShown(0); }}>Another example 🔁</button>}
        </div>
      </div>
      <button className="btn btn-done btn-lg wide" onClick={onQuiz}>I'm ready — start the quiz ✏️</button>
    </div>
  );
}

// ---------------------------------------------------------------------
// The question itself
// ---------------------------------------------------------------------
function ProblemView({ p, little }: { p: Problem; little: boolean }) {
  return (
    <div className={`problem ${little ? 'little' : ''}`}>
      <div className="problem-text">
        {p.text}
        {little && p.say && <button className="speak-btn" onClick={() => say(p.say!)} aria-label="Read it to me">🔊</button>}
      </div>
      {p.pics && (
        <div className="pics">
          <span className="pic-group">{Array.from({ length: p.pics.a }, (_, i) => (
            <span key={i} className={p.pics!.op === '-' && i >= p.pics!.a - (p.pics!.b || 0) ? 'gone' : ''}>{p.pics!.emoji}</span>
          ))}</span>
          {p.pics.op === '+' && <><span className="pic-op">+</span><span className="pic-group">{Array.from({ length: p.pics.b || 0 }, (_, i) => <span key={i}>{p.pics!.emoji}</span>)}</span></>}
        </div>
      )}
      {p.shape && !p.shapeChoices && <div className="center"><ShapePic id={p.shape} size={little ? 120 : 90} /></div>}
      {p.blocks && <BlocksPic tens={p.blocks.tens} ones={p.blocks.ones} />}
      {p.clock && <ClockPic h={p.clock.h} m={p.clock.m} size={little ? 170 : 140} />}
      {p.expr && <div className="problem-expr">{p.expr}</div>}
    </div>
  );
}

// ---------------------------------------------------------------------
// Quiz
// ---------------------------------------------------------------------
type Stage = 'try1' | 'try2' | 'steps' | 'try3' | 'right' | 'shown';

function makeSet(topic: Topic, ch: boolean, n: number) {
  const out: Problem[] = []; const keys = new Set<string>();
  for (let i = 0; out.length < n && i < n * 30; i++) {
    const p = topic.gen(ch);
    const k = `${p.text}|${p.expr}|${p.answer}|${p.shape}|${p.pics?.emoji}|${p.clock?.h}:${p.clock?.m}|${p.blocks?.tens}`;
    if (keys.has(k) && i < n * 25) continue;
    keys.add(k); out.push(p);
  }
  return out;
}

function QuizView({ level, topic, mode, onBack, onAgain }: { level: Level; topic: Topic; mode: 'quiz' | 'challenge'; onBack: () => void; onAgain: () => void }) {
  useFocusMode();
  const { kid, reload, preview } = useKid();
  const little = !!level.little;
  const typed = !little || !!level.keypad; // typed answers on a keypad (not the 0–10 buttons)
  const [problems] = useState(() => makeSet(topic, mode === 'challenge', level.n));
  const [i, setI] = useState(0);
  const [logs, setLogs] = useState<QuestionLog[]>([]);
  const [stage, setStage] = useState<Stage>('try1');
  const [input, setInput] = useState('');
  const [tries, setTries] = useState<string[]>([]);
  const [hints, setHints] = useState(0);
  const [hint, setHint] = useState('');
  const [stepVals, setStepVals] = useState<string[]>([]);
  const [stepGot, setStepGot] = useState<string[][]>([]);
  const [stepDone, setStepDone] = useState<boolean[]>([]);
  const [active, setActive] = useState(-1);
  const [pad, setPad] = useState<Pad | null>(null);
  const [padOpen, setPadOpen] = useState(false);
  const [padBig, setPadBig] = useState(false);
  const [shake, setShake] = useState(false);
  const [result, setResult] = useState<PracticeResult | null>(null);
  const [finalScore, setFinalScore] = useState(0);
  const started = useRef(Date.now());
  const { run, busy } = useAction();
  const p = problems[i];
  const counted = stage === 'right' && hints <= 1;
  const answering = stage === 'try1' || stage === 'try2' || stage === 'try3';

  useEffect(() => {
    setPadOpen(!little && !!p?.work && window.innerWidth > 700);
    if (little && p?.say) setTimeout(() => say(p.say!), 250);
  }, [i]); // eslint-disable-line react-hooks/exhaustive-deps

  const wrong = () => { setShake(true); setTimeout(() => setShake(false), 450); sounds.oops(); };

  const submit = useCallback((val: string) => {
    if (!p || !answering || !val.trim()) return;
    const ok = p.choices ? val === p.answer : sameValue(val, p.answer);
    setTries((t) => [...t, val]);
    if (ok) {
      setStage('right'); sounds.check();
      if (hints <= 1) burst(0.5, 0.45);
      return;
    }
    wrong();
    setInput('');
    if (stage === 'try1') {
      const trap = p.traps?.find(([w]) => (p.choices ? w === val : sameValue(w, val)));
      const h = trap ? trap[1] : p.hint;
      setHint(h); setHints(1); setStage('try2');
      if (little) say(h);
    } else if (stage === 'try2') {
      setHints(2);
      if (p.steps?.length) {
        setStage('steps'); setStepVals(p.steps.map(() => '')); setStepGot(p.steps.map(() => [])); setStepDone(p.steps.map(() => false)); setActive(0);
        setHint('Let’s break it into steps. Fill in each box.');
      } else {
        const h = p.hint2 || p.hint;
        setHint(h); setStage('try3');
        if (little) say(h);
      }
    } else {
      setHints(3); setStage('shown');
      if (little) say(`The answer is ${p.answer}. ${p.solution.join('. ')}`);
    }
  }, [p, answering, stage, hints, little]);

  const submitStep = (j: number, val: string) => {
    if (!p?.steps || !val.trim() || stepDone[j]) return;
    const st = p.steps[j];
    const ok = st.choices ? val === st.answer : sameValue(val, st.answer);
    const got = stepGot.map((g, k) => (k === j ? [...g, val] : g));
    setStepGot(got);
    if (!ok && got[j].length < 2) { wrong(); setStepVals(stepVals.map((v, k) => (k === j ? '' : v))); return; }
    if (ok) sounds.tap(); else wrong();
    const done = stepDone.map((d, k) => (k === j ? true : d));
    setStepDone(done);
    setStepVals(stepVals.map((v, k) => (k === j ? (ok ? val : st.answer) : v)));
    const next = done.findIndex((d) => !d);
    if (next >= 0) setActive(next);
    else { setActive(-1); setStage('try3'); setHint('Now use your steps to answer the question.'); }
  };

  // typing goes to the main answer or the active step box
  const type = useCallback((key: string) => {
    const target = stage === 'steps' && active >= 0 ? active : -1;
    const edit = (v: string) => (key === '⌫' ? v.slice(0, -1) : key === 'C' ? '' : (v + key).slice(0, 14));
    if (target >= 0) setStepVals((vals) => vals.map((v, k) => (k === target ? edit(v) : v)));
    else if (answering) setInput(edit);
  }, [stage, active, answering]);

  const enter = useCallback(() => {
    if (stage === 'steps' && active >= 0) submitStep(active, stepVals[active]);
    else if (answering) submit(input);
    else if (stage === 'right' || stage === 'shown') next();
  }, [stage, active, stepVals, answering, input, submit]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (result || !typed) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT' || (e.target as HTMLElement)?.tagName === 'TEXTAREA') return;
      if (/^[0-9.\/$]$/.test(e.key)) type(e.key);
      else if (e.key === '-') type('-');
      else if (e.key === ' ') type(' ');
      else if (e.key === 'Backspace') type('⌫');
      else if (e.key === 'Enter') { e.preventDefault(); enter(); }
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [type, enter, result, typed]);

  const next = (skipped = false) => {
    const log: QuestionLog = {
      text: p.text, expr: p.expr, answer: p.answer, tries, hints: skipped ? 3 : hints, correct: !skipped && counted,
      ...(p.steps && stage !== 'try1' && hints >= 2 ? { steps: p.steps.map((s, k) => ({ label: s.label, answer: s.answer, got: stepGot[k] || [] })) } : {}),
      ...(pad && pad.strokes.length ? { pad } : {}),
    };
    const all = [...logs, log];
    setLogs(all);
    if (i + 1 < problems.length) {
      toTop(); setI(i + 1); setStage('try1'); setInput(''); setTries([]); setHints(0); setHint(''); setPad(null); setActive(-1); setPadBig(false);
      setStepVals([]); setStepGot([]); setStepDone([]);
      return;
    }
    const score = all.filter((l) => l.correct).length;
    setFinalScore(score);
    run(async () => {
      const r = await api.finishPractice(kid.id, {
        level: level.id, topic: topic.id, topicName: topic.name, mode, score, total: all.length,
        seconds: (Date.now() - started.current) / 1000, details: { v: 1, questions: all },
      });
      setResult(r);
      if (r.passed) { bigCelebration(); sounds.fanfare(); } else sounds.chime();
      await reload(['practice', 'ledger']);
    });
  };

  if (result) {
    const stars = result.awards.reduce((n, a) => n + a.amount, 0);
    const medal = result.awards.find((a) => a.medal);
    const total = logs.length;
    return (
      <div className="screen">
        <div className="card center quiz-done">
          {medal ? <div className="medal-big">{MEDAL_EMOJI[medal.medal!]}</div> : <div className="medal-big">{result.passed ? '🌟' : '💪'}</div>}
          <h1>{result.passed ? praise() : 'Good practice!'}</h1>
          <p className="score-big">{finalScore} / {total}</p>
          <ProgressBar value={finalScore / total} color={result.passed ? 'var(--good, #24a148)' : 'var(--gold)'} />
          {!result.passed && <p className="muted">Get {Math.ceil(total * 0.8)} right to pass. Try the lesson again, then have another go!</p>}
          {finalScore < earnNeeded(total) && <p className="muted small">Stars start at {earnNeeded(total)} right answers.</p>}
          {result.awards.length > 0 && (
            <div className="awards">
              {result.awards.map((a, k) => <div key={k} className="award-row"><span>{a.medal ? MEDAL_EMOJI[a.medal] : '⭐'} {a.reason}</span><b>+{a.amount} ★</b></div>)}
              <p className="muted small">{starsNote(preview, stars)}</p>
            </div>
          )}
          {result.capped && <p className="muted small">You did {DAILY_CAP} star quizzes on this topic today, so this one is just for practice. Try another topic, or come back tomorrow!</p>}
          {result.subject_done && <p className="muted small">You’ve used up today’s math quiz stars, so this one is just for practice. Stars come back tomorrow! 🌙</p>}
          {result.rate === 50 && !result.capped && <p className="muted small">Half stars now: you’ve done lots of quizzes today. Great work! 💪</p>}
          <div className="form-actions center">
            <button className="btn" onClick={onBack}>← Topics</button>
            <button className="btn btn-primary" onClick={onAgain}>Try another quiz 🔁</button>
          </div>
        </div>
        <div className="card">
          <h3>Your answers</h3>
          {logs.map((l, k) => (
            <div key={k} className={`review-row ${l.correct ? 'ok' : 'miss'}`}>
              <span>{l.correct ? '✅' : '🔸'}</span>
              <span className="grow">{l.expr || l.text}</span>
              <b>{l.answer}</b>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!p) return null;
  const keypadNumbers = !typed && !p.choices;
  return (
    <div className="screen quiz">
      <div className="quiz-top">
        <button className="btn btn-ghost btn-small" onClick={() => (logs.length === 0 && stage === 'try1') || confirm('Stop this quiz? Your answers won’t be saved.') ? onBack() : null}>✕</button>
        <div className="grow"><ProgressBar value={(i + (stage === 'right' || stage === 'shown' ? 1 : 0)) / problems.length} /></div>
        <span className="muted small">{i + 1}/{problems.length}{mode === 'challenge' ? ' 🏆' : ''}</span>
      </div>
      <PreviewTools key={i} answer={p.answer} onSkip={() => next(true)} done={busy} />

      <div className={`card quiz-card ${shake ? 'shake' : ''}`}>
        <ProblemView p={p} little={little} />

        {/* choices */}
        {p.choices && (
          <div className={`choice-grid ${p.shapeChoices ? 'shapes' : ''} ${p.choices.length <= 3 && !p.shapeChoices && p.choices.every((c) => c.length <= 2) ? 'signs' : ''}`}>
            {p.choices.map((c) => {
              const picked = tries.includes(c);
              const isAns = (stage === 'right' || stage === 'shown') && c === p.answer;
              return (
                <button key={c} className={`choice ${isAns ? 'right' : picked && c !== p.answer ? 'wrong' : ''}`} disabled={!answering || (picked && c !== p.answer)} onClick={() => submit(c)}>
                  {p.shapeChoices ? <ShapePic id={c} size={little ? 84 : 64} /> : c}
                </button>
              );
            })}
          </div>
        )}

        {/* typed answer */}
        {!p.choices && !keypadNumbers && (
          <button className={`answer-box ${little ? 'little-answer' : ''} ${active === -1 && answering ? 'active' : ''} ${stage === 'right' ? 'right' : ''}`} onClick={() => setActive(-1)} disabled={!answering && stage !== 'right'}>
            {stage === 'right' ? tries[tries.length - 1] : stage === 'shown' ? <span className="muted">{p.answer}</span> : input || <span className="muted">Your answer</span>}
            {answering && active === -1 && <span className="caret" />}
          </button>
        )}

        {/* feedback */}
        {stage === 'right' && (
          <div className="feedback good">{hints === 0 ? `✓ ${praise()}` : hints === 1 ? '✓ You got it on the second try!' : '✓ You got it! (This one doesn’t count, but you learned it!)'}</div>
        )}
        {(stage === 'try2' || stage === 'try3' || stage === 'steps') && hint && (
          <div className="feedback hint">
            <b>{stage === 'try2' ? '💡 Hint' : '🪜 Hint 2'}</b> {hint}
            {little && <button className="speak-btn" onClick={() => say(hint)} aria-label="Read hint">🔊</button>}
          </div>
        )}
        {stage === 'shown' && (
          <div className="feedback show">
            <b>Here’s how:</b>
            {p.solution.map((l, k) => <div key={k} className="worked-line">{l}</div>)}
            <div>Answer: <b>{p.answer}</b></div>
          </div>
        )}

        {/* step boxes (hint 2) */}
        {p.steps && (stage === 'steps' || (hints >= 2 && stage !== 'try1')) && (
          <div className="step-boxes">
            {p.steps.map((st, j) => (
              <div key={j} className={`step-box ${stepDone[j] ? 'done' : ''} ${active === j && stage === 'steps' ? 'active' : ''}`} onClick={() => !stepDone[j] && setActive(j)}>
                <div className="step-label">{j + 1}. {st.label}</div>
                {st.choices ? (
                  <div className="chip-row">
                    {st.choices.map((c) => (
                      <button key={c} className={`chip ${stepVals[j] === c ? 'chip-on' : ''} ${(stepGot[j] || []).includes(c) && c !== st.answer ? 'wrongchip' : ''}`} disabled={stepDone[j] || stage !== 'steps'} onClick={() => submitStep(j, c)}>{c}</button>
                    ))}
                  </div>
                ) : (
                  <div className="step-input">
                    {stepVals[j] || <span className="muted">?</span>}
                    {active === j && stage === 'steps' && <span className="caret" />}
                  </div>
                )}
                {stepDone[j] && (stepGot[j] || []).length > 0 && !sameValue(stepGot[j][stepGot[j].length - 1], st.answer) && stepGot[j][stepGot[j].length - 1] !== st.answer && <div className="muted small">It’s {st.answer}.</div>}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* input pads */}
      {keypadNumbers && answering && (
        <div className="num-buttons" key={`n${hints}`} ref={hints ? reveal : undefined}>
          {Array.from({ length: 11 }, (_, n) => String(n)).map((n) => (
            <button key={n} className={`num-btn ${tries.includes(n) ? 'tried' : ''}`} disabled={tries.includes(n)} onClick={() => submit(n)}>{n}</button>
          ))}
        </div>
      )}
      {typed && (answering || (stage === 'steps' && active >= 0 && !p.steps?.[active]?.choices)) && !(answering && p.choices) && (
        little ? (
          <div className="keypad little-keypad" key={`l${hints}`} ref={hints ? reveal : undefined}>
            {['7', '8', '9', '4', '5', '6', '1', '2', '3', 'C', '0', '⌫'].map((k) => (
              <button key={k} onClick={() => type(k)} className={k === '⌫' || k === 'C' ? 'kp-del' : ''} aria-label={k === 'C' ? 'Clear' : k === '⌫' ? 'Delete' : k}>{k}</button>
            ))}
            <button className="kp-go" onClick={enter} disabled={busy}>Check ✓</button>
          </div>
        ) : (
          <div className="keypad" key={`k${hints}`} ref={hints ? reveal : undefined}>
            {['7', '8', '9', '4', '5', '6', '1', '2', '3', '.', '0', '⌫'].map((k) => (
              <button key={k} onClick={() => type(k)} className={k === '⌫' ? 'kp-del' : ''}>{k}</button>
            ))}
            <button onClick={() => type('/')} className="kp-sm">/</button>
            <button onClick={() => type('-')} className="kp-sm">−</button>
            <button className="kp-go" onClick={enter} disabled={busy}>Check ✓</button>
          </div>
        )
      )}
      {(stage === 'right' || stage === 'shown') && (
        <button ref={reveal} className="btn btn-primary btn-lg wide" disabled={busy} onClick={() => next()}>{i + 1 < problems.length ? 'Next ▸' : busy ? 'Saving…' : 'Finish 🎉'}</button>
      )}

      {typed && (
        <div className="pad-wrap">
          <button className="btn btn-small btn-ghost" onClick={() => setPadOpen(!padOpen)}>✏️ {padOpen ? 'Hide' : 'Show'} scratch pad{pad?.strokes.length ? ' •' : ''}</button>
          {padOpen && <ScratchPad value={pad} onChange={setPad} big={padBig} onBig={setPadBig} title={[p.text, p.expr].filter(Boolean).join('   ')} />}
        </div>
      )}
    </div>
  );
}
