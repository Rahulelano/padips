import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Search, SlidersHorizontal, X } from 'lucide-react';
import { Page } from '../components/layout/Layout';
import { PageHero } from '../components/ui/PageHero';
import { ProductCard } from '../components/ui/ProductCard';
import { DemoNote, Reveal, SmartImage } from '../components/ui/Primitives';

import { CATEGORIES, PRODUCTS, categoryBySlug, finalPrice, type CategorySlug } from '../data/products';
import { img } from '../data/images';
import { formatINR } from '../data/site';

type Sort = 'popular' | 'price-asc' | 'price-desc' | 'newest';
const SORTS: { v: Sort; label: string }[] = [
  { v: 'popular', label: 'Popularity' },
  { v: 'newest', label: 'Newest arrivals' },
  { v: 'price-asc', label: 'Price: low to high' },
  { v: 'price-desc', label: 'Price: high to low' },
];
const PRICE_BUCKETS = [
  { id: 'u300', label: 'Under ₹300', test: (n: number) => n < 300 },
  { id: '300-800', label: '₹300 – ₹800', test: (n: number) => n >= 300 && n <= 800 },
  { id: '800-1500', label: '₹800 – ₹1,500', test: (n: number) => n > 800 && n <= 1500 },
  { id: 'o1500', label: 'Above ₹1,500', test: (n: number) => n > 1500 },
];

const STORIES: Record<string, { eyebrow: string; title: string; copy: string; image: string; to: string; cta: string }> = {
  'planners-calendars': {
    eyebrow: 'Why undated?',
    title: 'Begin whenever you’re ready.',
    copy: 'Our planners are undated so you can start in any month — and no page is ever left unused. A small design choice that reduces waste and fits real life.',
    image: img('journalWriting', 1200),
    to: '/sustainability',
    cta: 'Our design approach',
  },
  'pens-pencils': {
    eyebrow: 'Material story',
    title: 'Yesterday’s newspaper, today’s pencil.',
    copy: 'Rolled recycled newspaper replaces the wooden body of our pencils, while kraft paper barrels reduce plastic in our pens — familiar tools, rethought.',
    image: img('pastelPencils', 1200),
    to: '/sustainability',
    cta: 'Discover our materials',
  },
  'eco-accessories': {
    eyebrow: 'Areca palm innovation',
    title: 'From fallen sheath to everyday bag.',
    copy: 'Our Areca leather is crafted using naturally fallen Areca palm sheaths — a distinctive alternative to conventional synthetic leather with a character all its own.',
    image: img('workBag', 1200),
    to: '/sustainability',
    cta: 'How Areca leather is made',
  },
};

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="border-b border-beige py-6 first:pt-0">
      <legend className="mb-4 text-[11px] font-medium text-forest">{title}</legend>
      <div className="space-y-2.5">{children}</div>
    </fieldset>
  );
}

function Check({ checked, onChange, label, count }: { checked: boolean; onChange: () => void; label: string; count?: number }) {
  return (
    <label className="group flex cursor-pointer items-center justify-between gap-3 text-[14px] text-ink/80">
      <span className="flex items-center gap-3">
        <input type="checkbox" checked={checked} onChange={onChange} className="peer sr-only" />
        <span className="grid h-[18px] w-[18px] place-items-center rounded-md border border-earth/40 bg-ivory transition peer-checked:border-forest peer-checked:bg-forest peer-focus-visible:ring-2 peer-focus-visible:ring-terracotta">
          <svg viewBox="0 0 12 12" className={`h-2.5 w-2.5 text-cream ${checked ? 'opacity-100' : 'opacity-0'}`}><path d="M2 6.5 5 9l5-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        </span>
        <span className="transition group-hover:text-forest">{label}</span>
      </span>
      {count !== undefined && <span className="text-[12px] text-ink/40">{count}</span>}
    </label>
  );
}

