import { useEffect, useMemo, useRef, useState } from 'react';
import { useKid } from './KidContext';
import * as api from '../../lib/api';
import type { PracticeResult } from '../../lib/types';
import { DAILY_CAP, MEDAL_EMOJI, earnNeeded, subjectToday } from '../../practice/levels';
import { SOC_LEVELS, SOC_UNITS, makeSocQuiz, socPassNeeded, type Level, type SocItem, type Unit } from '../../social/units';
import type { Choice, LearnCard } from '../../social/types';
import { SceneView } from '../../social/Scene';
import { ProgressBar, useAction, useToast } from '../../components/ui';
import { PreviewTools, starsNote } from './PreviewTools';
import { bigCelebration, praise, sounds } from '../../lib/fx';
import { todayStr } from '../../lib/dates';
import { reveal, toTop, useFocusMode } from '../../lib/focus';

type View = { type: 'home' } | { type: 'learn'; unit: Unit; d: Level } | { type: 'quiz'; unit: Unit; d: Level; n: number };

/** What gets saved for each activity so a grown-up can read it. */
export interface SocLog {
  q: string;
  story?: string;
  kind: SocItem['kind'];
  /** choice: the options tapped, in order */
  tries?: string[];
  answer?: string;
  correct?: boolean;
  /** open / two: what she typed */
  typed?: string[];
  /** open / two: example answers she said were like hers */
  matched?: string[];
}

const RANK: Record<Level, number> = { easy: 0, medium: 1, hard: 2 };
const lvName = (d: Level) => SOC_LEVELS.find((x) => x.id === d)!.name;

function sayEn(text: string) {
  try {
    if (!('speechSynthesis' in window)) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/[“”]/g, '"'));
    u.lang = 'en-US'; u.rate = 0.95;
    speechSynthesis.speak(u);
  } catch { /* no voice */ }
}
const ReadBtn = ({ text }: { text: string }) => <button className="speak-btn" onClick={() => sayEn(text)} aria-label="Read it to me">🔊</button>;

// ---------------------------------------------------------------------
// Home
// ---------------------------------------------------------------------
export function Social({ seg }: { seg: React.ReactNode }) {
  const { practice, medals, learned, ledger } = useKid();
  const [view, setView] = useState<View>({ type: 'home' });
  useEffect(() => { window.scrollTo({ top: 0 }); }, [view]);

  if (view.type === 'learn') return <LearnView unit={view.unit} d={view.d} onBack={() => setView({ type: 'home' })} onQuiz={(d) => setView({ type: 'quiz', unit: view.unit, d, n: 0 })} />;
  if (view.type === 'quiz') return <QuizView key={`${view.unit.id}-${view.d}-${view.n}`} unit={view.unit} d={view.d} onBack={() => setView({ type: 'home' })} onAgain={() => setView({ ...view, n: view.n + 1 })} onLearn={() => setView({ type: 'learn', unit: view.unit, d: view.d })} />;

  const today = todayStr();
  const anyIds = new Set(ledger.filter((l) => l.practice_id && l.amount > 0).map((l) => l.practice_id));
  const earnIds = new Set(ledger.filter((l) => l.practice_id && l.kind === 'earn').map((l) => l.practice_id));
  const subj = subjectToday(practice.filter((a) => a.level === 'social' && a.done_on === today && earnIds.has(a.id)).length);

  return (
    <div className="screen">
      {seg}
      <div className="hero card practice-hero soc-hero">
        <div className="hero-text">
          <p className="muted">🤝 Social skills</p>
          <h1>Friendship lab</h1>
          <p className="muted small">Learn a strategy, then try it out with picture stories. Go in order, or pick any unit!</p>
        </div>
        <div className="medal-total">
          {(['gold', 'silver', 'bronze'] as const).map((m) => <span key={m}>{MEDAL_EMOJI[m]} {medals.filter((x) => x.medal === m && x.topic.startsWith('soc-')).length}</span>)}
        </div>
      </div>
      <p className={`subject-today ${subj.rate === 0 ? 'done' : ''}`}>{subj.text}</p>

      {SOC_UNITS.map((u) => {
        const has = (m: string) => medals.some((x) => x.topic === u.id && x.medal === m);
        const mine = practice.filter((a) => a.topic === u.id);
        const left = Math.max(0, DAILY_CAP - mine.filter((a) => a.done_on === today && anyIds.has(a.id)).length);
        const next = SOC_LEVELS.find((d) => !has(d.medal))?.id || 'hard';
        const didLearn = learned.some((l) => l.topic === u.id && l.difficulty === next);
        return (
          <div key={u.id} className="card topic-card soc-unit">
            <div className="topic-head">
              <span className="soc-step">{u.step}</span>
              <span className="topic-emoji">{u.emoji}</span>
              <div className="grow">
                <div className="topic-name">{u.name}</div>
                <div className="muted small">{u.blurb}</div>
              </div>
              <div className="topic-medals">
                {SOC_LEVELS.map((d) => <span key={d.id} className={has(d.medal) ? '' : 'dim'} title={`Pass ${d.name}`}>{MEDAL_EMOJI[d.medal]}</span>)}
              </div>
            </div>
            <div className="topic-actions">
              <button className={`btn btn-small ${didLearn ? '' : 'btn-primary'}`} onClick={() => setView({ type: 'learn', unit: u, d: next })}>📖 Learn{didLearn ? '' : ' (+2 ★)'}</button>
            </div>
            <div className="he-levels">
              {SOC_LEVELS.map((d) => (
                <button key={d.id} className={`he-level ${has(d.medal) ? 'won' : ''} ${d.id === next ? 'next' : ''}`} onClick={() => setView({ type: 'quiz', unit: u, d: d.id, n: 0 })}>
                  <b>{d.name}</b>
                  <small>{has(d.medal) ? `${MEDAL_EMOJI[d.medal]} won` : `${MEDAL_EMOJI[d.medal]} +${d.stars}`}</small>
                </button>
              ))}
            </div>
            <div className="muted small">{left > 0 ? `⭐ ${left} star quiz${left === 1 ? '' : 'zes'} left today` : '⭐ Star limit reached for this unit today (medals still count!)'}</div>
          </div>
        );
      })}
      <p className="muted small center">Each quiz has 10 picture stories. Get 80% of the pick-an-answer ones right on the first try to pass. Your own written ideas always count as done.</p>
      <p className="muted small center">🥉 Pass Easy (+10) · 🥈 Pass Medium (+15) · 🥇 Pass Hard (+25) · then +10 for each pass</p>
    </div>
  );
}

