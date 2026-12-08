import { useEffect, useRef, useState } from 'react';
import { Copy, Search, Trash2, UploadCloud, X } from 'lucide-react';
import { api, mediaUrl } from '../lib/api';
import { fmtDate, type Media } from '../lib/types';
import { Btn, confirmDelete, Input, Loading, PageHead, Spinner, useMediaUpload, useToast } from './ui';

const kb = (n: number) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`);

export default function MediaLibrary() {
  const [items, setItems] = useState<Media[] | null>(null);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState<Media | null>(null);
  const [alt, setAlt] = useState('');
  const [drag, setDrag] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const { upload, busy } = useMediaUpload();
  const toast = useToast();

  useEffect(() => {
    api<{ items: Media[] }>('/api/media').then((r) => setItems(r.items)).catch((e) => toast(e.message, 'err'));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => setAlt(sel?.alt ?? ''), [sel]);

  const doUpload = async (files: FileList | null) => {
    if (!files?.length) return;
    const added = await upload(files);
    setItems((cur) => [...added, ...(cur ?? [])]);
  };
  const saveAlt = async () => {
    if (!sel) return;
    const r = await api<{ item: Media }>(`/api/media/${sel._id}`, { method: 'PATCH', body: { alt } });
    setItems((cur) => cur?.map((m) => (m._id === sel._id ? r.item : m)) ?? null);
    setSel(r.item);
    toast('Alt text saved');
  };
  const remove = async (m: Media) => {
    if (!confirmDelete('this image (pages using it will show a placeholder)')) return;
    await api(`/api/media/${m._id}`, { method: 'DELETE' });
    setItems((cur) => cur?.filter((x) => x._id !== m._id) ?? null);
    setSel(null);
    toast('Image deleted');
  };
  const copy = (m: Media) => {
    const url = new URL(mediaUrl(m.url), window.location.origin).href;
    navigator.clipboard?.writeText(url).then(() => toast('Image URL copied'));
  };

  const shown = (items ?? []).filter((m) => !q || `${m.originalName} ${m.alt}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <PageHead
        title="Media library"
        sub="Upload images once, then use them in blog posts, products and pages. JPG, PNG, WebP, GIF or AVIF up to 8 MB."
        actions={
          <>
            <input ref={fileRef} type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif,image/avif" hidden onChange={(e) => { doUpload(e.target.files); e.target.value = ''; }} />
            <Btn onClick={() => fileRef.current?.click()} disabled={busy}>{busy ? <Spinner className="h-4 w-4 !text-white" /> : <UploadCloud className="h-4 w-4" />} Upload images</Btn>
          </>
        }
      />
      <div
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); doUpload(e.dataTransfer.files); }}
        className={`mb-5 grid place-items-center rounded-2xl border-2 border-dashed py-8 text-sm transition ${drag ? 'border-forest bg-sage/20 text-forest' : 'border-beige bg-white text-ink/50'}`}
      >
        <span className="flex items-center gap-2"><UploadCloud className="h-5 w-5" /> Drag & drop images here</span>
      </div>
      <div className="relative mb-4 max-w-xs">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or alt text" className="w-full rounded-lg border border-beige bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-forest" />
      </div>

      {!items ? <Loading /> : shown.length === 0 ? (
        <p className="py-14 text-center text-ink/50">No images yet.</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6 2xl:grid-cols-8">
          {shown.map((m) => (
            <button key={m._id} onClick={() => setSel(m)} className="group overflow-hidden rounded-xl border border-beige bg-white text-left hover:border-forest">
              <div className="aspect-square bg-cream"><img src={mediaUrl(m.url)} alt={m.alt} loading="lazy" className="h-full w-full object-cover" /></div>
              <p className="truncate px-2.5 py-2 text-[12px] text-ink/60">{m.originalName}</p>
            </button>
          ))}
        </div>
      )}

      {sel && (
        <div className="fixed inset-0 z-[80] grid place-items-center bg-ink/50 p-4" onMouseDown={(e) => e.target === e.currentTarget && setSel(null)}>
          <div className="grid max-h-[90vh] w-full max-w-4xl overflow-auto rounded-2xl bg-white md:grid-cols-[1.4fr_1fr]" role="dialog" aria-modal>
            <div className="grid place-items-center bg-cream p-4"><img src={mediaUrl(sel.url)} alt={sel.alt} className="max-h-[70vh] w-auto rounded-lg object-contain" /></div>
            <div className="relative grid content-start gap-4 p-5">
              <button onClick={() => setSel(null)} className="absolute right-3 top-3 rounded-lg p-1.5 hover:bg-cream" aria-label="Close"><X className="h-5 w-5" /></button>
              <div className="pr-8 text-[13px] text-ink/60">
                <p className="break-all font-medium text-ink">{sel.originalName}</p>
                <p className="mt-1">{kb(sel.size)} · {sel.mime.replace('image/', '').toUpperCase()} · {fmtDate(sel.createdAt)}</p>
              </div>
              <Input label="File URL" readOnly value={sel.url} onFocus={(e) => e.target.select()} />
              <Input label="Alt text" hint="describe the image" value={alt} onChange={(e) => setAlt(e.target.value)} />
              <div className="flex flex-wrap gap-2">
                <Btn onClick={saveAlt} disabled={alt === sel.alt}>Save alt text</Btn>
                <Btn tone="outline" onClick={() => copy(sel)}><Copy className="h-4 w-4" /> Copy URL</Btn>
                <Btn tone="danger" onClick={() => remove(sel)}><Trash2 className="h-4 w-4" /> Delete</Btn>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
