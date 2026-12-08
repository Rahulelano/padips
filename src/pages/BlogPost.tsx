import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Facebook, Link2, Linkedin, Twitter } from 'lucide-react';
import { Page } from '../components/layout/Layout';
import { Breadcrumb, SmartImage, WhatsAppIcon } from '../components/ui/Primitives';
import { api, ApiError, mediaUrl } from '../lib/api';
import { renderMarkdown } from '../lib/markdown';
import type { Post } from '../lib/types';
import { SITE } from '../data/site';
import NotFound from './NotFound';
import { Meta, PostCard } from './Blog';

export default function BlogPost() {
  const { slug = '' } = useParams();
  const [post, setPost] = useState<Post | null>(null);
  const [related, setRelated] = useState<Post[]>([]);
  const [state, setState] = useState<'loading' | 'ok' | 'missing' | 'error'>('loading');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setState('loading');
    api<{ post: Post; related: Post[] }>(`/api/posts/slug/${encodeURIComponent(slug)}`)
      .then((r) => {
        setPost(r.post);
        setRelated(r.related);
        setState('ok');
      })
      .catch((e) => setState(e instanceof ApiError && e.status === 404 ? 'missing' : 'error'));
  }, [slug]);

  const html = useMemo(() => (post ? renderMarkdown(post.content || '') : ''), [post]);

  if (state === 'missing') return <NotFound />;
  if (state !== 'ok' || !post)
    return (
      <Page title="Blog">
        <div className="container-x py-24 text-center text-ink/60">
          {state === 'error' ? 'This article could not be loaded right now. Please try again shortly.' : <div className="mx-auto h-96 max-w-3xl animate-pulse rounded-3xl bg-beige/50" />}
        </div>
      </Page>
    );

  const url = `${SITE.url}/blog/${post.slug}`;
  const seoTitle = post.seo?.title || post.title;
  const seoDesc = post.seo?.description || post.excerpt;
  const image = mediaUrl(post.seo?.ogImage || post.coverImage);
  const abs = (u: string) => (u && !/^https?:/.test(u) ? `${SITE.url}${u}` : u);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: seoTitle,
    description: seoDesc,
    image: image ? [abs(image)] : undefined,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt || post.publishedAt,
    author: { '@type': 'Organization', name: post.author || SITE.brand },
    publisher: { '@type': 'Organization', name: SITE.brand, logo: { '@type': 'ImageObject', url: `${SITE.url}/logo-padips.png` } },
    mainEntityOfPage: url,
    keywords: post.seo?.keywords?.join(', ') || post.tags.join(', ') || undefined,
  };
  const share = encodeURIComponent(url);
  const text = encodeURIComponent(post.title);

  return (
    <Page title={seoTitle} rawTitle={!!post.seo?.title} description={seoDesc} image={image || undefined} type="article" noindex={post.seo?.noindex} canonical={post.seo?.canonical || undefined} jsonLd={jsonLd}>
      <article>
        <header className="bg-cream pb-10 pt-10 sm:pb-14 sm:pt-14">
          <div className="container-x max-w-4xl">
            <Breadcrumb items={[{ label: 'Blog', to: '/blog' }, { label: post.title }]} />
            <div className="mt-7"><Meta p={post} /></div>
            <h1 className="mt-4 text-[2.1rem] leading-[1.15] sm:text-[2.9rem]">{post.title}</h1>
            {post.excerpt && <p className="lead mt-5">{post.excerpt}</p>}
            <p className="mt-6 text-[14px] text-ink/60">By <span className="font-medium text-ink">{post.author || SITE.brand}</span></p>
          </div>
        </header>

        {post.coverImage && (
          <div className="container-x max-w-5xl -mb-2 pt-8">
            <SmartImage src={mediaUrl(post.coverImage)} alt={post.coverAlt || post.title} eager className="aspect-[16/9] rounded-3xl" />
          </div>
        )}

        <div className="container-x max-w-3xl py-12 sm:py-16">
          <div className="prose-blog" dangerouslySetInnerHTML={{ __html: html }} />

          {post.tags.length > 0 && (
            <div className="mt-12 flex flex-wrap gap-2">
              {post.tags.map((t) => (
                <Link key={t} to={`/blog?tag=${encodeURIComponent(t)}`} className="chip border border-beige bg-ivory px-3.5 py-1.5 text-ink/70 hover:border-forest">#{t}</Link>
              ))}
            </div>
          )}

          <div className="mt-10 flex flex-wrap items-center gap-3 border-t border-beige pt-8">
            <span className="mr-1 text-[14px] font-medium text-ink/70">Share</span>
            {[
              { label: 'WhatsApp', href: `https://wa.me/?text=${text}%20${share}`, icon: <WhatsAppIcon className="h-4 w-4" /> },
              { label: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${share}`, icon: <Facebook className="h-4 w-4" /> },
              { label: 'LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${share}`, icon: <Linkedin className="h-4 w-4" /> },
              { label: 'X', href: `https://twitter.com/intent/tweet?url=${share}&text=${text}`, icon: <Twitter className="h-4 w-4" /> },
            ].map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={`Share on ${s.label}`} title={s.label} className="grid h-10 w-10 place-items-center rounded-full border border-beige text-forest transition hover:border-forest hover:bg-forest hover:text-cream">{s.icon}</a>
            ))}
            <button
              type="button"
              onClick={() => navigator.clipboard?.writeText(url).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1800); })}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-beige px-4 text-[13px] text-forest transition hover:border-forest"
            >
              <Link2 className="h-4 w-4" /> {copied ? 'Copied!' : 'Copy link'}
            </button>
          </div>

          <Link to="/blog" className="mt-10 inline-flex items-center gap-2 font-medium text-forest hover:text-terracotta"><ArrowLeft className="h-4 w-4" /> All articles</Link>
        </div>
      </article>

      {related.length > 0 && (
        <section className="bg-cream py-14 sm:py-20">
          <div className="container-x">
            <h2 className="h-section">Keep reading</h2>
            <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => <PostCard key={p._id} p={{ ...p, tags: p.tags ?? [] }} />)}
            </div>
          </div>
        </section>
      )}
    </Page>
  );
}
