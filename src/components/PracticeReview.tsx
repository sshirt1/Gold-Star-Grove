import { useEffect, useState } from 'react';
import * as api from '../lib/api';
import type { Kid, PracticeAttempt, PracticeMedal } from '../lib/types';
import { MEDAL_EMOJI, levelById, topicName } from '../practice/levels';
import type { QuestionLog } from '../practice/types';
import { PadView } from '../practice/ScratchPad';
import { sameValue } from '../practice/num';
import { Empty, Sheet } from './ui';
import { DIFFS, HE_CATEGORIES } from '../practice/hebrew';
import { SOC_LEVELS, SOC_UNITS } from '../social/units';
import type { SocLog } from '../screens/kid/Social';
import { ArtGrid } from '../screens/kid/Draw';
import { DrawingDetail } from './DrawingThumb';
import { ART_LESSONS } from '../art/lessons';
import { KW_LISTS, kwTopic } from '../practice/keywords';
import { fmtDuration, niceDate, fmtTime } from '../lib/dates';

const HINT_LABEL = ['No hints', 'Used hint 1', 'Used step boxes', 'Shown the answer'];

/** Parent view: a kid's practice topics, quizzes, and a question-by-question review. */
export function PracticeParent({ kid, onLevel }: { kid: Kid; onLevel: () => void }) {
  const [list, setList] = useState<PracticeAttempt[] | null>(null);
  const [medals, setMedals] = useState<PracticeMedal[]>([]);
  const [open, setOpen] = useState<PracticeAttempt | null>(null);
  const [drawings, setDrawings] = useState<PracticeAttempt[]>([]);
  const level = levelById(kid.math_level);

  useEffect(() => {
    Promise.all([api.listPractice(kid.id), api.listMedals(kid.id)]).then(([p, m]) => { setList(p); setMedals(m); }).catch(() => setList([]));
    if (kid.drawing) api.listDrawings(kid.id, 40).then(setDrawings).catch(() => {});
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

      {kid.hebrew && (
        <section className="card">
          <h2>🇮🇱 Hebrew</h2>
          <div className="practice-topics">
            {HE_CATEGORIES.map((c) => {
              const mine = (list || []).filter((a) => a.topic === c.id);
              return (
                <div key={c.id} className="pt-row">
                  <span className={c.kind === 'letters' ? 'he' : ''}>{c.emoji}</span>
                  <span className="grow"><b>{c.name}</b><span className="muted small"> · {mine.length} quiz{mine.length === 1 ? '' : 'zes'}</span></span>
                  <span>{DIFFS.map((d) => <span key={d.id} title={d.name} style={{ opacity: medals.some((x) => x.topic === c.id && x.medal === d.medal) ? 1 : 0.18 }}>{MEDAL_EMOJI[d.medal]}</span>)}</span>
                </div>
              );
            })}
          </div>
          <p className="muted small">🥉 passed Easy · 🥈 passed Medium · 🥇 passed Hard</p>
        </section>
      )}

      {kid.keywords && (
        <section className="card">
          <h2>🔑 Keywords</h2>
          {!KW_LISTS.length && <p className="muted small">No word lists added yet.</p>}
          <div className="practice-topics">
            {KW_LISTS.map((l) => {
              const mine = (list || []).filter((a) => a.topic === kwTopic(l));
              const best = mine.reduce((b, a) => Math.max(b, a.score), -1);
              const perfect = mine.filter((a) => a.passed).length;
              return (
                <div key={l.id} className="pt-row">
                  <span>{l.emoji}</span>
                  <span className="grow"><b>{l.name}</b><span className="muted small"> · {l.words.length} words · {mine.length} quiz{mine.length === 1 ? '' : 'zes'}{best >= 0 ? ` · best ${best}/${l.words.length}` : ''}</span></span>
                  {perfect > 0 && <span>💯 ×{perfect}</span>}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {kid.social && (
        <section className="card">
          <h2>🤝 Social skills</h2>
          <div className="practice-topics">
            {SOC_UNITS.map((u) => {
              const mine = (list || []).filter((a) => a.topic === u.id);
              return (
                <div key={u.id} className="pt-row">
                  <span>{u.emoji}</span>
                  <span className="grow"><b>{u.step}. {u.name}</b><span className="muted small"> · {mine.length} quiz{mine.length === 1 ? '' : 'zes'}</span></span>
                  <span>{SOC_LEVELS.map((d) => <span key={d.id} title={d.name} style={{ opacity: medals.some((x) => x.topic === u.id && x.medal === d.medal) ? 1 : 0.18 }}>{MEDAL_EMOJI[d.medal]}</span>)}</span>
                </div>
              );
            })}
          </div>
          <p className="muted small">Open a social quiz below to read what {kid.name} wrote in her own words (✍️).</p>
        </section>
      )}

      {kid.drawing && (
        <section className="card">
          <h2>🎨 Drawing</h2>
          <p className="muted small">
            Lessons finished: {medals.filter((m) => m.topic.startsWith('draw-')).length} of {ART_LESSONS.length}
            {' '}· {(['bronze', 'silver', 'gold'] as const).map((m) => `${MEDAL_EMOJI[m]} ${medals.filter((x) => x.medal === m && x.topic.startsWith('draw-')).length}`).join('  ')}
          </p>
          {drawings.length ? <ArtGrid items={drawings} onOpen={setOpen} /> : <p className="muted small">No drawings yet.</p>}
        </section>
      )}

      <section className="card">
        <h2>Quizzes</h2>
        {list === null && <p className="muted">Loading…</p>}
        {list && !list.length && <Empty emoji="✏️" title="No quizzes yet"><p>When {kid.name} finishes a quiz, you can review every answer here.</p></Empty>}
        {list?.filter((a) => a.level !== 'draw').map((a) => (
          <button key={a.id} className="quiz-row" onClick={() => setOpen(a)}>
            <span className={`score-pill ${a.passed ? 'pass' : ''}`}>{a.score}/{a.total}</span>
            <span className="grow">
              <b>{topicName(a.topic)}</b>{a.mode === 'challenge' && ' 🏆'}{a.difficulty && <span className="tag">{a.difficulty}</span>}
              <span className="muted small"> · {niceDate(a.done_on)} {fmtTime(a.created_at)} · {fmtDuration(a.seconds)}</span>
            </span>
            <span className="muted">›</span>
          </button>
        ))}
      </section>

      <Sheet open={!!open} onClose={() => setOpen(null)} title={open ? (open.level === 'draw' ? topicName(open.topic) : `${topicName(open.topic)} · ${open.score}/${open.total}`) : ''}>
        {open && <><AttemptReview attempt={open} /><button className="btn wide sheet-done" onClick={() => setOpen(null)}>Close</button></>}
      </Sheet>
    </>
  );
}

/** Score badge for a quiz (approvals list). Tap to see every answer. */
export function QuizScoreButton({ attempt }: { attempt: PracticeAttempt }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className={`score-pill score-btn ${attempt.passed ? 'pass' : ''}`} onClick={() => setOpen(true)}
        title="See the answers" aria-label={`Score ${attempt.score} out of ${attempt.total}. See the answers`}>
        {attempt.score}/{attempt.total}
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={`${topicName(attempt.topic)} · ${attempt.score}/${attempt.total}`}>
        {open && <><AttemptReview attempt={attempt} /><button className="btn wide sheet-done" onClick={() => setOpen(false)}>Close</button></>}
      </Sheet>
    </>
  );
}

function AttemptReview({ attempt }: { attempt: PracticeAttempt }) {
  const [full, setFull] = useState<PracticeAttempt | null>(null);
  useEffect(() => { api.getPracticeAttempt(attempt.id).then(setFull).catch(() => setFull(attempt)); }, [attempt]);
  if (!full) return <p className="muted">Loading…</p>;
  const det = full.details as { questions?: QuestionLog[]; kind?: string; items?: SocLog[] } | undefined;
  if (det?.kind === 'draw') return <DrawingDetail a={full} />;
  if (det?.kind === 'social') return <SocialReview attempt={full} items={det.items || []} />;
  const qs = det?.questions || [];
  const lang = det?.kind === 'hebrew' || det?.kind === 'keywords';
  const firstTry = qs.filter((q) => q.correct && q.hints === 0).length;
  return (
    <div className="form">
      <p className="muted small">
        {attempt.mode === 'challenge' ? '🏆 Challenge · ' : ''}{attempt.passed ? '✅ Passed' : 'Not passed yet'} · {fmtDuration(attempt.seconds)} ·
        {' '}{lang ? `${attempt.score} right on the first try (${det?.kind === 'keywords' ? attempt.total : Math.ceil(attempt.total * 0.8)} needed)` : `${firstTry} right on the first try, ${attempt.score - firstTry} after a hint`}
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
          <div className="muted small">Answer: <b>{q.answer}</b> · {lang ? (q.hints === 0 ? 'First try' : q.hints === 1 ? 'Second try' : 'Shown the answer') : HINT_LABEL[q.hints] || ''}</div>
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

function SocialReview({ attempt, items }: { attempt: PracticeAttempt; items: SocLog[] }) {
  const wrote = items.filter((l) => l.kind !== 'choice').length;
  return (
    <div className="form">
      <p className="muted small">
        {attempt.passed ? '✅ Passed' : 'Not passed yet'} · {fmtDuration(attempt.seconds)} · {attempt.score} of {attempt.total} picked right on the first try ({Math.ceil(attempt.total * 0.8)} needed){wrote ? ` · ${wrote} written answer${wrote === 1 ? '' : 's'}` : ''}
      </p>
      {items.map((l, i) => (
        <div key={i} className={`review-q ${l.kind !== 'choice' || l.correct ? '' : 'miss'}`}>
          <div className="row-between">
            <b>{i + 1}. {l.q}</b>
            <span>{l.kind !== 'choice' ? '✍️' : l.correct ? '✅' : '🔸'}</span>
          </div>
          {l.story && <div className="muted small">{l.story}</div>}
          {l.kind === 'choice' ? (
            <>
              <div className="soc-review-tries">
                {(l.tries || []).map((t, k) => <div key={k} className={`try ${t === l.answer ? 'ok' : ''}`}>{t === l.answer ? '✓' : '✗'} {t}</div>)}
              </div>
              <div className="muted small">{l.correct ? 'First try' : (l.tries || []).includes(l.answer || '') ? 'Second try' : <>Shown the answer: <b>{l.answer}</b></>}</div>
            </>
          ) : (
            <>
              <div className="soc-typed">
                {(l.typed || []).map((t, k) => <div key={k}>“{t}”</div>)}
              </div>
              <div className="muted small">
                {l.matched?.length ? <>Said hers was like: {l.matched.map((m, k) => <div key={k}>• {m}</div>)}</> : 'Didn’t match any example — worth a chat!'}
              </div>
            </>
          )}
        </div>
      ))}
    </div>
  );
}
