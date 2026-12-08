import { Link, NavLink } from 'react-router-dom';
import { FileText, Mail } from 'lucide-react';
import { Page } from '../components/layout/Layout';
import { PageHero } from '../components/ui/PageHero';
import { Reveal } from '../components/ui/Primitives';
import { POLICIES } from '../data/legal';
import { SITE } from '../data/site';

const ORDER = ['privacy-policy', 'terms', 'shipping-policy', 'return-policy'];

export default function Legal({ slug }: { slug: keyof typeof POLICIES }) {
  const p = POLICIES[slug];
  const id = (h: string) => h.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  return (
    <Page title={p.title}>
      <PageHero eyebrow="Policies" title={p.title} copy={p.intro} crumbs={[{ label: p.title }]} />
      <section className="bg-ivory py-14 sm:py-20">
        <div className="container-x grid gap-12 lg:grid-cols-[260px_1fr]">
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <p className="text-[11px] text-earth">All policies</p>
            <ul className="mt-4 flex flex-wrap gap-2 lg:flex-col lg:gap-1">
              {ORDER.map((s) => (
                <li key={s}>
                  <NavLink to={`/${s}`} className={({ isActive }) => `flex items-center gap-2 rounded-full px-4 py-2 text-[14px] transition ${isActive ? 'bg-forest text-cream' : 'bg-cream text-forest hover:bg-beige lg:bg-transparent'}`}>
                    <FileText className="h-4 w-4" /> {POLICIES[s].title}
                  </NavLink>
                </li>
              ))}
            </ul>
            <div className="mt-8 hidden border-t border-beige pt-6 lg:block">
              <p className="text-[11px] text-earth">On this page</p>
              <ul className="mt-3 space-y-2 text-[13.5px]">
                {p.sections.map((s) => (
                  <li key={s.h}><a href={`#${id(s.h)}`} className="text-ink/65 hover:text-terracotta">{s.h}</a></li>
                ))}
              </ul>
            </div>
          </aside>
          <Reveal>
            <article className="prose-legal max-w-3xl [&_a]:text-terracotta [&_a]:underline">
              <p className="!text-[12px] !text-earth">Template policy · to be reviewed before launch</p>
              {p.sections.map((s) => (
                <section key={s.h} id={id(s.h)} className="scroll-mt-28 lg:scroll-mt-40">
                  <h2>{s.h}</h2>
                  {s.body}
                </section>
              ))}
              <div className="paper mt-14 flex flex-col gap-4 rounded-2xl p-7 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-serif text-2xl text-forest">Still have questions?</p>
                  <p className="!text-[14px]">Our team is happy to help.</p>
                </div>
                <div className="flex flex-wrap gap-3 [&_a]:!no-underline">
                  <Link to="/faq" className="btn-outline !text-forest">Read FAQ</Link>
                  <a href={`mailto:${SITE.email}`} className="btn-primary !text-cream"><Mail className="h-4 w-4" /> Email us</a>
                </div>
              </div>
            </article>
          </Reveal>
        </div>
      </section>
    </Page>
  );
}
