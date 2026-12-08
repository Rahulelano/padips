import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus, Search } from 'lucide-react';
import { Page } from '../components/layout/Layout';
import { PageHero } from '../components/ui/PageHero';
import { Reveal, WhatsAppIcon } from '../components/ui/Primitives';

import { FAQS } from '../data/content';
import { SITE, whatsappLink } from '../data/site';

export default function FAQ() {
  const [open, setOpen] = useState<string | null>(FAQS[0].items[0].q);
  const [q, setQ] = useState('');
  const [group, setGroup] = useState<string>('All');

  const groups = useMemo(() => {
    const t = q.trim().toLowerCase();
    return FAQS.filter((g) => group === 'All' || g.group === group)
      .map((g) => ({ ...g, items: g.items.filter((i) => !t || `${i.q} ${i.a}`.toLowerCase().includes(t)) }))
      .filter((g) => g.items.length);
  }, [q, group]);

  return (
    <Page title="FAQ">
      <PageHero eyebrow="Help centre" title={<>Frequently asked <em className="text-terracotta">questions</em></>} copy="Everything you need to know about our products, orders, shipping and corporate gifting." crumbs={[{ label: 'FAQ' }]}>
        <div className="relative mx-auto max-w-md">
          <Search className="pointer-events-none absolute left-5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search questions…" aria-label="Search FAQs" className="input !rounded-full !py-3.5 pl-12" />
        </div>
      </PageHero>

      <section className="bg-ivory py-14 sm:py-20">
        <div className="container-x max-w-4xl">
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-2">
            {['All', ...FAQS.map((g) => g.group)].map((g) => (
              <button key={g} type="button" onClick={() => setGroup(g)} aria-pressed={group === g} className={`shrink-0 rounded-full px-5 py-2.5 text-[13px] transition ${group === g ? 'bg-forest text-cream' : 'bg-cream text-forest hover:bg-beige'}`}>{g}</button>
            ))}
          </div>

          {groups.length === 0 && <p className="mt-12 text-center text-ink/60">No questions match “{q}”. Try another word or <Link to="/contact" className="text-terracotta underline">contact us</Link>.</p>}

          {groups.map((g) => (
            <Reveal key={g.group} className="mt-12">
              <h2 className="text-2xl">{g.group}</h2>
              <ul className="mt-5 divide-y divide-beige border-y border-beige">
                {g.items.map((it) => {
                  const isOpen = open === it.q;
                  return (
                    <li key={it.q}>
                      <button type="button" onClick={() => setOpen(isOpen ? null : it.q)} aria-expanded={isOpen} className="flex w-full items-center justify-between gap-6 py-5 text-left">
                        <span className="font-serif text-xl text-forest sm:text-[1.4rem]">{it.q}</span>
                        <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border transition duration-300 ${isOpen ? 'rotate-45 border-terracotta bg-terracotta text-ivory' : 'border-beige text-forest'}`}><Plus className="h-4 w-4" /></span>
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
                            <p className="max-w-2xl pb-6 text-[15px] leading-relaxed text-ink/75">{it.a}</p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </li>
                  );
                })}
              </ul>
            </Reveal>
          ))}

          <Reveal className="mt-16">
            <div className="relative overflow-hidden rounded-2xl bg-forest p-8 text-cream sm:p-12">
              <h2 className="text-2xl !text-cream sm:text-[1.75rem]">Didn’t find your answer?</h2>
              <p className="mt-2 max-w-md text-cream/75">Our team is a message away.</p>
              <div className="relative mt-7 flex flex-wrap gap-3">
                <Link to="/contact" className="btn-cream">Contact us</Link>
                {SITE.whatsapp && <a href={whatsappLink('Hi PADIPS, I have a question.')} target="_blank" rel="noreferrer" className="btn-ghost-light"><WhatsAppIcon className="h-4 w-4" /> WhatsApp</a>}
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </Page>
  );
}
