import { useEffect, useMemo, useRef, useState } from 'react';
import { useKid } from './KidContext';
import * as api from '../../lib/api';
import type { PracticeResult } from '../../lib/types';
import {
  DIFFS, HE_CATEGORIES, choiceLabel, hePass, describe, makeHebrewQuiz, poolFor, wordKey,
  type Difficulty, type HeCategory, type HeQuestion, type HeWord,
} from '../../practice/hebrew';
import { DAILY_CAP, MEDAL_EMOJI, earnNeeded, subjectToday } from '../../practice/levels';
import type { QuestionLog } from '../../practice/types';
import { speakHe, stopSpeaking, useHebrewVoice, useRecordings } from '../../practice/speak';
import { ProgressBar, useAction, useToast } from '../../components/ui';
import { PreviewTools, starsNote } from './PreviewTools';
import { bigCelebration, praise, sounds } from '../../lib/fx';
import { todayStr } from '../../lib/dates';
import { toTop, useFocusMode } from '../../lib/focus';

type View = { type: 'home' } | { type: 'learn'; cat: HeCategory; d: Difficulty } | { type: 'quiz'; cat: HeCategory; d: Difficulty; n: number };

// ---------------------------------------------------------------------
// Pictures and words
// ---------------------------------------------------------------------
export function HePic({ w, cat, size = 72, caption }: { w: HeWord; cat: HeCategory; size?: number; caption?: boolean }) {
  let body: React.ReactNode;
  if (cat.kind === 'colors') body = <span className="he-swatch" style={{ width: size * 0.9, height: size * 0.9, background: w.color }} />;
  else if (cat.kind === 'numbers') {
    body = (
      <span className="he-num" style={{ fontSize: size * 0.6 }}>
        {w.num}
        {w.num! > 0 && w.num! <= 12 && <span className="he-dots" style={{ fontSize: Math.max(8, size * 0.13) }}>{'●'.repeat(w.num!)}</span>}
      </span>
    );
  } else if (cat.kind === 'letters') body = <span className="he he-letter" style={{ fontSize: size * 0.85 }}>{w.pic}</span>;
  else body = <span className="he-emoji" style={{ fontSize: size * 0.75 }}>{w.pic}</span>;
  return (
    <span className="he-pic">
      {body}
      {(caption ?? cat.caption) && <span className="he-caption">{w.en}</span>}
    </span>
  );
}

function HeWordText({ w, tr, big }: { w: HeWord; tr: boolean; big?: boolean }) {
  return (
    <span className={`he-word ${big ? 'big' : ''}`}>
      <span className="he" dir="rtl" lang="he">{w.he}</span>
      {tr && <span className="he-tr">{w.tr}</span>}
    </span>
  );
}