function LevelSeg({ d, onChange }: { d: Level; onChange: (d: Level) => void }) {
  return (
    <div className="seg">
      {SOC_LEVELS.map((x) => <button key={x.id} className={d === x.id ? 'on' : ''} onClick={() => onChange(x.id)}>{x.name}</button>)}
    </div>
  );
}

// ---------------------------------------------------------------------
// Learn: strategy cards, like a social skills group lesson
// ---------------------------------------------------------------------
function LearnView({ unit, d: d0, onBack, onQuiz }: { unit: Unit; d: Level; onBack: () => void; onQuiz: (d: Level) => void }) {
  useFocusMode();
  const { kid, learned, reload } = useKid();
  const toast = useToast();
  const [d, setD] = useState<Level>(d0);
  // cards for this level, after a quick review of the easier ones
  const cards = useMemo(() => [...unit.learn].filter((c) => RANK[c.level] <= RANK[d]).sort((a, b) => RANK[a.level] - RANK[b.level]), [unit, d]);
  const [i, setI] = useState(() => Math.max(0, cards.findIndex((c) => c.level === d0)));
  const [seen, setSeen] = useState<Set<number>>(new Set());
  const [rewarded, setRewarded] = useState(false);
  const card = cards[Math.min(i, cards.length - 1)];
  const levelCards = cards.map((c, k) => (c.level === d ? k : -1)).filter((k) => k >= 0);
  const all = levelCards.every((k) => seen.has(k));
  const already = learned.some((l) => l.topic === unit.id && l.difficulty === d);

  useEffect(() => { setI(Math.max(0, cards.findIndex((c) => c.level === d))); setSeen(new Set()); setRewarded(false); }, [d]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setSeen((s) => new Set(s).add(i)); window.scrollTo({ top: 0, behavior: 'smooth' }); }, [i]);
  useEffect(() => {
    if (!all || rewarded) return;
    setRewarded(true);
    api.finishLearn(kid.id, unit.id, d, `Social: ${unit.name}`).then((n) => {
      if (n > 0) { sounds.coin(); toast(`+${n} ★ for finishing the lesson! (waiting for a grown-up)`); reload(['ledger', 'practice']); }
    }).catch(() => { /* offline: fine */ });
  }, [all]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="screen">
      <div className="row-between">
        <button className="btn btn-ghost btn-small" onClick={onBack}>← Units</button>
        <span className="muted small">{unit.emoji} {unit.name}</span>
      </div>
      <LevelSeg d={d} onChange={setD} />
      <div className="card soc-learn" key={`${d}-${i}`}>
        <p className="muted small">{card.level !== d ? `Review · ${lvName(card.level)}` : `Lesson ${levelCards.indexOf(i) + 1} of ${levelCards.length}`}</p>
        <h2>{card.title} <ReadBtn text={`${card.title}. ${card.lines.join(' ')}`} /></h2>
        <SceneView scene={card.scene} className="soc-scene" label={card.title} />
        <ul className="soc-lines">{card.lines.map((l, k) => <li key={k}>{l}</li>)}</ul>
        {card.check && <CheckIt check={card.check} />}
      </div>
      <div className="form-actions center">
        <button className="btn btn-lg" disabled={i === 0} onClick={() => setI(i - 1)}>◀</button>
        <div className="he-dots-row">{cards.map((_c, k) => <span key={k} className={`${k === i ? 'on' : ''} ${seen.has(k) ? 'seen' : ''}`} onClick={() => setI(k)} />)}</div>
        <button className="btn btn-lg btn-primary" disabled={i >= cards.length - 1} onClick={() => setI(i + 1)}>▶</button>
      </div>
      {all && (
        <div className="card center">
          <p><b>🎉 Lesson done!</b>{!already && ' +2 ★'}</p>
          <button className="btn btn-done btn-lg wide" onClick={() => onQuiz(d)}>Try the {lvName(d)} quiz ✏️</button>
        </div>
      )}
    </div>
  );
}

