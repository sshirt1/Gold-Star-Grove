import { useEffect, useMemo, useRef, useState } from 'react';
import { useKid } from './KidContext';
import * as api from '../../lib/api';
import type { PracticeResult } from '../../lib/types';
import { KW_LISTS, KW_PERFECT_STARS, kwTopic, makeKeywordQuiz, type KwList, type KwQuestion, type KwWord } from '../../practice/keywords';
import type { QuestionLog } from '../../practice/types';
import { speakHe, stopSpeaking } from '../../practice/speak';
import { Empty, ProgressBar, useAction } from '../../components/ui';
import { PreviewTools, starsNote } from './PreviewTools';
import { bigCelebration, praise, sounds } from '../../lib/fx';
import { toTop, useFocusMode } from '../../lib/focus';
import { todayStr } from '../../lib/dates';

type View = { type: 'home' } | { type: 'study'; list: KwList } | { type: 'quiz'; list: KwList; n: number };

const He = ({ w, big }: { w: KwWord; big?: boolean }) => (
  <span className={`he-word ${big ? 'big' : ''}`}><span className="he" dir="rtl" lang="he">{w.he}</span></span>
);
/** "25 words", or "11 prefixes · 14 suffixes". */
const countText = (l: KwList) => {
  const n = (p: KwWord['part']) => l.words.filter((w) => w.part === p).length;
  return [[n(undefined), 'words'], [n('prefix'), 'prefixes'], [n('suffix'), 'suffixes']].filter(([k]) => k).map(([k, t]) => `${k} ${t}`).join(' · ');
};
const label = (q: KwQuestion, w: KwWord) => (q.dir === 'he-en' ? w.en : w.he);

// ---------------------------------------------------------------------
// Home: one card per word list
// ---------------------------------------------------------------------
export function Keywords({ seg }: { seg: React.ReactNode }) {
  const { practice, ledger } = useKid();
  const [view, setView] = useState<View>({ type: 'home' });
  useEffect(() => { window.scrollTo({ top: 0 }); stopSpeaking(); }, [view]);

  if (view.type === 'study') return <StudyView list={view.list} onBack={() => setView({ type: 'home' })} onQuiz={() => setView({ type: 'quiz', list: view.list, n: 0 })} />;
  if (view.type === 'quiz') return <QuizView key={`${view.list.id}-${view.n}`} list={view.list} onBack={() => setView({ type: 'home' })} onAgain={() => setView({ ...view, n: view.n + 1 })} onStudy={() => setView({ type: 'study', list: view.list })} />;

  const today = todayStr();
  const earnIds = new Set(ledger.filter((l) => l.practice_id && l.kind === 'earn' && l.status !== 'rejected').map((l) => l.practice_id));
  const earnedToday = practice.some((a) => a.level === 'kw' && a.done_on === today && earnIds.has(a.id));

  return (
    <div className="screen">
      {seg}
      <div className="hero card practice-hero">
        <div className="hero-text">
          <p className="muted">🔑 Keywords · <span className="he" dir="rtl">מִלִּים</span></p>
          <h1>Keywords</h1>
          <p className="muted small">Study the words, then take the quiz. Get every word right for +{KW_PERFECT_STARS} ★ (once a day). Play as many times as you like!</p>
        </div>
      </div>
      {KW_LISTS.length > 0 && <p className={`subject-today ${earnedToday ? 'done' : ''}`}>{earnedToday
        ? `🌙 You earned today’s ${KW_PERFECT_STARS} ★! Keep practicing — more stars tomorrow.`
        : `⭐ Get every word right today for +${KW_PERFECT_STARS} ★`}</p>}

      {!KW_LISTS.length && (
        <Empty emoji="🔑" title="No word lists yet">
          <p>Your grown-up is adding your keyword lists. Check back soon!</p>
        </Empty>
      )}

      {KW_LISTS.map((l) => {
        const mine = practice.filter((a) => a.topic === kwTopic(l));
        const best = mine.reduce((b, a) => Math.max(b, a.score), -1);
        const perfect = mine.filter((a) => a.passed).length;
        return (
          <div key={l.id} className="card topic-card">
            <div className="topic-head">
              <span className="topic-emoji">{l.emoji}</span>
              <div className="grow">
                <div className="topic-name">{l.name}</div>
                <div className="muted small">{countText(l)}</div>
              </div>
              {perfect > 0 && <div className="topic-medals" title="Perfect quizzes">⭐ ×{perfect}</div>}
            </div>
            <div className="topic-meta muted small">
              {best >= 0 ? <>Best: <b>{best}/{l.words.length}</b>{perfect ? ' · 💯 perfect!' : ''}</> : 'Not tried yet'}
            </div>
            <div className="topic-actions">
              <button className="btn btn-small" onClick={() => setView({ type: 'study', list: l })}>📖 Study</button>
              <button className="btn btn-small btn-primary" onClick={() => setView({ type: 'quiz', list: l, n: 0 })}>✏️ Quiz</button>
            </div>
          </div>
        );
      })}
      {KW_LISTS.length > 0 && <p className="muted small center">💯 All right on the first try = +{KW_PERFECT_STARS} ★, once a day (a grown-up approves them).</p>}
    </div>
  );
}