// ---------------------------------------------------------------------
// Home
// ---------------------------------------------------------------------
export function Hebrew({ seg }: { seg: React.ReactNode }) {
  const { kid, practice, medals, learned, ledger } = useKid();
  const [view, setView] = useState<View>({ type: 'home' });
  const voice = useHebrewVoice();
  const rec = useRecordings();
  const tr = kid.hebrew_translit !== false;
  useEffect(() => { window.scrollTo({ top: 0 }); stopSpeaking(); }, [view]);

  if (view.type === 'learn') return <LearnView cat={view.cat} d={view.d} tr={tr} urls={rec.urls} onBack={() => setView({ type: 'home' })} onQuiz={(d) => setView({ type: 'quiz', cat: view.cat, d, n: 0 })} />;
  if (view.type === 'quiz') return <QuizView key={`${view.cat.id}-${view.d}-${view.n}`} cat={view.cat} d={view.d} tr={tr} urls={rec.urls} onBack={() => setView({ type: 'home' })} onAgain={() => setView({ ...view, n: view.n + 1 })} onLearn={() => setView({ type: 'learn', cat: view.cat, d: view.d })} />;

  const today = todayStr();
  const earnedIds = new Set(ledger.filter((l) => l.practice_id && l.amount > 0).map((l) => l.practice_id));
  const noVoice = voice === false && Object.keys(rec.urls).length === 0;
  const earnIds = new Set(ledger.filter((l) => l.practice_id && l.kind === 'earn').map((l) => l.practice_id));
  const subj = subjectToday(practice.filter((a) => a.level === 'he' && a.done_on === today && earnIds.has(a.id)).length);

  return (
    <div className="screen">
      {seg}
      <div className="hero card practice-hero he-hero">
        <div className="hero-text">
          <p className="muted">🇮🇱 Hebrew · <span className="he" dir="rtl">עִבְרִית</span></p>
          <h1>Learn Hebrew</h1>
          <p className="muted small">👂 Hear the words first, then try a quiz. Pass a level to win its medal!</p>
        </div>
        <div className="medal-total">
          {(['gold', 'silver', 'bronze'] as const).map((m) => <span key={m}>{MEDAL_EMOJI[m]} {medals.filter((x) => x.medal === m && x.topic.startsWith('he-')).length}</span>)}
        </div>
      </div>
      <p className={`subject-today ${subj.rate === 0 ? 'done' : ''}`}>{subj.text}</p>
      {noVoice && (
        <div className="card notice-card">
          🔇 This device doesn’t have a Hebrew voice, so words can’t be read aloud here. A grown-up can record the words in Parent mode → Account → 🎙️ Hebrew voices, or try a phone or tablet.
        </div>
      )}

      {HE_CATEGORIES.map((c) => {
        const has = (m: string) => medals.some((x) => x.topic === c.id && x.medal === m);
        const mine = practice.filter((a) => a.topic === c.id);
        const left = Math.max(0, DAILY_CAP - mine.filter((a) => a.done_on === today && earnedIds.has(a.id)).length);
        const next = DIFFS.find((d) => !has(d.medal))?.id || 'hard';
        return (
          <div key={c.id} className="card topic-card">
            <div className="topic-head">
              <span className="topic-emoji">{c.kind === 'letters' ? <span className="he">{c.emoji}</span> : c.emoji}</span>
              <div className="grow">
                <div className="topic-name">{c.name}</div>
                <div className="muted small"><span className="he" dir="rtl">{c.he}</span> · {c.words.length} words</div>
              </div>
              <div className="topic-medals">
                {DIFFS.map((d) => <span key={d.id} className={has(d.medal) ? '' : 'dim'} title={`Pass ${d.name}`}>{MEDAL_EMOJI[d.medal]}</span>)}
              </div>
            </div>
            <div className="topic-actions">
              <button className="btn btn-small" onClick={() => setView({ type: 'learn', cat: c, d: next })}>👂 Hear &amp; learn</button>
            </div>
            <div className="he-levels">
              {DIFFS.map((d) => (
                <button key={d.id} className={`he-level ${has(d.medal) ? 'won' : ''} ${d.id === next ? 'next' : ''}`} onClick={() => setView({ type: 'quiz', cat: c, d: d.id, n: 0 })}>
                  <b>{d.name}</b>
                  <small>{has(d.medal) ? `${MEDAL_EMOJI[d.medal]} won` : `${MEDAL_EMOJI[d.medal]} +${d.stars}`}</small>
                </button>
              ))}
            </div>
            <div className="muted small">
              {learned.some((l) => l.topic === c.id) ? '' : '👂 Hear & learn first for +2 ★ · '}
              {left > 0 ? `⭐ ${left} star quiz${left === 1 ? '' : 'zes'} left today` : '⭐ Star limit reached today (medals still count!)'}
            </div>
          </div>
        );
      })}
      <p className="muted small center">🥉 Pass Easy (+10) · 🥈 Pass Medium (+15) · 🥇 Pass Hard (+25) · then +10 for each pass. Easy quizzes have 10 different words, Medium and Hard up to 15. Get 80% right to pass.</p>
    </div>
  );
}

// ---------------------------------------------------------------------
// Hear & Learn: flashcards that say each word
// ---------------------------------------------------------------------
function LevelSeg({ d, onChange }: { d: Difficulty; onChange: (d: Difficulty) => void }) {
  return (
    <div className="seg">
      {DIFFS.map((x) => <button key={x.id} className={d === x.id ? 'on' : ''} onClick={() => onChange(x.id)}>{x.name}</button>)}
    </div>
  );
}

