import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Check, ImagePlus, Loader2, Search, Trash2, UploadCloud, X } from 'lucide-react';
import { api, mediaUrl } from '../lib/api';
import type { Media, Seo } from '../lib/types';
import { SITE } from '../data/site';

/* ---------------- Toasts ---------------- */
type Toast = { id: number; text: string; tone: 'ok' | 'err' };
const ToastCtx = createContext<(text: string, tone?: 'ok' | 'err') => void>(() => {});
export const useToast = () => useContext(ToastCtx);
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Toast[]>([]);
  const push = useCallback((text: string, tone: 'ok' | 'err' = 'ok') => {
    const id = Date.now() + Math.random();
    setItems((t) => [...t, { id, text, tone }]);
    setTimeout(() => setItems((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="fixed bottom-5 right-5 z-[100] grid gap-2" aria-live="polite">
        {items.map((t) => (
          <div key={t.id} className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm text-white shadow-lg ${t.tone === 'ok' ? 'bg-forest' : 'bg-red-700'}`}>
            {t.tone === 'ok' ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />} {t.text}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

/* ---------------- Layout bits ---------------- */
export function PageHead({ title, sub, actions }: { title: string; sub?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-[1.6rem] font-semibold text-forest">{title}</h1>
        {sub && <p className="mt-1 text-sm text-ink/60">{sub}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ title, children, className = '', aside }: { title?: string; children: ReactNode; className?: string; aside?: ReactNode }) {
  return (
    <section className={`rounded-2xl border border-beige bg-white p-5 sm:p-6 ${className}`}>
      {title && (
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-[15px] font-semibold text-forest">{title}</h2>
          {aside}
        </div>
      )}
      {children}
    </section>
  );
}

export const Spinner = ({ className = '' }: { className?: string }) => <Loader2 className={`h-5 w-5 animate-spin text-forest ${className}`} />;
export const Loading = () => (
  <div className="grid place-items-center py-20"><Spinner className="h-7 w-7" /></div>
);

export function Btn({ children, tone = 'primary', className = '', ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { tone?: 'primary' | 'ghost' | 'danger' | 'outline' }) {
  const t = {
    primary: 'bg-forest text-white hover:bg-forest-800',
    outline: 'border border-beige bg-white text-forest hover:border-forest',
    ghost: 'text-ink/70 hover:bg-cream',
    danger: 'border border-red-200 bg-white text-red-700 hover:bg-red-50',
  }[tone];
  return (
    <button {...rest} className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${t} ${className}`}>
      {children}
    </button>
  );
}

/* ---------------- Inputs ---------------- */
const inputCls = 'w-full rounded-lg border border-beige bg-white px-3.5 py-2.5 text-[14.5px] outline-none transition focus:border-forest focus:ring-2 focus:ring-forest/10';

export function Label({ children, hint, count, max }: { children: ReactNode; hint?: string; count?: number; max?: number }) {
  const over = max !== undefined && count !== undefined && count > max;
  return (
    <span className="mb-1.5 flex items-baseline justify-between gap-2 text-[13px] font-medium text-ink/80">
      <span>{children}{hint && <span className="ml-1.5 font-normal text-ink/45">{hint}</span>}</span>
      {max !== undefined && <span className={`text-[12px] font-normal tabular-nums ${over ? 'text-red-600' : 'text-ink/45'}`}>{count}/{max}</span>}
    </span>
  );
}

export function Input({ label, hint, max, className = '', ...rest }: React.InputHTMLAttributes<HTMLInputElement> & { label?: string; hint?: string; max?: number }) {
  return (
    <label className={`block ${className}`}>
      {label && <Label hint={hint} max={max} count={String(rest.value ?? '').length}>{label}</Label>}
      <input {...rest} className={inputCls} />
    </label>
  );
}

export function Textarea({ label, hint, max, className = '', ...rest }: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string; hint?: string; max?: number }) {
  return (
    <label className={`block ${className}`}>
      {label && <Label hint={hint} max={max} count={String(rest.value ?? '').length}>{label}</Label>}
      <textarea {...rest} className={`${inputCls} resize-y`} />
    </label>
  );
}

export function Select({ label, options, className = '', ...rest }: React.SelectHTMLAttributes<HTMLSelectElement> & { label?: string; options: { value: string; label: string }[] }) {
  return (
    <label className={`block ${className}`}>
      {label && <Label>{label}</Label>}
      <select {...rest} className={`${inputCls} cursor-pointer`}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  );
}

export function Toggle({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition ${checked ? 'bg-forest' : 'bg-ink/20'}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? 'left-[22px]' : 'left-0.5'}`} />
      </button>
      <span className="text-[14px]">
        <span className="font-medium text-ink/85">{label}</span>
        {hint && <span className="block text-[12.5px] text-ink/50">{hint}</span>}
      </span>
    </label>
  );
}

/** Comma / Enter separated chips. */
export function TagsInput({ label, value, onChange, placeholder }: { label: string; value: string[]; onChange: (v: string[]) => void; placeholder?: string }) {
  const [draft, setDraft] = useState('');
  const add = (raw: string) => {
    const next = raw.split(',').map((s) => s.trim()).filter(Boolean).filter((s) => !value.includes(s));
    if (next.length) onChange([...value, ...next]);
    setDraft('');
  };
  return (
    <div>
      <Label>{label}</Label>
      <div className={`${inputCls} flex flex-wrap gap-1.5 !py-2`}>
        {value.map((t) => (
          <span key={t} className="inline-flex items-center gap-1 rounded-full bg-cream px-2.5 py-1 text-[12.5px] text-forest">
            {t}
            <button type="button" aria-label={`Remove ${t}`} onClick={() => onChange(value.filter((x) => x !== t))}><X className="h-3 w-3" /></button>
          </span>
        ))}
        <input
          value={draft}
          onChange={(e) => (e.target.value.includes(',') ? add(e.target.value) : setDraft(e.target.value))}
          onKeyDown={(e) => {
            if (e.key === 'Enter') { e.preventDefault(); add(draft); }
            if (e.key === 'Backspace' && !draft && value.length) onChange(value.slice(0, -1));
          }}
          onBlur={() => draft && add(draft)}
          placeholder={value.length ? '' : placeholder}
          className="min-w-[120px] flex-1 bg-transparent py-0.5 text-[14px] outline-none"
        />
      </div>
    </div>
  );
}

/* ---------------- Media library picker ---------------- */
export function useMediaUpload() {
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const upload = async (files: FileList | File[]) => {
    const list = Array.from(files);
    if (!list.length) return [] as Media[];
    const fd = new FormData();
    list.forEach((f) => fd.append('files', f));
    setBusy(true);
    try {
      const r = await api<{ items: Media[] }>('/api/media', { body: fd });
      toast(`${r.items.length} image${r.items.length === 1 ? '' : 's'} uploaded`);
      return r.items;
    } catch (e) {
      toast((e as Error).message, 'err');
      return [];
    } finally {
      setBusy(false);
    }
  };
  return { upload, busy };
}

export function MediaPicker({ open, onClose, onPick, multiple = false }: { open: boolean; onClose: () => void; onPick: (items: Media[]) => void; multiple?: boolean }) {
  const [items, setItems] = useState<Media[] | null>(null);
  const [sel, setSel] = useState<string[]>([]);
  const [q, setQ] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const { upload, busy } = useMediaUpload();

  useEffect(() => {
    if (!open) return;
    setSel([]);
    api<{ items: Media[] }>('/api/media').then((r) => setItems(r.items)).catch(() => setItems([]));
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open, onClose]);

  if (!open) return null;
  const shown = (items ?? []).filter((m) => !q || `${m.originalName} ${m.alt}`.toLowerCase().includes(q.toLowerCase()));
  const toggle = (id: string) => setSel((s) => (multiple ? (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]) : [id]));
  const doUpload = async (files: FileList | null) => {
    if (!files?.length) return;
    const added = await upload(files);
    setItems((cur) => [...added, ...(cur ?? [])]);
    setSel((s) => (multiple ? [...added.map((a) => a._id), ...s] : added[0] ? [added[0]._id] : s));
  };

  return (
    <div className="fixed inset-0 z-[90] grid place-items-center bg-ink/50 p-3 sm:p-6" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl" role="dialog" aria-modal aria-label="Media library">
        <div className="flex flex-wrap items-center gap-3 border-b border-beige p-4">
          <h2 className="mr-auto text-lg font-semibold text-forest">Media library</h2>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search images" className={`${inputCls} !w-52 !py-2 pl-9`} />
          </div>
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" multiple hidden onChange={(e) => { doUpload(e.target.files); e.target.value = ''; }} />
          <Btn tone="outline" onClick={() => fileRef.current?.click()} disabled={busy}>{busy ? <Spinner className="h-4 w-4" /> : <UploadCloud className="h-4 w-4" />} Upload</Btn>
          <button onClick={onClose} aria-label="Close" className="rounded-lg p-2 hover:bg-cream"><X className="h-5 w-5" /></button>
        </div>
        <div
          className="flex-1 overflow-y-auto p-4"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); doUpload(e.dataTransfer.files); }}
        >
          {!items ? <Loading /> : shown.length === 0 ? (
            <button onClick={() => fileRef.current?.click()} className="grid w-full place-items-center rounded-xl border-2 border-dashed border-beige py-16 text-ink/55">
              <UploadCloud className="mb-2 h-8 w-8" /> Drop images here or click to upload
            </button>
          ) : (
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
              {shown.map((m) => {
                const on = sel.includes(m._id);
                return (
                  <button key={m._id} type="button" onClick={() => toggle(m._id)} onDoubleClick={() => { onPick([m]); onClose(); }} title={m.originalName} className={`group relative aspect-square overflow-hidden rounded-lg border-2 ${on ? 'border-forest ring-2 ring-forest/30' : 'border-transparent'}`}>
                    <img src={mediaUrl(m.url)} alt={m.alt} loading="lazy" className="h-full w-full object-cover" />
                    {on && <span className="absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full bg-forest text-white"><Check className="h-4 w-4" /></span>}
                  </button>
                );
              })}
            </div>
          )}
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-beige p-4">
          <p className="text-[13px] text-ink/55">{multiple ? `${sel.length} selected` : 'Click to select, double-click to insert'} · drag & drop to upload</p>
          <div className="flex gap-2">
            <Btn tone="ghost" onClick={onClose}>Cancel</Btn>
            <Btn disabled={!sel.length} onClick={() => { onPick((items ?? []).filter((m) => sel.includes(m._id))); onClose(); }}>Use {multiple && sel.length > 1 ? `${sel.length} images` : 'image'}</Btn>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Single image field with preview, choose from library, and remove. */
export function ImageField({ label, value, onChange, aspect = 'aspect-[16/9]', hint }: { label: string; value: string; onChange: (url: string, alt?: string) => void; aspect?: string; hint?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <Label hint={hint}>{label}</Label>
      {value ? (
        <div className={`group relative overflow-hidden rounded-xl border border-beige bg-cream ${aspect}`}>
          <img src={mediaUrl(value)} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-x-0 bottom-0 flex justify-end gap-2 bg-gradient-to-t from-ink/60 to-transparent p-2.5 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
            <Btn tone="outline" className="!py-1.5" onClick={() => setOpen(true)}>Change</Btn>
            <Btn tone="danger" className="!py-1.5" onClick={() => onChange('')}><Trash2 className="h-4 w-4" /></Btn>
          </div>
        </div>
      ) : (
        <button type="button" onClick={() => setOpen(true)} className={`grid w-full place-items-center rounded-xl border-2 border-dashed border-beige text-ink/50 transition hover:border-forest hover:text-forest ${aspect}`}>
          <span className="flex flex-col items-center gap-1.5 text-sm"><ImagePlus className="h-7 w-7" /> Choose or upload image</span>
        </button>
      )}
      <Input className="mt-2" value={value} onChange={(e) => onChange(e.target.value)} placeholder="…or paste an image URL" />
      <MediaPicker open={open} onClose={() => setOpen(false)} onPick={(m) => m[0] && onChange(m[0].url, m[0].alt)} />
    </div>
  );
}

/* ---------------- SEO panel with Google preview ---------------- */
export function SeoPanel({ seo, onChange, fallbackTitle, fallbackDesc, path }: { seo: Seo; onChange: (s: Seo) => void; fallbackTitle: string; fallbackDesc: string; path: string }) {
  const set = (k: keyof Seo, v: unknown) => onChange({ ...seo, [k]: v });
  const title = seo.title || `${fallbackTitle} · ${SITE.brand}`;
  const desc = seo.description || fallbackDesc;
  const host = SITE.url.replace(/^https?:\/\//, '');
  return (
    <div className="grid gap-4">
      <div className="rounded-xl border border-beige bg-ivory p-4">
        <p className="mb-2 text-[11px] font-medium uppercase tracking-wider text-ink/45">Google preview</p>
        <p className="truncate text-[12.5px] text-[#202124]">{host} › {path.replace(/^\//, '').split('/').join(' › ')}</p>
        <p className="mt-0.5 line-clamp-1 text-[18px] leading-snug text-[#1a0dab]">{title}</p>
        <p className="mt-0.5 line-clamp-2 text-[13.5px] leading-snug text-[#4d5156]">{desc || 'Add a meta description so Google shows a helpful summary.'}</p>
      </div>
      <Input label="SEO title" hint="50–60 characters works best" max={60} value={seo.title ?? ''} onChange={(e) => set('title', e.target.value)} placeholder={`${fallbackTitle} · ${SITE.brand}`} />
      <Textarea label="Meta description" hint="120–160 characters" max={160} rows={3} value={seo.description ?? ''} onChange={(e) => set('description', e.target.value)} placeholder={fallbackDesc} />
      <TagsInput label="Focus keywords" value={seo.keywords ?? []} onChange={(v) => set('keywords', v)} placeholder="e.g. eco friendly notebook, recycled paper" />
      <ImageField label="Social share image" hint="(optional, 1200×630)" value={seo.ogImage ?? ''} onChange={(u) => set('ogImage', u)} aspect="aspect-[1200/630]" />
      <Input label="Canonical URL" hint="(optional)" value={seo.canonical ?? ''} onChange={(e) => set('canonical', e.target.value)} placeholder={`${SITE.url}${path}`} />
      <Toggle label="Hide from search engines (noindex)" checked={!!seo.noindex} onChange={(v) => set('noindex', v)} />
    </div>
  );
}

/** Confirm-before-delete helper. */
export const confirmDelete = (what: string) => window.confirm(`Delete ${what}? This cannot be undone.`);

export const slugify = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);
