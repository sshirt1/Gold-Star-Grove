import { useEffect, useState } from 'react';
import * as api from '../lib/api';

// Speaks Hebrew: a parent's recording when there is one, otherwise the device's Hebrew voice.

let current: HTMLAudioElement | null = null;

function hebrewVoice(): SpeechSynthesisVoice | null {
  try {
    return speechSynthesis.getVoices().find((v) => /^(he|iw)\b/i.test(v.lang.replace('_', '-'))) || null;
  } catch { return null; }
}

export function stopSpeaking() {
  try { current?.pause(); } catch { /* ignore */ }
  current = null;
  try { speechSynthesis.cancel(); } catch { /* ignore */ }
}

export function speakHe(text: string, url?: string | null, rate = 0.8) {
  stopSpeaking();
  if (url) {
    const a = new Audio(url);
    current = a;
    a.play().catch(() => speakTts(text, rate));
    return;
  }
  speakTts(text, rate);
}

function speakTts(text: string, rate: number) {
  try {
    if (!('speechSynthesis' in window)) return;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'he-IL';
    const v = hebrewVoice();
    if (v) u.voice = v;
    u.rate = rate;
    speechSynthesis.speak(u);
  } catch { /* no voice */ }
}

/** Whether this device has a Hebrew voice (voices load a moment after the page opens). */
export function useHebrewVoice() {
  const [has, setHas] = useState<boolean | null>(() => (typeof speechSynthesis !== 'undefined' && speechSynthesis.getVoices().length ? !!hebrewVoice() : null));
  useEffect(() => {
    if (typeof speechSynthesis === 'undefined') { setHas(false); return; }
    const check = () => { if (speechSynthesis.getVoices().length) setHas(!!hebrewVoice()); };
    check();
    speechSynthesis.addEventListener?.('voiceschanged', check);
    const t = setTimeout(() => setHas((h) => (h === null ? !!hebrewVoice() : h)), 2500);
    return () => { speechSynthesis.removeEventListener?.('voiceschanged', check); clearTimeout(t); };
  }, []);
  return has;
}

/** The family's recordings: word key → playable link. */
export function useRecordings(reloadKey = 0) {
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [paths, setPaths] = useState<Record<string, string>>({});
  useEffect(() => {
    let alive = true;
    api.listVoices().then(async (rows) => {
      const signed = await api.voiceUrls(rows.map((r) => r.path));
      if (!alive) return;
      const u: Record<string, string> = {}; const p: Record<string, string> = {};
      for (const r of rows) { p[r.word_key] = r.path; if (signed[r.path]) u[r.word_key] = signed[r.path]; }
      setUrls(u); setPaths(p);
    }).catch(() => { /* no recordings table yet */ });
    return () => { alive = false; };
  }, [reloadKey]);
  return { urls, paths };
}
