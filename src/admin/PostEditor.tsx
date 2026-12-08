import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Bold, Eye, Heading2, Heading3, ImagePlus, Italic, Link2, List, ListOrdered, Minus, Pencil, Quote, Save, Trash2 } from 'lucide-react';
import { api } from '../lib/api';
import { renderMarkdown } from '../lib/markdown';
import type { Post, Seo } from '../lib/types';
import { Btn, Card, confirmDelete, ImageField, Input, Loading, MediaPicker, PageHead, SeoPanel, Select, slugify, TagsInput, Textarea, useToast } from './ui';

type Draft = {
  title: string; slug: string; excerpt: string; content: string; coverImage: string; coverAlt: string;
  category: string; tags: string[]; author: string; status: 'draft' | 'published'; publishedAt: string; seo: Seo;
};
const EMPTY: Draft = { title: '', slug: '', excerpt: '', content: '', coverImage: '', coverAlt: '', category: '', tags: [], author: 'PADIPS', status: 'draft', publishedAt: '', seo: {} };
const toLocalInput = (d?: string) => (d ? new Date(new Date(d).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : '');

export default function PostEditor() {
  const { id } = useParams();
  const isNew = !id;
  const nav = useNavigate();
  const toast = useToast();
  const [d, setD] = useState<Draft | null>(isNew ? EMPTY : null);
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [tab, setTab] = useState<'write' | 'preview'>('write');
  const [picker, setPicker] = useState(false);
  const [categories, setCategories] = useState<string[]>([]);
  const ta = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    api<{ items: Post[] }>('/api/posts/admin/all').then((r) => setCategories(Array.from(new Set(r.items.map((p) => p.category).filter(Boolean))))).catch(() => {});
    if (isNew) return;
    api<{ post: Post }>(`/api/posts/admin/${id}`)
      .then(({ post: p }) => setD({ title: p.title, slug: p.slug, excerpt: p.excerpt, content: p.content || '', coverImage: p.coverImage, coverAlt: p.coverAlt, category: p.category, tags: p.tags, author: p.author, status: p.status, publishedAt: toLocalInput(p.publishedAt), seo: p.seo || {} }))
      .catch((e) => { toast(e.message, 'err'); nav('/admin/posts'); });
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [dirty]);

  const html = useMemo(() => (tab === 'preview' && d ? renderMarkdown(d.content) : ''), [tab, d]);
  if (!d) return <Loading />;

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => {
    setDirty(true);
    setD((cur) => {
      const next = { ...cur!, [k]: v };
      if (k === 'title' && !slugTouched) next.slug = slugify(String(v));
      return next;
    });
  };

  /** Wrap the current selection in the textarea (or insert at the cursor). */
  const wrap = (before: string, after = '', placeholder = '') => {
    const el = ta.current;
    if (!el) return;
    const { selectionStart: s, selectionEnd: e, value } = el;
    const sel = value.slice(s, e) || placeholder;
    const next = value.slice(0, s) + before + sel + after + value.slice(e);
    set('content', next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(s + before.length, s + before.length + sel.length);
    });
  };
  const linePrefix = (prefix: string) => {
    const el = ta.current;
    if (!el) return;
    const { selectionStart: s, selectionEnd: e, value } = el;
    const start = value.lastIndexOf('\n', s - 1) + 1;
    const block = value.slice(start, e).split('\n').map((l, i) => (prefix === '1. ' ? `${i + 1}. ` : prefix) + l).join('\n');
    set('content', value.slice(0, start) + block + value.slice(e));
    requestAnimationFrame(() => el.focus());
  };
  const insertImage = (url: string, alt: string) => wrap(`\n![${alt || 'Image description'}](${url})\n`, '', '');

  const save = async (status?: Draft['status']) => {
    if (!d.title.trim()) return toast('Please add a title', 'err');
    setSaving(true);
    const body = { ...d, status: status ?? d.status, publishedAt: d.publishedAt ? new Date(d.publishedAt).toISOString() : undefined };
    try {
      const r = isNew ? await api<{ post: Post }>('/api/posts', { body }) : await api<{ post: Post }>(`/api/posts/${id}`, { method: 'PUT', body });
      setDirty(false);
      setD((cur) => ({ ...cur!, slug: r.post.slug, status: r.post.status, publishedAt: toLocalInput(r.post.publishedAt) }));
      toast(r.post.status === 'published' ? 'Saved & published' : 'Draft saved');
      if (isNew) nav(`/admin/posts/${r.post._id}`, { replace: true });
    } catch (e) {
      toast((e as Error).message, 'err');
    } finally {
      setSaving(false);
    }
  };
  const remove = async () => {
    if (!confirmDelete('this post')) return;
    await api(`/api/posts/${id}`, { method: 'DELETE' });
    setDirty(false);
    toast('Post deleted');
    nav('/admin/posts');
  };

  const words = d.content.trim() ? d.content.trim().split(/\s+/).length : 0;
  const tools = [
    { Icon: Heading2, label: 'Heading', run: () => linePrefix('## ') },
    { Icon: Heading3, label: 'Sub-heading', run: () => linePrefix('### ') },
    { Icon: Bold, label: 'Bold', run: () => wrap('**', '**', 'bold text') },
    { Icon: Italic, label: 'Italic', run: () => wrap('_', '_', 'italic text') },
    { Icon: Link2, label: 'Link', run: () => { const u = window.prompt('Link URL (https://… or /page)'); if (u) wrap('[', `](${u})`, 'link text'); } },
    { Icon: List, label: 'Bullet list', run: () => linePrefix('- ') },
    { Icon: ListOrdered, label: 'Numbered list', run: () => linePrefix('1. ') },
    { Icon: Quote, label: 'Quote', run: () => linePrefix('> ') },
    { Icon: Minus, label: 'Divider', run: () => wrap('\n\n---\n\n') },
    { Icon: ImagePlus, label: 'Insert image', run: () => setPicker(true) },
  ];

  return (
    <>
      <PageHead
        title={isNew ? 'New blog post' : 'Edit blog post'}
        sub={dirty ? 'Unsaved changes' : d.status === 'published' ? `Live at /blog/${d.slug}` : 'Draft — not visible on the site'}
        actions={
          <>
            <Link to="/admin/posts"><Btn tone="ghost"><ArrowLeft className="h-4 w-4" /> All posts</Btn></Link>
            {!isNew && d.status === 'published' && <a href={`/blog/${d.slug}`} target="_blank" rel="noreferrer"><Btn tone="outline"><Eye className="h-4 w-4" /> View</Btn></a>}
            {d.status === 'published' ? (
              <>
                <Btn tone="outline" disabled={saving} onClick={() => save('draft')}>Unpublish</Btn>
                <Btn disabled={saving} onClick={() => save()}><Save className="h-4 w-4" /> {saving ? 'Saving…' : 'Update'}</Btn>
              </>
            ) : (
              <>
                <Btn tone="outline" disabled={saving} onClick={() => save('draft')}><Save className="h-4 w-4" /> Save draft</Btn>
                <Btn disabled={saving} onClick={() => save('published')}>{saving ? 'Saving…' : 'Publish'}</Btn>
              </>
            )}
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="grid min-w-0 content-start gap-6">
          <Card>
            <input value={d.title} onChange={(e) => set('title', e.target.value)} placeholder="Post title" className="w-full border-0 bg-transparent text-[1.7rem] font-semibold text-forest outline-none placeholder:text-ink/30" />
            <div className="mt-1 flex items-center gap-1 text-[13px] text-ink/55">
              <span>/blog/</span>
              <input value={d.slug} onChange={(e) => { setSlugTouched(true); set('slug', slugify(e.target.value)); }} className="min-w-0 flex-1 rounded border border-transparent bg-transparent px-1 py-0.5 outline-none hover:border-beige focus:border-forest" aria-label="URL slug" />
            </div>
            <Textarea className="mt-4" label="Excerpt" hint="short summary shown on the blog list" max={300} rows={2} value={d.excerpt} onChange={(e) => set('excerpt', e.target.value)} />
          </Card>

          <Card className="!p-0">
            <div className="flex flex-wrap items-center gap-1 border-b border-beige p-2">
              <div className="mr-2 flex rounded-lg bg-cream p-0.5">
                <button onClick={() => setTab('write')} className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[13px] ${tab === 'write' ? 'bg-white font-medium shadow-sm' : 'text-ink/60'}`}><Pencil className="h-3.5 w-3.5" /> Write</button>
                <button onClick={() => setTab('preview')} className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[13px] ${tab === 'preview' ? 'bg-white font-medium shadow-sm' : 'text-ink/60'}`}><Eye className="h-3.5 w-3.5" /> Preview</button>
              </div>
              {tab === 'write' && tools.map(({ Icon, label, run }) => (
                <button key={label} type="button" onClick={run} title={label} aria-label={label} className="rounded-md p-2 text-ink/65 hover:bg-cream hover:text-forest"><Icon className="h-4 w-4" /></button>
              ))}
              <span className="ml-auto pr-2 text-[12px] text-ink/45">{words} words · ~{Math.max(1, Math.round(words / 200))} min read</span>
            </div>
            {tab === 'write' ? (
              <textarea
                ref={ta}
                value={d.content}
                onChange={(e) => set('content', e.target.value)}
                placeholder={'Write your article here.\n\nUse the toolbar or Markdown:\n## Heading\n**bold**, _italic_, [link](https://…)\n- bullet list'}
                className="block min-h-[520px] w-full resize-y rounded-b-2xl p-5 font-mono text-[14px] leading-relaxed outline-none"
                onKeyDown={(e) => {
                  if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); save(); }
                  if ((e.ctrlKey || e.metaKey) && e.key === 'b') { e.preventDefault(); wrap('**', '**', 'bold text'); }
                  if ((e.ctrlKey || e.metaKey) && e.key === 'i') { e.preventDefault(); wrap('_', '_', 'italic text'); }
                }}
              />
            ) : (
              <div className="min-h-[520px] p-6 sm:p-8">
                <h1 className="mb-6 text-[2rem] font-semibold leading-tight text-forest">{d.title || 'Untitled'}</h1>
                {d.content.trim() ? <div className="prose-blog max-w-3xl" dangerouslySetInnerHTML={{ __html: html }} /> : <p className="text-ink/45">Nothing to preview yet.</p>}
              </div>
            )}
          </Card>

          <Card title="Search engine optimisation (SEO)">
            <SeoPanel seo={d.seo} onChange={(s) => set('seo', s)} fallbackTitle={d.title || 'Post title'} fallbackDesc={d.excerpt} path={`/blog/${d.slug || 'post-url'}`} />
          </Card>
        </div>

        <div className="grid content-start gap-6">
          <Card title="Publishing">
            <div className="grid gap-4">
              <Select label="Status" value={d.status} onChange={(e) => set('status', e.target.value as Draft['status'])} options={[{ value: 'draft', label: 'Draft' }, { value: 'published', label: 'Published' }]} />
              <Input label="Publish date" hint="future date = scheduled" type="datetime-local" value={d.publishedAt} onChange={(e) => set('publishedAt', e.target.value)} />
              <Input label="Author" value={d.author} onChange={(e) => set('author', e.target.value)} />
              {!isNew && <Btn tone="danger" onClick={remove}><Trash2 className="h-4 w-4" /> Delete post</Btn>}
            </div>
          </Card>
          <Card title="Cover image">
            <ImageField label="" value={d.coverImage} onChange={(u, alt) => { set('coverImage', u); if (alt && !d.coverAlt) set('coverAlt', alt); }} />
            <Input className="mt-3" label="Alt text" hint="describe the image (SEO & accessibility)" value={d.coverAlt} onChange={(e) => set('coverAlt', e.target.value)} />
          </Card>
          <Card title="Organise">
            <div className="grid gap-4">
              <label className="block">
                <span className="mb-1.5 block text-[13px] font-medium text-ink/80">Category</span>
                <input list="post-cats" value={d.category} onChange={(e) => set('category', e.target.value)} placeholder="e.g. Materials" className="w-full rounded-lg border border-beige px-3.5 py-2.5 text-[14.5px] outline-none focus:border-forest" />
                <datalist id="post-cats">{categories.map((c) => <option key={c} value={c} />)}</datalist>
              </label>
              <TagsInput label="Tags" value={d.tags} onChange={(v) => set('tags', v)} placeholder="Type and press Enter" />
            </div>
          </Card>
        </div>
      </div>

      <MediaPicker open={picker} onClose={() => setPicker(false)} onPick={(m) => m[0] && insertImage(m[0].url, m[0].alt)} />
    </>
  );
}
