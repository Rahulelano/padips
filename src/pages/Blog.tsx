import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Clock } from 'lucide-react';
import { Page } from '../components/layout/Layout';
import { Breadcrumb, Reveal, SmartImage } from '../components/ui/Primitives';
import { api, mediaUrl } from '../lib/api';
import { fmtDate, type Post } from '../lib/types';
import { SITE } from '../data/site';

type ListRes = { items: Post[]; total: number; page: number; pages: number };

export default function Blog() {
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Number(params.get('page')) || 1);
  const category = params.get('category') || '';
  const tag = params.get('tag') || '';
  const [data, setData] = useState<ListRes | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const q = new URLSearchParams({ page: String(page), limit: '9' });
    if (category) q.set('category', category);
    if (tag) q.set('tag', tag);
    setData(null);
    setError('');
    api<ListRes>(`/api/posts?${q}`).then(setData).catch((e) => setError(e.message));
  }, [page, category, tag]);

  const categories = useMemo(() => Array.from(new Set((data?.items ?? []).map((p) => p.category).filter(Boolean))), [data]);
  const [lead, ...rest] = data?.items ?? [];
  const filtered = !!(category || tag);
  const go = (next: Record<string, string>) => {
    const p = new URLSearchParams();
    Object.entries(next).forEach(([k, v]) => v && p.set(k, v));
    setParams(p);
  };

  return (
    <Page title="Blog" description={`Ideas on sustainable stationery, greener workspaces and thoughtful gifting from ${SITE.brand}.`}>
      <section className="bg-cream py-12 sm:py-16">
        <div className="container-x">
          <Breadcrumb items={[{ label: 'Blog' }]} />
          <p className="eyebrow mt-6">The PADIPS Journal</p>
          <h1 className="mt-3 max-w-3xl text-[2.2rem] leading-tight sm:text-[3rem]">Stories for a greener desk</h1>
          <p className="lead mt-4 max-w-2xl">Materials, makers, workspace ideas and gifting guides — written by the PADIPS team.</p>
          {(filtered || categories.length > 1) && (
            <div className="mt-8 flex flex-wrap gap-2">
              <button onClick={() => go({})} className={`chip border px-4 py-2 ${!filtered ? 'border-forest bg-forest text-cream' : 'border-beige bg-ivory text-ink/75 hover:border-forest'}`}>All articles</button>
              {category && <span className="chip border border-forest bg-forest px-4 py-2 text-cream">{category}</span>}
              {tag && <span className="chip border border-forest bg-forest px-4 py-2 text-cream">#{tag}</span>}
              {!filtered && categories.map((c) => (
                <button key={c} onClick={() => go({ category: c })} className="chip border border-beige bg-ivory px-4 py-2 text-ink/75 hover:border-forest">{c}</button>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="bg-ivory py-12 sm:py-16">
        <div className="container-x">
          {error && <p className="rounded-xl bg-cream p-6 text-center text-ink/70">The blog could not be loaded right now. Please try again shortly.</p>}
          {!data && !error && (
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3" aria-busy>
              {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-80 animate-pulse rounded-2xl bg-beige/50" />)}
            </div>
          )}
          {data && data.items.length === 0 && <p className="py-16 text-center text-ink/60">No articles yet — check back soon.</p>}

          {lead && page === 1 && !filtered && (
            <Reveal>
              <Link to={`/blog/${lead.slug}`} className="group grid overflow-hidden rounded-3xl border border-beige bg-white md:grid-cols-2">
                <SmartImage src={mediaUrl(lead.coverImage) || '/eco-planner.jpg'} alt={lead.coverAlt || lead.title} eager className="aspect-[16/10] md:aspect-auto md:min-h-[360px]" imgClassName="group-hover:scale-[1.03]" />
                <div className="flex flex-col justify-center p-7 sm:p-10">
                  <Meta p={lead} />
                  <h2 className="mt-3 text-[1.7rem] leading-snug transition group-hover:text-terracotta sm:text-[2rem]">{lead.title}</h2>
                  <p className="mt-4 text-[15.5px] leading-relaxed text-ink/70">{lead.excerpt}</p>
                  <span className="mt-6 inline-flex items-center gap-2 font-medium text-forest">Read article <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span>
                </div>
              </Link>
            </Reveal>
          )}

          {data && (
            <div className={`grid gap-8 sm:grid-cols-2 lg:grid-cols-3 ${page === 1 && !filtered && lead ? 'mt-12' : ''}`}>
              {(page === 1 && !filtered ? rest : data.items).map((p, i) => (
                <Reveal key={p._id} delay={(i % 3) * 0.06}>
                  <PostCard p={p} />
                </Reveal>
              ))}
            </div>
          )}

          {data && data.pages > 1 && (
            <nav className="mt-14 flex justify-center gap-2" aria-label="Blog pages">
              {Array.from({ length: data.pages }).map((_, i) => (
                <button key={i} onClick={() => go({ page: String(i + 1), category, tag })} aria-current={page === i + 1 ? 'page' : undefined} className={`grid h-10 w-10 place-items-center rounded-full border text-sm ${page === i + 1 ? 'border-forest bg-forest text-cream' : 'border-beige hover:border-forest'}`}>{i + 1}</button>
              ))}
            </nav>
          )}
        </div>
      </section>
    </Page>
  );
}

export function Meta({ p }: { p: Pick<Post, 'category' | 'publishedAt' | 'readMinutes'> }) {
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-ink/55">
      {p.category && <span className="font-medium uppercase tracking-wider text-terracotta">{p.category}</span>}
      {p.publishedAt && <span>{fmtDate(p.publishedAt)}</span>}
      <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{p.readMinutes || 1} min read</span>
    </p>
  );
}

export function PostCard({ p }: { p: Post }) {
  return (
    <Link to={`/blog/${p.slug}`} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-beige bg-white transition hover:-translate-y-1 hover:shadow-lg">
      <SmartImage src={mediaUrl(p.coverImage) || '/eco-planner.jpg'} alt={p.coverAlt || p.title} className="aspect-[16/10]" imgClassName="group-hover:scale-[1.04]" />
      <div className="flex flex-1 flex-col p-6">
        <Meta p={p} />
        <h3 className="mt-2.5 line-clamp-2 text-[1.2rem] leading-snug transition group-hover:text-terracotta">{p.title}</h3>
        <p className="mt-2.5 line-clamp-3 text-[14.5px] leading-relaxed text-ink/65">{p.excerpt}</p>
        <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-[14px] font-medium text-forest">Read more <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span>
      </div>
    </Link>
  );
}