export default function Shop({ categorySlug }: { categorySlug?: CategorySlug }) {
  const [params, setParams] = useSearchParams();
  const cat = categorySlug ? categoryBySlug(categorySlug) : undefined;
  const urlCat = params.get('category');
  const q = params.get('q') ?? '';

  const [cats, setCats] = useState<string[]>(urlCat ? [urlCat] : []);
  const [types, setTypes] = useState<string[]>([]);
  const [prices, setPrices] = useState<string[]>([]);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState<Sort>('popular');
  const [drawer, setDrawer] = useState(false);

  // keep category filter in sync with the URL (e.g. "Gift Collections" link)
  const [lastUrlCat, setLastUrlCat] = useState(urlCat);
  if (urlCat !== lastUrlCat) {
    setLastUrlCat(urlCat);
    setCats(urlCat ? [urlCat] : []);
  }

  const base = useMemo(() => (cat ? PRODUCTS.filter((p) => p.category === cat.slug) : PRODUCTS), [cat]);
  const allTypes = useMemo(() => Array.from(new Set(base.map((p) => p.type))), [base]);

  const results = useMemo(() => {
    const t = q.trim().toLowerCase();
    const list = base.filter((p) => {
      if (t && !`${p.name} ${p.type} ${p.short} ${p.materials.join(' ')}`.toLowerCase().includes(t)) return false;
      if (!cat && cats.length && !cats.includes(p.category)) return false;
      if (types.length && !types.includes(p.type)) return false;
      if (prices.length && (p.quote || !PRICE_BUCKETS.filter((b) => prices.includes(b.id)).some((b) => b.test(finalPrice(p))))) return false;
      if (inStockOnly && !p.inStock) return false;
      return true;
    });
    const sorted = [...list];
    if (sort === 'popular') sorted.sort((a, b) => b.popularity - a.popularity);
    if (sort === 'newest') sorted.sort((a, b) => b.addedOn.localeCompare(a.addedOn));
    if (sort === 'price-asc') sorted.sort((a, b) => finalPrice(a) - finalPrice(b));
    if (sort === 'price-desc') sorted.sort((a, b) => finalPrice(b) - finalPrice(a));
    return sorted;
  }, [base, q, cat, cats, types, prices, inStockOnly, sort]);

  const toggle = (arr: string[], set: (v: string[]) => void, v: string) => set(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  const setQ = (v: string) => {
    const next = new URLSearchParams(params);
    if (v) next.set('q', v);
    else next.delete('q');
    setParams(next, { replace: true });
  };
  const clearAll = () => {
    setCats([]);
    setTypes([]);
    setPrices([]);
    setInStockOnly(false);
    setQ('');
    if (urlCat) setParams({}, { replace: true });
  };
  const activeCount = cats.length + types.length + prices.length + (inStockOnly ? 1 : 0) + (q ? 1 : 0);

  const filters = (
    <div>
      <div className="relative mb-6">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products" aria-label="Search products" className="input !rounded-full !py-2.5 pl-11" />
      </div>
      {!cat && (
        <FilterGroup title="Category">
          {CATEGORIES.map((c) => (
            <Check key={c.slug} label={c.title} checked={cats.includes(c.slug)} onChange={() => toggle(cats, setCats, c.slug)} count={PRODUCTS.filter((p) => p.category === c.slug).length} />
          ))}
        </FilterGroup>
      )}
      <FilterGroup title="Product type">
        {allTypes.map((t) => (
          <Check key={t} label={t} checked={types.includes(t)} onChange={() => toggle(types, setTypes, t)} count={base.filter((p) => p.type === t).length} />
        ))}
      </FilterGroup>
      <FilterGroup title="Price range">
        {PRICE_BUCKETS.map((b) => (
          <Check key={b.id} label={b.label} checked={prices.includes(b.id)} onChange={() => toggle(prices, setPrices, b.id)} count={base.filter((p) => !p.quote && b.test(finalPrice(p))).length} />
        ))}
      </FilterGroup>
      <FilterGroup title="Availability">
        <Check label="In stock only" checked={inStockOnly} onChange={() => setInStockOnly((v) => !v)} />
      </FilterGroup>
      {activeCount > 0 && (
        <button type="button" onClick={clearAll} className="mt-6 text-[12px] text-terracotta underline-offset-4 hover:underline">Clear all filters</button>
      )}
    </div>
  );

  const story = cat ? STORIES[cat.slug] : undefined;
  const heroCat = cat;

  return (
    <Page title={cat?.title ?? 'Shop All'}>
      <PageHero
        eyebrow={heroCat ? 'Collection' : 'Shop all'}
        title={
          heroCat ? (
            heroCat.title
          ) : (
            <>
              Shop all products
            </>
          )
        }
        copy={heroCat?.intro ?? 'Notebooks, planners, pens and pencils, recycled copier paper, stationery kits, eco-friendly accessories and corporate gift sets.'}
        image={heroCat?.heroImage ?? img('stationeryFlat', 1800)}
        crumbs={heroCat ? [{ label: 'Shop', to: '/shop' }, { label: heroCat.title }] : [{ label: 'Shop' }]}
      >
        {!cat && (
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <Link key={c.slug} to={c.path} className="rounded-full border border-forest/20 bg-ivory/70 px-4 py-2 text-[13px] text-forest transition hover:border-forest hover:bg-forest hover:text-cream">{c.title}</Link>
            ))}
          </div>
        )}
      </PageHero>

      <section className="bg-ivory py-12 sm:py-16">
        <div className="container-x grid gap-10 lg:grid-cols-[250px_1fr] lg:gap-14">
          <aside className="hidden lg:block" aria-label="Product filters">
            <div className="sticky top-28">{filters}</div>
          </aside>

          <div>
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-beige pb-5">
              <p className="text-[14px] text-ink/70" aria-live="polite">
                Showing <b className="text-forest">{results.length}</b> {results.length === 1 ? 'product' : 'products'}
                {q && <> for “<span className="text-forest">{q}</span>”</>}
              </p>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => setDrawer(true)} className="flex h-11 items-center gap-2 rounded-full border border-beige px-5 text-[13px] text-forest lg:hidden">
                  <SlidersHorizontal className="h-4 w-4" /> Filters {activeCount > 0 && <span className="grid h-5 w-5 place-items-center rounded-full bg-terracotta text-[10px] text-ivory">{activeCount}</span>}
                </button>
                <label className="sr-only" htmlFor="sort">Sort by</label>
                <select id="sort" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="h-11 cursor-pointer rounded-full border border-beige bg-ivory px-4 pr-9 text-[13px] text-forest focus:outline-none focus:ring-4 focus:ring-sage/25">
                  {SORTS.map((s) => (
                    <option key={s.v} value={s.v}>Sort: {s.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {activeCount > 0 && (
              <div className="-mt-3 mb-8 flex flex-wrap gap-2">
                {q && <button type="button" onClick={() => setQ('')} className="flex items-center gap-1.5 rounded-full bg-cream px-3 py-1.5 text-[12px] text-forest">“{q}” <X className="h-3 w-3" /></button>}
                {cats.map((c) => <button key={c} type="button" onClick={() => toggle(cats, setCats, c)} className="flex items-center gap-1.5 rounded-full bg-cream px-3 py-1.5 text-[12px] text-forest">{categoryBySlug(c)?.title} <X className="h-3 w-3" /></button>)}
                {types.map((t) => <button key={t} type="button" onClick={() => toggle(types, setTypes, t)} className="flex items-center gap-1.5 rounded-full bg-cream px-3 py-1.5 text-[12px] text-forest">{t} <X className="h-3 w-3" /></button>)}
                {prices.map((p) => <button key={p} type="button" onClick={() => toggle(prices, setPrices, p)} className="flex items-center gap-1.5 rounded-full bg-cream px-3 py-1.5 text-[12px] text-forest">{PRICE_BUCKETS.find((b) => b.id === p)?.label} <X className="h-3 w-3" /></button>)}
                {inStockOnly && <button type="button" onClick={() => setInStockOnly(false)} className="flex items-center gap-1.5 rounded-full bg-cream px-3 py-1.5 text-[12px] text-forest">In stock <X className="h-3 w-3" /></button>}
              </div>
            )}

            {results.length === 0 ? (
              <div className="paper flex flex-col items-center rounded-2xl px-6 py-20 text-center">
                <h2 className="mt-4 text-2xl">Nothing matches just yet</h2>
                <p className="mt-2 max-w-sm text-ink/65">Try removing a filter or searching for something else — “journal”, “pencil” or “bag”.</p>
                <button type="button" onClick={clearAll} className="btn-primary mt-7">Clear filters</button>
              </div>
            ) : (
              <motion.div layout className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 xl:grid-cols-3">
                <AnimatePresence mode="popLayout">
                  {results.map((p, i) => (
                    <motion.div key={p.id} layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.45 }}>
                      <ProductCard product={p} priority={i < 6} />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
            <DemoNote className="mt-10 text-center" />
            <p className="mt-1 text-center text-[11px] text-ink/45">Price filters use current demo prices ({formatINR(99)} – {formatINR(3499)}).</p>
          </div>
        </div>
      </section>

      {story && (
        <section className="paper relative overflow-hidden py-20">
          <div className="container-x grid items-center gap-12 lg:grid-cols-2">
            <Reveal>
              <SmartImage src={story.image} alt="" className="aspect-[16/11] rounded-2xl shadow-soft" />
            </Reveal>
            <div>
              <Reveal><p className="eyebrow">{story.eyebrow}</p></Reveal>
              <Reveal delay={0.1}><h2 className="h-section mt-4">{story.title}</h2></Reveal>
              <Reveal delay={0.2}><p className="lead mt-5 max-w-lg">{story.copy}</p></Reveal>
              <Reveal delay={0.3}><Link to={story.to} className="btn-primary mt-8">{story.cta} <ArrowRight className="h-4 w-4" /></Link></Reveal>
            </div>
          </div>
        </section>
      )}

      {cat && (
        <section className="bg-ivory py-16">
          <div className="container-x">
            <p className="eyebrow text-center">Explore more collections</p>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {CATEGORIES.filter((c) => c.slug !== cat.slug).map((c) => (
                <Link key={c.slug} to={c.path} className="group relative flex h-44 items-end overflow-hidden rounded-2xl p-6">
                  <img src={c.image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-1000 group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-forest/85 to-forest/10" />
                  <span className="relative flex w-full items-center justify-between font-serif text-2xl text-cream">{c.title}<ArrowRight className="h-5 w-5 transition group-hover:translate-x-1" /></span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Mobile filter drawer */}
      <AnimatePresence>
        {drawer && (
          <>
            <motion.div className="fixed inset-0 z-50 bg-forest/40 backdrop-blur-sm lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDrawer(false)} />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Filters"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'tween', duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="paper-ivory fixed inset-x-0 bottom-0 z-50 flex max-h-[88vh] flex-col lg:hidden"
            >
              <div className="flex items-center justify-between border-b border-beige px-6 py-5">
                <h2 className="text-2xl">Filters</h2>
                <button type="button" onClick={() => setDrawer(false)} aria-label="Close filters" className="grid h-10 w-10 place-items-center rounded-full bg-cream text-forest"><X className="h-5 w-5" /></button>
              </div>
              <div className="flex-1 overflow-y-auto px-6 py-6">{filters}</div>
              <div className="border-t border-beige p-4">
                <button type="button" onClick={() => setDrawer(false)} className="btn-primary w-full">Show {results.length} products</button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </Page>
  );
}
