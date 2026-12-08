import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { api, mediaUrl } from '../lib/api';
import { fmtDate, type Post } from '../lib/types';
import { Btn, confirmDelete, Loading, PageHead, useToast } from './ui';

export default function Posts() {
  const [items, setItems] = useState<Post[] | null>(null);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const toast = useToast();

  const load = () => {
    const p = new URLSearchParams();
    if (q) p.set('search', q);
    if (status) p.set('status', status);
    api<{ items: Post[] }>(`/api/posts/admin/all?${p}`).then((r) => setItems(r.items)).catch((e) => toast(e.message, 'err'));
  };
  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [q, status]); // eslint-disable-line react-hooks/exhaustive-deps

  const remove = async (p: Post) => {
    if (!confirmDelete(`"${p.title}"`)) return;
    try {
      await api(`/api/posts/${p._id}`, { method: 'DELETE' });
      setItems((s) => s?.filter((x) => x._id !== p._id) ?? null);
      toast('Post deleted');
    } catch (e) {
      toast((e as Error).message, 'err');
    }
  };

  return (
    <>
      <PageHead title="Blog posts" sub="Write, edit and publish articles. Published posts appear on /blog." actions={<Link to="/admin/posts/new"><Btn><Plus className="h-4 w-4" /> New post</Btn></Link>} />
      <div className="mb-4 flex flex-wrap gap-3">
        <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search titles" className="w-full rounded-lg border border-beige bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-forest" />
        </div>
        {['', 'published', 'draft'].map((s) => (
          <button key={s} onClick={() => setStatus(s)} className={`rounded-lg px-3.5 py-2 text-sm ${status === s ? 'bg-forest text-white' : 'border border-beige bg-white text-ink/70'}`}>{s ? s[0].toUpperCase() + s.slice(1) : 'All'}</button>
        ))}
      </div>

      {!items ? <Loading /> : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-beige bg-white py-16 text-center text-ink/55">No posts found. <Link to="/admin/posts/new" className="text-terracotta underline">Write your first post</Link></div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-beige bg-white">
          <ul className="divide-y divide-beige">
            {items.map((p) => (
              <li key={p._id} className="flex items-center gap-4 p-3 sm:p-4">
                <div className="h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-cream">
                  {p.coverImage && <img src={mediaUrl(p.coverImage)} alt="" className="h-full w-full object-cover" />}
                </div>
                <div className="min-w-0 flex-1">
                  <Link to={`/admin/posts/${p._id}`} className="line-clamp-1 font-medium hover:text-terracotta">{p.title}</Link>
                  <p className="mt-0.5 flex flex-wrap gap-x-3 text-[12.5px] text-ink/55">
                    <span className={`rounded-full px-2 ${p.status === 'published' ? 'bg-sage/40 text-forest' : 'bg-beige text-earth'}`}>{p.status}</span>
                    {p.category && <span>{p.category}</span>}
                    <span>{p.status === 'published' ? `Published ${fmtDate(p.publishedAt)}` : `Edited ${fmtDate(p.updatedAt)}`}</span>
                  </p>
                </div>
                <div className="flex shrink-0 gap-1">
                  {p.status === 'published' && <a href={`/blog/${p.slug}`} target="_blank" rel="noreferrer" title="View on site" className="rounded-lg p-2 text-ink/60 hover:bg-cream"><ExternalLink className="h-4 w-4" /></a>}
                  <Link to={`/admin/posts/${p._id}`} title="Edit" className="rounded-lg p-2 text-ink/60 hover:bg-cream"><Pencil className="h-4 w-4" /></Link>
                  <button onClick={() => remove(p)} title="Delete" className="rounded-lg p-2 text-red-600 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
