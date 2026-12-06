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

/** Up to `max` photos: thumbnails with remove buttons and an add button. */
export function MultiPhotoInput({
  folder, value, onChange, max = 3, label = '📷 Add a photo',
}: { folder: string; value: string[]; onChange: (paths: string[]) => void; max?: number; label?: string }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const pick = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true); setErr('');
    try {
      const room = max - value.length;
      const added: string[] = [];
      for (const f of Array.from(files).slice(0, room)) added.push(await api.uploadPhoto(folder, f, 'prize'));
      onChange([...value, ...added]);
    } catch (e) { setErr(e instanceof Error ? e.message : String(e)); } finally { setBusy(false); }
  };
  return (
    <div className="photo-input multi">
      <input ref={ref} type="file" accept="image/*" multiple hidden onChange={(e) => { pick(e.target.files); e.target.value = ''; }} />
      <div className="row wrap">
        {value.map((p, i) => (
          <div key={p} className="multi-thumb">
            <Photo path={p} size={76} alt={`Photo ${i + 1}`} />
            <button type="button" className="multi-x" onClick={() => onChange(value.filter((x) => x !== p))} aria-label="Remove photo">✕</button>
            {i === 0 && value.length > 1 && <span className="multi-main">Main</span>}
          </div>
        ))}
        {value.length < max && (
          <button type="button" className="multi-add" onClick={() => ref.current?.click()} disabled={busy}>
            {busy ? <span className="spinner small" /> : <>{label}<small>{value.length}/{max}</small></>}
          </button>
        )}
      </div>
      {err && <p className="err-text small">{err}</p>}
    </div>
  );
}

/** Big swipeable photos for a prize card. */
export function PhotoCarousel({ paths, alt }: { paths: string[]; alt: string }) {
  const [urls, setUrls] = useState<(string | null)[]>([]);
  const [idx, setIdx] = useState(0);
  const [open, setOpen] = useState<string | null>(null);
  const key = paths.join('|');
  useEffect(() => {
    let live = true;
    Promise.all(paths.map((p) => api.photoUrl(p))).then((u) => live && setUrls(u));
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  if (!paths.length) return null;
  return (
    <div className="carousel">
      <div className="carousel-track" onScroll={(e) => { const el = e.currentTarget; setIdx(Math.round(el.scrollLeft / el.clientWidth)); }}>
        {paths.map((p, i) => (
          <button type="button" key={p} className="carousel-slide" onClick={() => urls[i] && setOpen(urls[i])}>
            {urls[i] ? <img src={urls[i]!} alt={`${alt} ${i + 1}`} /> : <span className="spinner small" />}
          </button>
        ))}
      </div>
      {paths.length > 1 && <div className="carousel-dots">{paths.map((p, i) => <i key={p} className={i === idx ? 'on' : ''} />)}</div>}
      <Sheet open={!!open} onClose={() => setOpen(null)} title={alt} wide>{open && <img src={open} alt={alt} className="photo-full" />}</Sheet>
    </div>
  );
}

/** All photos for a prize (new list, or the single V2 photo). */
export const prizePhotos = (r: { photo_paths?: string[] | null; photo_path?: string | null }) =>
  r.photo_paths && r.photo_paths.length ? r.photo_paths : r.photo_path ? [r.photo_path] : [];