function LearnView({ cat, d: d0, tr, urls, onBack, onQuiz }: {
  cat: HeCategory; d: Difficulty; tr: boolean; urls: Record<string, string>; onBack: () => void; onQuiz: (d: Difficulty) => void;
}) {
  useFocusMode();
  const { kid, learned, reload } = useKid();
  const toast = useToast();
  const [d, setD] = useState<Difficulty>(d0);
  const words = useMemo(() => poolFor(cat, d), [cat, d]);
  const [i, setI] = useState(0);
  const [seen, setSeen] = useState<Set<string>>(new Set());
  const [rewarded, setRewarded] = useState(false);
  const w = words[Math.min(i, words.length - 1)];
  const all = words.every((x) => seen.has(x.id));
  const already = learned.some((l) => l.topic === cat.id && l.difficulty === d);
  const play = (x: HeWord) => speakHe(x.he, urls[wordKey(cat, x)]);

  useEffect(() => { setI(0); setSeen(new Set()); setRewarded(false); }, [d]);
  useEffect(() => {
    if (!w) return;
    setSeen((s) => new Set(s).add(w.id));
    const t = setTimeout(() => play(w), 200);
    return () => clearTimeout(t);
  }, [w?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!all || rewarded) return;
    setRewarded(true);
    api.finishLearn(kid.id, cat.id, d, cat.name).then((n) => {
      if (n > 0) { sounds.coin(); toast(`+${n} ★ for hearing all the words! (waiting for a grown-up)`); reload(['ledger', 'practice']); }
    }).catch(() => { /* offline: fine */ });
  }, [all]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="screen">
      <div className="row-between">
        <button className="btn btn-ghost btn-small" onClick={onBack}>← Hebrew</button>
        <span className="muted small">{cat.name} · {seen.size}/{words.length} heard</span>
      </div>
      <LevelSeg d={d} onChange={setD} />
      <div className="card he-flash" onClick={() => play(w)}>
        <HePic w={w} cat={cat} size={150} caption={false} />
        <HeWordText w={w} tr={tr} big />
        <div className="he-en">{w.en}</div>
        <button className="btn he-listen" onClick={(e) => { e.stopPropagation(); play(w); }}>🔊 Hear it again</button>
      </div>
      <div className="form-actions center">
        <button className="btn btn-lg" disabled={i === 0} onClick={() => setI(i - 1)}>◀</button>
        <div className="he-dots-row">{words.map((x, k) => <span key={x.id} className={`${k === i ? 'on' : ''} ${seen.has(x.id) ? 'seen' : ''}`} onClick={() => setI(k)} />)}</div>
        <button className="btn btn-lg btn-primary" disabled={i >= words.length - 1} onClick={() => setI(i + 1)}>▶</button>
      </div>
      {all && (
        <div className="card center">
          <p><b>🎉 You heard all {words.length} words!</b>{!already && ' +2 ★'}</p>
          <button className="btn btn-done btn-lg wide" onClick={() => onQuiz(d)}>Start the {DIFFS.find((x) => x.id === d)!.name} quiz ✏️</button>
        </div>
      )}
      <div className="card he-grid-card">
        <h3>All the words</h3>
        <div className="he-grid">
          {words.map((x, k) => (
            <button key={x.id} className={`he-grid-item ${k === i ? 'on' : ''}`} onClick={() => setI(k)}>
              <HePic w={x} cat={cat} size={40} caption={false} />
              <span className="he" dir="rtl">{x.he}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------
// Quiz: 15 questions
// ---------------------------------------------------------------------
function QuizView({ cat, d, tr, urls, onBack, onAgain, onLearn }: {
  cat: HeCategory; d: Difficulty; tr: boolean; urls: Record<string, string>; onBack: () => void; onAgain: () => void; onLearn: () => void;
}) {
  useFocusMode();
  const { kid, reload, preview } = useKid();
  const [qs] = useState<HeQuestion[]>(() => makeHebrewQuiz(cat, d));
  const [i, setI] = useState(0);
  const [wrong, setWrong] = useState<number[]>([]);
  const [stage, setStage] = useState<'ask' | 'right' | 'shown'>('ask');
  const [logs, setLogs] = useState<QuestionLog[]>([]);
  const [result, setResult] = useState<PracticeResult | null>(null);
  const [score, setScore] = useState(0);
  const started = useRef(Date.now());
  const advance = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { run, busy } = useAction();
  const q = qs[i];
  const level = DIFFS.find((x) => x.id === d)!;
  const say = (w: HeWord, c = cat) => speakHe(w.he, urls[wordKey(c, w)]);
  const right = q?.choices[q.answer];

  // Say the word for "hear" questions as each question appears
  useEffect(() => {
    if (!q) return;
    if (q.kind === 'hear-pic' || q.kind === 'hear-word') { const t = setTimeout(() => say(q.target), 300); return () => clearTimeout(t); }
  }, [i]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { if (advance.current) clearTimeout(advance.current); stopSpeaking(); }, []);

  const next = (log: QuestionLog) => {
    const all = [...logs, log];
    setLogs(all);
    if (i + 1 < qs.length) { toTop(); setI(i + 1); setWrong([]); setStage('ask'); return; }
    const s = all.filter((l) => l.correct).length;
    setScore(s);
    run(async () => {
      const r = await api.finishLang(kid.id, {
        lang: 'he', topic: cat.id, topicName: `Hebrew ${cat.name}`, difficulty: d, score: s, total: all.length,
        seconds: (Date.now() - started.current) / 1000, details: { v: 1, kind: 'hebrew', questions: all },
      });
      setResult(r);
      if (r.passed) { bigCelebration(); sounds.fanfare(); } else sounds.chime();
      await reload(['practice', 'ledger']);
    });
  };
  const logFor = (picks: number[], correct: boolean, hints: number): QuestionLog => ({
    text: describe(q), answer: choiceLabel(right!), tries: picks.map((k) => choiceLabel(q.choices[k])), hints, correct,
  });

  const choose = (k: number) => {
    if (stage !== 'ask' || wrong.includes(k)) return;
    if (k === q.answer) {
      setStage('right'); sounds.check();
      say(right!.w, right!.cat);
      const log = logFor([...wrong, k], wrong.length === 0, wrong.length ? 1 : 0);
      advance.current = setTimeout(() => next(log), wrong.length ? 1700 : 1300);
      return;
    }
    sounds.oops();
    const nw = [...wrong, k];
    setWrong(nw);
    if (nw.length >= 2 || nw.length >= q.choices.length - 1) {
      setStage('shown');
      setTimeout(() => say(right!.w, right!.cat), 400);
    } else if (q.kind === 'hear-pic' || q.kind === 'hear-word') {
      setTimeout(() => say(q.target), 450);
    }
  };

  if (result) {
    const medal = result.awards.find((a) => a.medal);
    const stars = result.awards.reduce((n, a) => n + a.amount, 0);
    return (
      <div className="screen">
        <div className="card center quiz-done">
          <div className="medal-big">{medal ? MEDAL_EMOJI[medal.medal!] : result.passed ? '🌟' : '💪'}</div>
          <h1>{result.passed ? praise() : 'Good practice!'}</h1>
          {result.passed && <div className="he he-cheer" dir="rtl" lang="he">כׇּל הַכָּבוֹד!</div>}
          <p className="score-big">{score} / {logs.length}</p>
          <ProgressBar value={score / logs.length} color={result.passed ? '#24a148' : 'var(--gold)'} />
          {!result.passed && <p className="muted">Get {hePass(logs.length)} right to pass. Hear the words again, then have another go!</p>}
          {score < earnNeeded(logs.length) && <p className="muted small">Stars start at {earnNeeded(logs.length)} right answers.</p>}
          {result.awards.length > 0 && (
            <div className="awards">
              {result.awards.map((a, k) => <div key={k} className="award-row"><span>{a.medal ? MEDAL_EMOJI[a.medal] : '⭐'} {a.reason}</span><b>+{a.amount} ★</b></div>)}
              <p className="muted small">{starsNote(preview, stars)}</p>
            </div>
          )}
          {!result.awards.length && (result.capped || result.subject_done) && (result.subject_done
            ? <p className="muted small">You’ve used up today’s Hebrew quiz stars, so this one is just for practice. Stars come back tomorrow! 🌙</p>
            : <p className="muted small">You did {DAILY_CAP} star quizzes on {cat.name} today, so this one is just for practice. Try another category, or come back tomorrow!</p>)}
          <div className="form-actions center wrap">
            <button className="btn" onClick={onBack}>← Hebrew</button>
            <button className="btn" onClick={onLearn}>👂 Hear words</button>
            <button className="btn btn-primary" onClick={onAgain}>Try again 🔁</button>
          </div>
        </div>
        <div className="card">
          <h3>Your answers</h3>
          {logs.map((l, k) => (
            <div key={k} className={`review-row ${l.correct ? 'ok' : 'miss'}`}>
              <span>{l.correct ? '✅' : '🔸'}</span>
              <span className="grow">{qs[k].target.pic} <span className="he" dir="rtl">{qs[k].target.he}</span> <span className="muted small">{qs[k].target.en}</span></span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (!q) return null;

  const picChoices = q.kind === 'hear-pic' || q.kind === 'read-pic' || q.kind === 'letter-start';
  const prompt = {
    'hear-pic': 'Listen. Tap the picture!',
    'pic-word': 'Which word is this?',
    'hear-word': 'Listen. Tap the word!',
    'read-pic': 'Read the word. Tap its picture!',
    'letter-start': 'Which one starts with this letter?',
  }[q.kind];

  return (
    <div className="screen quiz he-quiz">
      <div className="quiz-top">
        <button className="btn btn-ghost btn-small" onClick={() => (logs.length === 0 && stage === 'ask') || confirm('Stop this quiz? Your answers won’t be saved.') ? onBack() : null}>✕</button>
        <div className="grow"><ProgressBar value={(i + (stage === 'ask' ? 0 : 1)) / qs.length} /></div>
        <span className="muted small">{i + 1}/{qs.length} · {level.name}</span>
      </div>
      <PreviewTools key={i} answer={choiceLabel(right!)} done={stage === 'right' || busy}
        onSkip={() => { if (advance.current) clearTimeout(advance.current); next(logFor(wrong, false, 2)); }} />
      <div className="card quiz-card">
        <div className="problem-text">{prompt}</div>
        <div className="he-prompt">
          {(q.kind === 'hear-pic' || q.kind === 'hear-word') && (
            <button className="he-big-speaker" onClick={() => say(q.target)} aria-label="Hear it">🔊</button>
          )}
          {q.kind === 'pic-word' && <HePic w={q.target} cat={cat} size={130} />}
          {q.kind === 'read-pic' && <HeWordText w={q.target} tr={false} big />}
          {q.kind === 'letter-start' && <span className="he he-letter big">{q.target.pic}</span>}
        </div>

        <div className={`he-choices ${picChoices ? 'pics' : 'words'} n${q.choices.length}`}>
          {q.choices.map((c, k) => {
            const isRight = stage !== 'ask' && k === q.answer;
            const isWrong = wrong.includes(k);
            return (
              <div key={k} className={`he-choice ${isRight ? 'right' : ''} ${isWrong ? 'wrong' : ''}`} role="button" tabIndex={0}
                onClick={() => choose(k)} onKeyDown={(e) => e.key === 'Enter' && choose(k)}>
                {picChoices ? <HePic w={c.w} cat={c.cat} size={74} caption={c.cat.caption && q.kind !== 'letter-start'} /> : <HeWordText w={c.w} tr={tr && q.showTr} />}
                {!picChoices && q.hearChoices && (
                  <button className="he-mini-speaker" onClick={(e) => { e.stopPropagation(); say(c.w, c.cat); }} aria-label="Hear this word">🔊</button>
                )}
                {stage !== 'ask' && (isRight || isWrong) && picChoices && q.kind !== 'hear-pic' && <span className="he-reveal he" dir="rtl">{c.w.he}</span>}
              </div>
            );
          })}
        </div>

        {stage === 'ask' && wrong.length === 1 && <div className="feedback hint"><b>Try again!</b> {q.kind.startsWith('hear') ? 'Listen one more time 👂' : 'You can do it!'}</div>}
        {stage === 'right' && <div className="feedback good"><span>✓ {wrong.length ? 'You got it!' : praise()} <bdi className="he">{right!.w.he}</bdi> = {right!.w.en}</span></div>}
        {stage === 'shown' && (
          <div className="feedback show">
            <div>This one is <bdi><b className="he">{right!.w.he}</b></bdi> {tr && <span className="he-tr">({right!.w.tr})</span>} = <b>{right!.w.en}</b> {right!.w.pic.length <= 3 && cat.kind !== 'letters' ? right!.w.pic : ''}</div>
            <button className="btn btn-small" onClick={() => say(right!.w, right!.cat)}>🔊 Hear it</button>
          </div>
        )}
      </div>
      {stage === 'shown' && (
        <button className="btn btn-primary btn-lg wide" disabled={busy} onClick={() => next(logFor(wrong, false, 3))}>{i + 1 < qs.length ? 'Next ▸' : 'Finish 🎉'}</button>
      )}
    </div>
  );
}
