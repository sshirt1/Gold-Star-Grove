import { useEffect, useState } from 'react';
import * as api from '../lib/api';
import type { Kid, PracticeAttempt, PracticeMedal } from '../lib/types';
import { MEDAL_EMOJI, levelById, topicName } from '../practice/levels';
import type { QuestionLog } from '../practice/types';
import { PadView } from '../practice/ScratchPad';
import { sameValue } from '../practice/num';
import { Empty, Sheet } from './ui';
import { fmtDuration, niceDate, fmtTime } from '../lib/dates';

const HINT_LABEL = ['No hints', 'Used hint 1', 'Used step boxes', 'Shown the answer'];

/** Parent view: a kid's practice topics, quizzes, and a question-by-question review. */
export function PracticeParent({ kid, onLevel }: { kid: Kid; onLevel: () => void }) {
  const [list, setList] = useState<PracticeAttempt[] | null>(null);
  const [medals, setMedals] = useState<PracticeMedal[]>([]);
  const [open, setOpen] = useState<PracticeAttempt | null>(null);
  const level = levelById(kid.math_level);

  useEffect(() => {
    Promise.all([api.listPractice(kid.id), api.listMedals(kid.id)]).then(([p, m]) => { setList(p); setMedals(m); }).catch(() => setList([]));
  }, [kid.id]);

  return (
    <>
      <section className="card">
        <div className="row-between">
          <h2>🧮 {level ? level.name : 'Practice is off'}</h2>
          <button className="btn btn-small" onClick={onLevel}>Change level</button>
        </div>
        {!level && <p className="muted">Pick a math level in Settings so {kid.name} can start practicing.</p>}
        {level && (
          <div className="practice-topics">
            {level.topics.map((t) => {
              const mine = (list || []).filter((a) => a.topic === t.id);
              const best = mine.reduce((b, a) => Math.max(b, a.score / a.total), -1);
              return (
                <div key={t.id} className="pt-row">
                  <span>{t.emoji}</span>
                  <span className="grow"><b>{t.name}</b><span className="muted small"> · {mine.length} quiz{mine.length === 1 ? '' : 'zes'}{best >= 0 ? ` · best ${Math.round(best * 100)}%` : ''}</span></span>
                  <span>{(['bronze', 'silver', 'gold'] as const).map((m) => <span key={m} style={{ opacity: medals.some((x) => x.topic === t.id && x.medal === m) ? 1 : 0.18 }}>{MEDAL_EMOJI[m]}</span>)}</span>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="card">
        <h2>Quizzes</h2>
        {list === null && <p className="muted">Loading…</p>}
        {list && !list.length && <Empty emoji="✏️" title="No quizzes yet"><p>When {kid.name} finishes a quiz, you can review every answer here.</p></Empty>}
        {list?.map((a) => (
          <button key={a.id} className="quiz-row" onClick={() => setOpen(a)}>
            <span className={`score-pill ${a.passed ? 'pass' : ''}`}>{a.score}/{a.total}</span>
            <span className="grow">
              <b>{topicName(a.topic)}</b>{a.mode === 'challenge' && ' 🏆'}
              <span className="muted small"> · {niceDate(a.done_on)} {fmtTime(a.created_at)} · {fmtDuration(a.seconds)}</span>
            </span>
            <span className="muted">›</span>
          </button>
        ))}
      </section>

      <Sheet open={!!open} onClose={() => setOpen(null)} title={open ? `${topicName(open.topic)} · ${open.score}/${open.total}` : ''}>
        {open && <AttemptReview attempt={open} />}
      </Sheet>
    </>
  );
}

function AttemptReview({ attempt }: { attempt: PracticeAttempt }) {
  const [full, setFull] = useState<PracticeAttempt | null>(null);
  useEffect(() => { api.getPracticeAttempt(attempt.id).then(setFull).catch(() => setFull(attempt)); }, [attempt]);
  if (!full) return <p className="muted">Loading…</p>;
  const qs = ((full.details as { questions?: QuestionLog[] })?.questions) || [];
  const firstTry = qs.filter((q) => q.correct && q.hints === 0).length;
  return (
    <div className="form">
      <p className="muted small">
        {attempt.mode === 'challenge' ? '🏆 Challenge · ' : ''}{attempt.passed ? '✅ Passed' : 'Not passed yet'} · {fmtDuration(attempt.seconds)} ·
        {' '}{firstTry} right on the first try, {attempt.score - firstTry} after a hint
      </p>
      {qs.map((q, i) => (
        <div key={i} className={`review-q ${q.correct ? '' : 'miss'}`}>
          <div className="row-between">
            <b>{i + 1}. {q.expr || q.text}</b>
            <span>{q.correct ? '✅' : '🔸'}</span>
          </div>
          {q.expr && <div className="muted small">{q.text}</div>}
          <div className="tries">
            {q.tries.map((t, k) => {
              const ok = t === q.answer || sameValue(t, q.answer);
              return <span key={k} className={`try ${ok ? 'ok' : ''}`}>{t}</span>;
            })}
            {!q.tries.length && <span className="muted small">no answer</span>}
          </div>
          <div className="muted small">Answer: <b>{q.answer}</b> · {HINT_LABEL[q.hints] || ''}</div>
          {q.steps && (
            <div className="muted small">
              Steps: {q.steps.map((s, k) => <div key={k}>• {s.label} → {s.got.join(', ') || '—'} {s.got.some((g) => g === s.answer || sameValue(g, s.answer)) ? '✓' : `(it’s ${s.answer})`}</div>)}
            </div>
          )}
          {q.pad && <PadView pad={q.pad} width={280} />}
        </div>
      ))}
    </div>
  );
}