// ---------------------------------------------------------------------
// Study: flashcards (Hebrew, tap to see the English)
// ---------------------------------------------------------------------
function StudyView({ list, onBack, onQuiz }: { list: KwList; onBack: () => void; onQuiz: () => void }) {
  useFocusMode();
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  const w = list.words[i];
  const go = (k: number) => { setI(k); setFlip(false); };

  return (
    <div className="screen">
      <div className="row-between">
        <button className="btn btn-ghost btn-small" onClick={onBack}>← Keywords</button>
        <span className="muted small">{list.name} · {i + 1}/{list.words.length}</span>
      </div>
      <div className="card he-flash" onClick={() => setFlip(!flip)}>
        {w.part && <span className="muted small">{w.part}</span>}
        <He w={w} big />
        <div className="he-en">{flip ? w.en : <span className="muted">Tap to see what it means</span>}</div>
        <button className="btn he-listen" onClick={(e) => { e.stopPropagation(); speakHe(w.say || w.he); }}>🔊 Hear it</button>
      </div>
      <div className="form-actions center">
        <button className="btn btn-lg" disabled={i === 0} onClick={() => go(i - 1)}>◀</button>
        <div className="he-dots-row">{list.words.map((_, k) => <span key={k} className={k === i ? 'on' : ''} onClick={() => go(k)} />)}</div>
        <button className="btn btn-lg btn-primary" disabled={i >= list.words.length - 1} onClick={() => go(i + 1)}>▶</button>
      </div>
      <button className="btn btn-done btn-lg wide" onClick={onQuiz}>I'm ready — start the quiz ✏️</button>
      <div className="card he-grid-card">
        <h3>All the words</h3>
        {list.words.map((x, k) => (
          <div key={k} className="review-row">
            <span className="grow"><span className="he" dir="rtl" lang="he" style={{ fontSize: 20, fontWeight: 700 }}>{x.he}</span></span>
            <span>{x.en}{x.part && <span className="muted small"> · {x.part}</span>}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------
// Quiz: every word once, multiple choice
// ---------------------------------------------------------------------
function QuizView({ list, onBack, onAgain, onStudy }: { list: KwList; onBack: () => void; onAgain: () => void; onStudy: () => void }) {
  useFocusMode();
  const { kid, reload, preview } = useKid();
  const qs = useMemo<KwQuestion[]>(() => makeKeywordQuiz(list), [list]);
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
  useEffect(() => () => { if (advance.current) clearTimeout(advance.current); stopSpeaking(); }, []);

  const next = (log: QuestionLog) => {
    const all = [...logs, log];
    setLogs(all);
    if (i + 1 < qs.length) { toTop(); setI(i + 1); setWrong([]); setStage('ask'); return; }
    const s = all.filter((l) => l.correct).length;
    setScore(s);
    run(async () => {
      const r = await api.finishKeywords(kid.id, {
        topic: kwTopic(list), topicName: list.name, score: s, total: all.length,
        seconds: (Date.now() - started.current) / 1000, details: { v: 1, kind: 'keywords', questions: all },
      });
      setResult(r);
      if (r.passed) { bigCelebration(); sounds.fanfare(); } else sounds.chime();
      await reload(['practice', 'ledger']);
    });
  };
  const kind = q?.target.part ? ` (${q.target.part})` : '';
  const logFor = (picks: number[], correct: boolean, hints: number): QuestionLog => ({
    text: q.dir === 'he-en' ? `${q.target.he} = ?${kind}` : `${q.target.en} = ?${kind}`,
    answer: label(q, q.target), tries: picks.map((k) => label(q, q.choices[k])), hints, correct,
  });

  const choose = (k: number) => {
    if (stage !== 'ask' || wrong.includes(k)) return;
    if (k === q.answer) {
      setStage('right'); sounds.check();
      const log = logFor([...wrong, k], wrong.length === 0, wrong.length ? 1 : 0);
      advance.current = setTimeout(() => next(log), wrong.length ? 1600 : 1100);
      return;
    }
    sounds.oops();
    const nw = [...wrong, k];
    setWrong(nw);
    if (nw.length >= 2 || nw.length >= q.choices.length - 1) setStage('shown');
  };

  if (result) {
    const stars = result.awards.reduce((n, a) => n + a.amount, 0);
    const misses = logs.map((l, k) => ({ l, w: qs[k].target })).filter((x) => !x.l.correct);
    return (
      <div className="screen">
        <div className="card center quiz-done">
          <div className="medal-big">{result.passed ? '💯' : '💪'}</div>
          <h1>{result.passed ? praise() : 'Good practice!'}</h1>
          {result.passed && <div className="he he-cheer" dir="rtl" lang="he">כׇּל הַכָּבוֹד!</div>}
          <p className="score-big">{score} / {logs.length}</p>
          <ProgressBar value={score / logs.length} color={result.passed ? '#24a148' : 'var(--gold)'} />
          {!result.passed && <p className="muted">Get every word right on the first try for +{KW_PERFECT_STARS} ★. Study the tricky ones, then try again!</p>}
          {result.capped && <p className="muted small">You already earned today’s Keywords stars, so this one is just for practice. Great job! More stars tomorrow 🌙</p>}
          {result.awards.length > 0 && (
            <div className="awards">
              {result.awards.map((a, k) => <div key={k} className="award-row"><span>⭐ {a.reason}</span><b>+{a.amount} ★</b></div>)}
              <p className="muted small">{starsNote(preview, stars)}</p>
            </div>
          )}
          <div className="form-actions center wrap">
            <button className="btn" onClick={onBack}>← Keywords</button>
            <button className="btn" onClick={onStudy}>📖 Study</button>
            <button className="btn btn-primary" onClick={onAgain}>Play again 🔁</button>
          </div>
        </div>
        {misses.length > 0 && (
          <div className="card">
            <h3>Words to practice</h3>
            {misses.map(({ w }, k) => (
              <div key={k} className="review-row miss">
                <span>🔸</span>
                <span className="grow"><span className="he" dir="rtl" lang="he" style={{ fontSize: 20, fontWeight: 700 }}>{w.he}</span></span>
                <span>{w.en}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }
  if (!q) return null;
  const right = q.choices[q.answer];

  return (
    <div className="screen quiz he-quiz">
      <div className="quiz-top">
        <button className="btn btn-ghost btn-small" onClick={() => (logs.length === 0 && stage === 'ask') || confirm('Stop this quiz? Your answers won’t be saved.') ? onBack() : null}>✕</button>
        <div className="grow"><ProgressBar value={(i + (stage === 'ask' ? 0 : 1)) / qs.length} /></div>
        <span className="muted small">{i + 1}/{qs.length}</span>
      </div>
      <PreviewTools key={i} answer={label(q, right)} done={stage === 'right' || busy}
        onSkip={() => { if (advance.current) clearTimeout(advance.current); next(logFor(wrong, false, 2)); }} />
      <div className="card quiz-card">
        <div className="problem-text">{q.dir === 'he-en' ? `What does this ${q.target.part || 'word'} mean?` : `Which Hebrew ${q.target.part || 'word'} means…`}</div>
        <div className="he-prompt">
          {q.dir === 'he-en' ? <He w={q.target} big /> : <span className="kw-en-big">{q.target.en}</span>}
        </div>
        <div className="he-choices words">
          {q.choices.map((c, k) => {
            const isRight = stage !== 'ask' && k === q.answer;
            const isWrong = wrong.includes(k);
            return (
              <div key={k} className={`he-choice ${isRight ? 'right' : ''} ${isWrong ? 'wrong' : ''}`} role="button" tabIndex={0}
                onClick={() => choose(k)} onKeyDown={(e) => e.key === 'Enter' && choose(k)}>
                {q.dir === 'he-en' ? <span className="kw-en">{c.en}</span> : <He w={c} />}
              </div>
            );
          })}
        </div>
        {stage === 'ask' && wrong.length === 1 && <div className="feedback hint"><b>Try again!</b> You can do it!</div>}
        {stage === 'right' && <div className="feedback good"><span>✓ {wrong.length ? 'You got it!' : praise()} <bdi className="he">{q.target.he}</bdi> = {q.target.en}</span></div>}
        {stage === 'shown' && <div className="feedback show"><div><bdi><b className="he">{q.target.he}</b></bdi> = <b>{q.target.en}</b></div></div>}
      </div>
      {stage === 'shown' && (
        <button className="btn btn-primary btn-lg wide" disabled={busy} onClick={() => next(logFor(wrong, false, 3))}>{i + 1 < qs.length ? 'Next ▸' : 'Finish 🎉'}</button>
      )}
    </div>
  );
}
