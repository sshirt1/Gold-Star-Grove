import { useEffect, useRef, useState } from 'react';
import * as api from '../lib/api';
import { HE_CATEGORIES, wordKey, type HeCategory, type HeWord } from '../practice/hebrew';
import { speakHe, stopSpeaking, useHebrewVoice, useRecordings } from '../practice/speak';
import { useAction } from './ui';

const MAX_MS = 4000;

function pickMime() {
  if (typeof MediaRecorder === 'undefined') return null;
  for (const t of ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg']) {
    try { if (MediaRecorder.isTypeSupported(t)) return t; } catch { /* ignore */ }
  }
  return '';
}

/** Parents record their own voice for Hebrew words. Recordings are shared by the whole family. */
export function HebrewVoices({ familyId, userId }: { familyId: string; userId: string }) {
  const [reloadKey, setReloadKey] = useState(0);
  const { urls, paths } = useRecordings(reloadKey);
  const voice = useHebrewVoice();
  const [open, setOpen] = useState<string>(HE_CATEGORIES[0].id);
  const [recording, setRecording] = useState<string | null>(null);
  const { run, busy } = useAction();
  const rec = useRef<{ mr: MediaRecorder; stream: MediaStream; timer: ReturnType<typeof setTimeout> } | null>(null);
  const mime = pickMime();
  const count = Object.keys(urls).length;

  useEffect(() => () => { stopSpeaking(); rec.current?.stream.getTracks().forEach((t) => t.stop()); }, []);

  const start = async (c: HeCategory, w: HeWord) => {
    if (rec.current) return;
    const key = wordKey(c, w);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      const chunks: Blob[] = [];
      mr.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
      mr.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        clearTimeout(rec.current?.timer);
        rec.current = null;
        setRecording(null);
        const blob = new Blob(chunks, { type: mr.mimeType || mime || 'audio/webm' });
        if (blob.size < 500) return;
        run(async () => { await api.saveVoice(familyId, key, blob, userId); setReloadKey((k) => k + 1); }, `Saved your voice for ${w.en}`);
      };
      mr.start();
      rec.current = { mr, stream, timer: setTimeout(() => mr.state === 'recording' && mr.stop(), MAX_MS) };
      setRecording(key);
    } catch {
      alert('Could not use the microphone. Allow microphone access for this site and try again.');
    }
  };
  const stop = () => { if (rec.current?.mr.state === 'recording') rec.current.mr.stop(); };

  return (
    <div className="form">
      <p className="muted small">
        Tap 🎙️, say the word, and it stops by itself after 4 seconds (or tap ⏹). Your kids will hear your voice instead of the device voice.
        {' '}{count} word{count === 1 ? '' : 's'} recorded.
      </p>
      {voice === false && <p className="muted small">🔇 This device has no Hebrew voice, so “▶ Device” may be silent here.</p>}
      {mime === null && <p className="err-text small">This browser can’t record audio. Try Safari on an iPhone/iPad or Chrome.</p>}
      {HE_CATEGORIES.map((c) => (
        <section key={c.id} className="voice-cat">
          <button className="group-title link" onClick={() => setOpen(open === c.id ? '' : c.id)}>
            {c.kind === 'letters' ? <span className="he">{c.emoji}</span> : c.emoji} {c.name}
            <span className="count">{c.words.filter((w) => urls[wordKey(c, w)]).length}/{c.words.length}</span>
            <span className="muted">{open === c.id ? '▲' : '▼'}</span>
          </button>
          {open === c.id && c.words.map((w) => {
            const key = wordKey(c, w);
            const mine = urls[key];
            const isRec = recording === key;
            return (
              <div key={w.id} className="voice-row">
                <span style={{ width: 34, textAlign: 'center', fontSize: 22 }}>{c.kind === 'colors' ? <span className="he-swatch" style={{ width: 20, height: 20, background: w.color }} /> : c.kind === 'numbers' ? w.num : <span className={c.kind === 'letters' ? 'he' : ''}>{w.pic}</span>}</span>
                <span className="grow">
                  <span className="he" dir="rtl">{w.he}</span>
                  <span className="muted small"> {w.tr} · {w.en}</span>
                </span>
                <button className="btn btn-small btn-ghost" title="Device voice" onClick={() => speakHe(w.he)}>▶ Device</button>
                {mine && <button className="btn btn-small" title="Your recording" onClick={() => speakHe(w.he, mine)}>▶ Mine</button>}
                {isRec
                  ? <button className="btn btn-small danger" onClick={stop}><span className="rec-dot" /> ⏹</button>
                  : <button className="btn btn-small" disabled={busy || !!recording || mime === null} onClick={() => start(c, w)} title={mine ? 'Record again' : 'Record'}>🎙️</button>}
                {mine && !isRec && (
                  <button className="btn btn-small btn-ghost" disabled={busy} title="Delete my recording"
                    onClick={() => confirm(`Delete your recording of ${w.en}?`) && run(async () => { await api.deleteVoice(familyId, key, paths[key]); setReloadKey((k) => k + 1); }, 'Recording deleted')}>🗑</button>
                )}
              </div>
            );
          })}
        </section>
      ))}
    </div>
  );
}