function CheckIt({ check }: { check: NonNullable<LearnCard['check']> }) {
  const [picked, setPicked] = useState<Choice | null>(null);
  return (
    <div className="soc-check">
      <b>🤔 Try it: {check.q}</b>
      <div className="soc-options">
        {check.options.map((o) => (
          <button key={o.t} className={`soc-opt ${picked === o ? (o.ok ? 'right' : 'wrong') : ''}`} onClick={() => { setPicked(o); if (o.ok) sounds.check(); else sounds.oops(); }}>{o.t}</button>
        ))}
      </div>
      {picked && <div className={`feedback ${picked.ok ? 'good' : 'hint'}`}>{picked.ok ? '✓ ' : '💡 '}{picked.why}</div>}
    </div>
  );
}

// ---------------------------------------------------------------------
// Quiz
// ---------------------------------------------------------------------
type Stage = 'try1' | 'try2' | 'right' | 'shown' | 'typing' | 'compare';

function QuizView({ unit, d, onBack, onAgain, onLearn }: { unit: Unit; d: Level; onBack: () => void; onAgain: () => void; onLearn: () => void }) {
  useFocusMode();
  const { kid, reload, preview } = useKid();
  const [items] = useState(() => makeSocQuiz(unit, d));
  const [i, setI] = useState(0);
  const [logs, setLogs] = useState<SocLog[]>([]);
  const [stage, setStage] = useState<Stage>(() => (items[0].kind === 'choice' ? 'try1' : 'typing'));
  const [tries, setTries] = useState<Choice[]>([]);
  const [typed, setTyped] = useState<string[]>(['', '']);
  const [matched, setMatched] = useState<Set<number>>(new Set());
  const [result, setResult] = useState<PracticeResult | null>(null);
  const [score, setScore] = useState(0);
  const started = useRef(Date.now());
  const { run, busy } = useAction();
  const it = items[i];
  const choiceTotal = items.filter((x) => x.kind === 'choice').length;
  const need = socPassNeeded(items);
  const nBoxes = it?.kind === 'two' ? 2 : 1;
  const typedOk = typed.slice(0, nBoxes).every((t) => t.trim().length >= 3) && (nBoxes === 1 || typed[0].trim().toLowerCase() !== typed[1].trim().toLowerCase());
  const answered = stage === 'right' || stage === 'shown' || stage === 'compare';

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'smooth' }); }, [i]);

  const pick = (o: Choice) => {
    if (stage !== 'try1' && stage !== 'try2') return;
    const t = [...tries, o];
    setTries(t);
    if (o.ok) { setStage('right'); sounds.check(); return; }
    sounds.oops();
    setStage(stage === 'try1' ? 'try2' : 'shown');
  };

  const next = (skipped = false) => {
    const right = it.options?.find((o) => o.ok);
    const log: SocLog = it.kind === 'choice'
      ? { q: it.q, story: it.story, kind: 'choice', tries: tries.map((o) => o.t), answer: right?.t, correct: !skipped && tries.length === 1 && !!tries[0].ok }
      : { q: it.q, story: it.story, kind: it.kind, typed: skipped ? ['(skipped in preview)'] : typed.slice(0, nBoxes).map((t) => t.trim()), matched: [...matched].map((k) => it.examples![k]) };
    const all = [...logs, log];
    setLogs(all);
    if (i + 1 < items.length) {
      const n = items[i + 1];
      toTop(); setI(i + 1); setTries([]); setTyped(['', '']); setMatched(new Set());
      setStage(n.kind === 'choice' ? 'try1' : 'typing');
      return;
    }
    const sc = all.filter((l) => l.kind === 'choice' && l.correct).length;
    setScore(sc);
    run(async () => {
      const r = await api.finishLang(kid.id, {
        lang: 'social', topic: unit.id, topicName: `Social: ${unit.name}`, difficulty: d, score: sc, total: Math.max(1, choiceTotal),
        seconds: (Date.now() - started.current) / 1000, details: { v: 1, kind: 'social', items: all },
      });
      setResult(r);
      if (r.passed) { bigCelebration(); sounds.fanfare(); } else sounds.chime();
      await reload(['practice', 'ledger']);
    });
  };

  if (result) {
    const stars = result.awards.reduce((n, a) => n + a.amount, 0);
    const medal = result.awards.find((a) => a.medal);
    const wrote = logs.filter((l) => l.kind !== 'choice').length;
    return (
      <div className="screen">
        <div className="card center quiz-done">
          <div className="medal-big">{medal ? MEDAL_EMOJI[medal.medal!] : result.passed ? '🌟' : '💪'}</div>
          <h1>{result.passed ? praise() : 'Good practice!'}</h1>
          <p className="score-big">{score} / {choiceTotal}</p>
          <p className="muted small">right on the first try{wrote ? ` · plus ${wrote} of your own idea${wrote === 1 ? '' : 's'} ✍️` : ''}</p>
          <ProgressBar value={score / Math.max(1, choiceTotal)} color={result.passed ? '#24a148' : 'var(--gold)'} />
          {!result.passed && <p className="muted">Get {need} right to pass. Look at the lesson again, then have another go!</p>}
          {score < earnNeeded(choiceTotal) && <p className="muted small">Stars start at {earnNeeded(choiceTotal)} right answers.</p>}
          {result.awards.length > 0 && (
            <div className="awards">
              {result.awards.map((a, k) => <div key={k} className="award-row"><span>{a.medal ? MEDAL_EMOJI[a.medal] : '⭐'} {a.reason}</span><b>+{a.amount} ★</b></div>)}
              <p className="muted small">{starsNote(preview, stars)}</p>
            </div>
          )}
          {!result.awards.length && (result.capped || result.subject_done) && (result.subject_done
            ? <p className="muted small">You’ve used up today’s social skills quiz stars, so this one is just for practice. Stars come back tomorrow! 🌙</p>
            : <p className="muted small">You did {DAILY_CAP} star quizzes on this unit today, so this one is just for practice. Try another unit, or come back tomorrow!</p>)}
          <div className="form-actions center wrap">
            <button className="btn" onClick={onBack}>← Units</button>
            <button className="btn" onClick={onLearn}>📖 Lesson</button>
            <button className="btn btn-primary" onClick={onAgain}>Try again 🔁</button>
          </div>
        </div>
        <div className="card">
          <h3>Your answers</h3>
          {logs.map((l, k) => (
            <div key={k} className={`review-row ${l.kind !== 'choice' || l.correct ? 'ok' : 'miss'}`}>
              <span>{l.kind !== 'choice' ? '✍️' : l.correct ? '✅' : '🔸'}</span>
              <span className="grow">{l.q}<br /><span className="muted small">{l.kind === 'choice' ? l.answer : l.typed?.join(' · ')}</span></span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (!it) return null;

  const right = it.options?.find((o) => o.ok);
  const last = tries[tries.length - 1];
  return (
    <div className="screen quiz soc-quiz">
      <div className="quiz-top">
        <button className="btn btn-ghost btn-small" onClick={() => (logs.length === 0 && (stage === 'try1' || stage === 'typing') && !typed[0]) || confirm('Stop this quiz? Your answers won’t be saved.') ? onBack() : null}>✕</button>
        <div className="grow"><ProgressBar value={(i + (answered ? 1 : 0)) / items.length} /></div>
        <span className="muted small">{i + 1}/{items.length} · {lvName(d)}</span>
      </div>
      <PreviewTools key={i} answer={it.kind === 'choice' ? right!.t : `e.g. ${it.examples![0]}`} onSkip={() => next(true)} done={busy} />

      <div className="card soc-card">
        <SceneView scene={it.scene} className="soc-scene" label={it.story || it.q} />
        {it.story && <p className="soc-story">{it.story}</p>}
        <div className="problem-text">{it.q} <ReadBtn text={`${it.story || ''} ${it.q}`} /></div>

        {it.kind === 'choice' && (
          <div className="soc-options">
            {it.options!.map((o) => {
              const tried = tries.includes(o);
              const cls = (answered && o.ok) ? 'right' : tried && !o.ok ? 'wrong' : '';
              return <button key={o.t} className={`soc-opt ${cls}`} disabled={answered || tried} onClick={() => pick(o)}>{o.t}</button>;
            })}
          </div>
        )}
        {it.kind === 'choice' && stage === 'try2' && last && <div className="feedback hint">💡 {last.why} <b>Try again!</b></div>}
        {it.kind === 'choice' && stage === 'right' && <div className="feedback good">✓ {tries.length === 1 ? '' : '(Second try) '}{right?.why}</div>}
        {it.kind === 'choice' && stage === 'shown' && <div className="feedback show"><b>The best answer:</b> {right?.t}<div>{right?.why}</div></div>}

        {it.kind !== 'choice' && (
          <div className="soc-write">
            {Array.from({ length: nBoxes }, (_, k) => (
              <label key={k} className="field">
                {nBoxes > 1 && <span>{it.labels?.[k] || `Idea ${k + 1}`}</span>}
                <textarea rows={nBoxes > 1 ? 2 : 3} value={typed[k]} disabled={stage === 'compare'} maxLength={400}
                  placeholder={nBoxes > 1 ? (k === 0 ? 'One way…' : 'A different way…') : 'Type your idea…'}
                  onChange={(e) => setTyped(typed.map((t, j) => (j === k ? e.target.value : t)))} />
              </label>
            ))}
            {stage === 'typing' && (
              <>
                {nBoxes > 1 && typed[0].trim() && typed[1].trim() && typed[0].trim().toLowerCase() === typed[1].trim().toLowerCase() && <p className="muted small">Try two DIFFERENT ideas!</p>}
                <button className="btn btn-primary wide" disabled={!typedOk} onClick={() => { setStage('compare'); sounds.check(); }}>Done, show me some ideas ▸</button>
              </>
            )}
            {stage === 'compare' && (
              <div className="soc-examples">
                <p><b>Here are ideas other kids had.</b> Tap any that are like yours:</p>
                {it.examples!.map((ex, k) => (
                  <button key={k} className={`soc-ex ${matched.has(k) ? 'on' : ''}`} onClick={() => { const m = new Set(matched); if (m.has(k)) m.delete(k); else m.add(k); setMatched(m); }}>
                    <span className="soc-ex-box">{matched.has(k) ? '✓' : ''}</span>{ex}
                  </button>
                ))}
                <p className="muted small">{matched.size ? 'Great thinking! 🌟' : 'Yours is different? That’s okay. There are lots of good answers!'}</p>
              </div>
            )}
          </div>
        )}

        {answered && it.tip && <div className="soc-tip">💡 <b>Strategy:</b> {it.tip}</div>}
      </div>

      {answered && <button ref={reveal} className="btn btn-primary btn-lg wide" disabled={busy} onClick={() => next()}>{i + 1 < items.length ? 'Next ▸' : busy ? 'Saving…' : 'Finish 🎉'}</button>}
    </div>
  );
}
