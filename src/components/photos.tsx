import { useEffect, useRef, useState } from 'react';
import * as api from '../lib/api';
import { Sheet } from './ui';

/** A private photo from storage, shown as a thumbnail that opens full size. */
export function Photo({ path, size = 56, className = '', alt = 'Photo' }: { path?: string | null; size?: number; className?: string; alt?: string }) {
  const [url, setUrl] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    let live = true;
    setUrl(null);
    if (path) api.photoUrl(path).then((u) => live && setUrl(u));
    return () => { live = false; };
  }, [path]);
  if (!path) return null;
  return (
    <>
      <button type="button" className={`photo-thumb ${className}`} style={{ width: size, height: size }} onClick={(e) => { e.stopPropagation(); setOpen(true); }} aria-label={`Open ${alt}`}>
        {url ? <img src={url} alt={alt} /> : <span className="spinner small" />}
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={alt} wide>
        {url && <img src={url} alt={alt} className="photo-full" />}
      </Sheet>
    </>
  );
}

/** Camera / photo-library button. Uploads right away and hands back the storage path. */
export function PhotoInput({
  folder, value, onChange, label = '📷 Add a photo', required = false,
}: { folder: string; value: string | null; onChange: (path: string | null) => void; label?: string; required?: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const pick = async (f: File | undefined) => {
    if (!f) return;
    setBusy(true); setErr('');
    try { onChange(await api.uploadPhoto(folder, f)); } catch (e) { setErr(e instanceof Error ? e.message : String(e)); } finally { setBusy(false); }
  };
  return (
    <div className="photo-input">
      <input ref={ref} type="file" accept="image/*" capture="environment" hidden onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ''; }} />
      {value ? (
        <div className="row gap">
          <Photo path={value} size={72} />
          <button type="button" className="btn btn-small" onClick={() => ref.current?.click()} disabled={busy}>Retake</button>
          <button type="button" className="btn btn-small" onClick={() => onChange(null)} disabled={busy}>Remove</button>
        </div>
      ) : (
        <button type="button" className={`btn ${required ? 'btn-primary' : ''}`} onClick={() => ref.current?.click()} disabled={busy}>
          {busy ? 'Uploading…' : label}
        </button>
      )}
      {err && <p className="err-text small">{err}</p>}
    </div>
  );
}
