import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight, ChevronLeft, ChevronRight, FileText, Gift, GraduationCap, Leaf, Newspaper, Package, PenLine, Recycle, Sprout, Users,
} from 'lucide-react';
import { Page } from '../components/layout/Layout';
import { DemoNote, Reveal, SmartImage } from '../components/ui/Primitives';
import { ProductCard } from '../components/ui/ProductCard';
import { CATEGORIES, PRODUCTS, productBySlug, quoteLink, type Product } from '../data/products';
import { img, type ImgKey } from '../data/images';
import { SITE } from '../data/site';

const ease = [0.22, 1, 0.36, 1] as const;

/* ---------------- Hero (Demo 5 look, Demo 3 actions) ----------------
 * One fixed headline (client brief: "Write your story, choose a greener future.")
 * over slowly rotating lifestyle photography, with Demo 3's two buttons. */
type Slide = { image: ImgKey; label: string; imgAlt: string };


const SLIDES: Slide[] = [
  { image: 'heroWriting', label: 'Journals & writing', imgAlt: 'Hands writing in a journal on a wooden desk' },
  { image: 'leatherBag', label: 'Areca Leather Laptop Bag', imgAlt: 'Areca leather laptop bag' },
  { image: 'journalLeaves', label: 'Recycled paper journals', imgAlt: 'Journal with leaves on a desk' },
  { image: 'giftBlack', label: 'Corporate gifting', imgAlt: 'Wrapped gift boxes' },
];
const SLIDE_MS = 6500;

function Hero() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const touchX = useRef<number | null>(null);
  const go = useCallback((n: number) => setI((n + SLIDES.length) % SLIDES.length), []);

  useEffect(() => {
    if (paused || reduce) return;
    const t = setTimeout(() => go(i + 1), SLIDE_MS);
    return () => clearTimeout(t);
  }, [i, paused, reduce, go]);

  useEffect(() => {
    SLIDES.forEach((sl) => {
      const im = new Image();
      im.src = img(sl.image, 2000);
    });
  }, []);

  const s = SLIDES[i];
  const up = (d: number) => ({
    initial: { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.8, delay: d, ease },
  });

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured"
      className="relative isolate flex min-h-[calc(100svh-108px)] overflow-hidden bg-beige sm:block sm:h-[calc(100svh-108px)] sm:max-h-[820px] sm:min-h-[540px] lg:h-[calc(100svh-168px)]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50) go(dx < 0 ? i + 1 : i - 1);
        touchX.current = null;
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(i + 1);
        if (e.key === 'ArrowLeft') go(i - 1);
      }}
    >
      <AnimatePresence initial={false}>
        <motion.div key={s.image} className="absolute inset-0 -z-10" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.1, ease: 'easeInOut' }}>
          <motion.img
            src={img(s.image, 2000)}
            alt={s.imgAlt}
            className="h-full w-full object-cover"
            initial={{ scale: reduce ? 1 : 1.06 }}
            animate={{ scale: 1 }}
            transition={{ duration: SLIDE_MS / 1000 + 1, ease: 'linear' }}
          />
        </motion.div>
      </AnimatePresence>
      {/* Warm, neutral overlay (not dark green) so text stays readable on every photo */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#1f1a14]/75 via-[#1f1a14]/40 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-[#1f1a14]/45 to-transparent" />
      <div className="absolute inset-0 -z-10 bg-[#1f1a14]/35 sm:hidden" />

      <div className="container-x flex w-full items-center pb-24 pt-10 sm:h-full sm:pb-16 sm:pt-6">
        <div className="w-full max-w-2xl text-cream">
          <motion.p {...up(0.1)} className="eyebrow !text-beige">PADIPS · Since {SITE.established}</motion.p>
          <motion.h1 {...up(0.2)} className="mt-4 text-[clamp(1.9rem,9.6vw,2.4rem)] font-semibold leading-[1.06] !text-cream sm:text-[3.4rem] lg:text-[4rem] [@media(max-height:700px)]:lg:text-[3.2rem]">
            {SITE.heroTitle} <span className="block text-beige">{SITE.heroAccent}</span>
          </motion.h1>
          <motion.p {...up(0.32)} className="mt-5 max-w-md sm:mt-6 text-[15px] leading-relaxed text-cream/85 sm:text-[17px]">{SITE.heroCopy}</motion.p>
          <motion.div {...up(0.44)} className="mt-8 grid sm:mt-10 grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:flex sm:flex-wrap">
            <Link to="/shop" className="btn-cream group whitespace-nowrap">
              Shop Now <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </Link>
            <Link to="/corporate-solutions" className="btn-ghost-light whitespace-nowrap">Corporate Solutions</Link>
          </motion.div>
        </div>
      </div>

      <div className="container-x absolute inset-x-0 bottom-6 flex items-center justify-between gap-4 sm:bottom-10">
        <div className="flex items-center gap-2" role="tablist" aria-label="Choose image">
          {SLIDES.map((sl, n) => (
            <button
              key={sl.image}
              type="button"
              role="tab"
              aria-selected={n === i}
              aria-label={`Image ${n + 1}: ${sl.label}`}
              onClick={() => go(n)}
              className={`relative h-1.5 overflow-hidden rounded-full bg-cream/30 transition-all duration-500 ${n === i ? 'w-12' : 'w-6 hover:bg-cream/50'}`}
            >
              {n === i && (
                <motion.span
                  key={`${i}-${paused}`}
                  className="absolute inset-y-0 left-0 rounded-full bg-cream"
                  initial={{ width: paused || reduce ? '100%' : '0%' }}
                  animate={{ width: '100%' }}
                  transition={{ duration: paused || reduce ? 0 : SLIDE_MS / 1000, ease: 'linear' }}
                />
              )}
            </button>
          ))}
          <span className="ml-3 hidden text-[13px] text-cream/75 sm:inline">{s.label}</span>
        </div>
        <div className="hidden gap-2 sm:flex">
          <button type="button" onClick={() => go(i - 1)} aria-label="Previous image" className="grid h-11 w-11 place-items-center rounded-full border border-cream/30 text-cream transition hover:bg-cream hover:text-forest">
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button type="button" onClick={() => go(i + 1)} aria-label="Next image" className="grid h-11 w-11 place-items-center rounded-full border border-cream/30 text-cream transition hover:bg-cream hover:text-forest">
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Section heading row ---------------- */
function Heading({ eyebrow, title, copy, link }: { eyebrow?: string; title: string; copy?: string; link?: { label: string; to: string } }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
        <h2 className="h-section">{title}</h2>
        {copy && <p className="mt-3 max-w-xl text-[15.5px] leading-relaxed text-ink/65">{copy}</p>}
      </div>
      {link && (
        <Link to={link.to} className="link-u shrink-0 text-[14.5px] font-medium">
          {link.label} <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}

/* ---------------- Shop by category (all 7 categories) ---------------- */
function Categories() {
  return (
    <section className="bg-ivory pt-14 sm:pt-20 lg:pt-24">
      <div className="container-x">
        <Heading title="Shop by category" link={{ label: 'Shop all', to: '/shop' }} />
        <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-4">
          {CATEGORIES.map((c, n) => (
            <Reveal key={c.slug} delay={(n % 4) * 0.05}>
              <Link to={c.path} className="group relative block aspect-[4/5] overflow-hidden rounded-2xl bg-beige sm:aspect-square">
                <img src={c.image} alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-forest-900/80 via-forest-900/20 to-transparent" />
                <div className="absolute inset-x-4 bottom-4 text-cream sm:inset-x-5 sm:bottom-5">
                  <span className="flex items-center justify-between gap-2 text-[15px] font-semibold leading-tight lg:text-[18px]">
                    {c.name}
                    <ArrowRight className="h-4 w-4 shrink-0 transition group-hover:translate-x-1" />
                  </span>
                  <span className="mt-1 hidden text-[13px] text-cream/75 lg:block">{c.short}</span>
                </div>
              </Link>
            </Reveal>
          ))}
          <Reveal delay={0.15}>
            <Link to="/shop" className="group flex aspect-[4/5] h-full flex-col justify-between rounded-2xl border border-beige bg-cream p-5 transition hover:border-forest/30 sm:aspect-square sm:p-6">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-ivory text-forest"><Leaf className="h-5 w-5" /></span>
              <span>
                <span className="block text-[16px] font-semibold text-forest lg:text-[20px]">Shop all products</span>
                <span className="mt-1 inline-flex items-center gap-1.5 text-[13.5px] text-ink/65">Browse the full range <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span>
              </span>
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Featured products (Demo 5 cards + filter tabs) ---------------- */
const FEATURED = [
  'monthly-planner', 'sustainable-a5-journal', 'newspaper-hb-pencils', 'recycled-a4-copier-paper',
  'sustainable-stationery-combo', 'areca-leather-laptop-bag', 'kraft-paper-pen', 'employee-welcome-kit',
];

function Featured() {
  const [tab, setTab] = useState('all');
  const featured = FEATURED.map(productBySlug).filter((p): p is Product => !!p);
  const tabs = [{ slug: 'all', name: 'All' }, ...CATEGORIES.filter((c) => PRODUCTS.some((p) => p.category === c.slug))];
  const products = tab === 'all' ? featured : PRODUCTS.filter((p) => p.category === tab).slice(0, 8);

  return (
    <section className="bg-ivory py-14 sm:py-20 lg:py-24">
      <div className="container-x">
        <Heading title="Featured products" copy="Everyday favourites for home, school and office." link={{ label: 'View all', to: '/shop' }} />
        <div role="tablist" aria-label="Filter products" className="no-scrollbar -mx-4 mt-6 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
          {tabs.map((t) => (
            <button
              key={t.slug}
              type="button"
              role="tab"
              aria-selected={tab === t.slug}
              onClick={() => setTab(t.slug)}
              className={`shrink-0 rounded-full border px-4 py-2 text-[14px] transition ${tab === t.slug ? 'border-forest bg-forest text-cream' : 'border-beige bg-white text-ink/75 hover:border-forest/40'}`}
            >
              {t.name}
            </button>
          ))}
        </div>
        <motion.div layout className="mt-8 grid grid-cols-2 items-stretch gap-x-3 gap-y-8 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {products.map((p) => (
              <motion.div key={p.id} className="h-full" layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.35 }}>
                <ProductCard product={p} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
        <DemoNote className="mt-10 text-center" />
      </div>
    </section>
  );
}

/* ---------------- Corporate Solutions ---------------- */
function Corporate() {
  const items = [
    { Icon: Gift, title: 'Corporate gifting', copy: 'Curated, sustainable gift sets for clients, teams and occasions.' },
    { Icon: PenLine, title: 'Customised stationery', copy: 'Notebooks, planners and pens with your logo and colours.' },
    { Icon: Users, title: 'Employee welcome kits', copy: 'Thoughtful onboarding kits for every new joiner.' },
    { Icon: FileText, title: 'Recycled copier paper', copy: 'A4 copier paper for regular office supply.' },
  ];
  return (
    <section className="bg-cream py-14 sm:py-20 lg:py-24">
      <div className="container-x">
        <div className="grid items-end gap-6 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <div>
            <p className="eyebrow mb-3">For business</p>
            <h2 className="h-section">Corporate Solutions</h2>
            <p className="mt-3 max-w-xl text-[16px] leading-relaxed text-ink/70">Sustainable alternatives to conventional promotional products and office supplies. Tell us what you need and we’ll send a quote for your quantity and budget.</p>
          </div>
          <div className="flex flex-wrap gap-3 lg:justify-end">
            <Link to={quoteLink()} className="btn-primary group w-full px-7 py-3.5 text-[15px] sm:w-auto">Request a Quote <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></Link>
            <Link to="/corporate-solutions" className="btn-outline w-full sm:w-auto">Learn more</Link>
          </div>
        </div>

        <div className="mt-10 grid gap-4 sm:gap-6 lg:grid-cols-[1fr_1.35fr]">
          <Reveal className="relative">
            <SmartImage src={img('teamOffice', 1400)} alt="Team working together in an office" className="aspect-[4/3] h-full rounded-3xl md:aspect-[16/7] lg:aspect-auto" />
          </Reveal>
          <div className="grid gap-4 sm:grid-cols-2 sm:gap-6">
            {items.map(({ Icon, title, copy }, n) => (
              <Reveal key={title} delay={n * 0.05} className="h-full">
                <div className="flex h-full flex-col rounded-2xl border border-beige bg-ivory p-5 sm:p-6">
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-cream text-forest"><Icon className="h-5 w-5" /></span>
                  <h3 className="mt-4 text-[17px]">{title}</h3>
                  <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink/65">{copy}</p>
                </div>
              </Reveal>
            ))}
            <Reveal delay={0.2} className="sm:col-span-2">
              <div className="flex flex-col gap-4 rounded-2xl bg-forest p-5 text-cream sm:flex-row sm:items-center sm:justify-between sm:p-6">
                <div className="flex items-center gap-4">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-cream/10 text-beige"><Package className="h-5 w-5" /></span>
                  <div>
                    <h3 className="text-[17px] !text-cream">Bulk orders</h3>
                    <p className="mt-0.5 text-[14px] text-cream/75">One-time or repeat procurement, quoted to your needs.</p>
                  </div>
                </div>
                <Link to={quoteLink({ type: 'office-supplies' })} className="btn-cream shrink-0">Get a bulk quote</Link>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Make Every Sheet Count (story + images) ---------------- */
function Sustainability() {
  const points = [
    { Icon: Recycle, title: 'Recycled paper', copy: 'Our journals and copier paper use recycled paper, so fewer fresh trees are needed for everyday writing and printing.' },
    { Icon: Newspaper, title: 'Recycled newspaper', copy: 'Old newspaper is rolled tightly to make the body of our pencils — giving it a second, useful life.' },
    { Icon: Leaf, title: 'Areca palm', copy: 'Naturally fallen Areca palm sheaths are turned into durable materials, like the one in our laptop bag.' },
  ];
  return (
    <section className="bg-ivory py-14 sm:py-20 lg:py-24">
      <div className="container-x grid items-center gap-10 md:grid-cols-2 lg:gap-16">
        <div className="order-2 grid grid-cols-[1.2fr_1fr] gap-4 sm:gap-5 md:order-1">
          <Reveal className="h-full"><SmartImage src={img('journalLeaves', 1000)} alt="Journal with leaves on a desk" className="h-full min-h-[260px] rounded-3xl" /></Reveal>
          <div className="grid gap-4 sm:gap-5">
            <Reveal delay={0.1}><SmartImage src={img('colourPencils', 800)} alt="Colour pencils" className="aspect-square rounded-3xl" /></Reveal>
            <Reveal delay={0.2}><SmartImage src={img('paperTexture', 800)} alt="Close-up of paper texture" className="aspect-square rounded-3xl" /></Reveal>
          </div>
        </div>
        <div className="order-1 md:order-2">
          <p className="eyebrow mb-3">Our story of materials</p>
          <h2 className="h-section">Make Every Sheet Count.</h2>
          <p className="mt-4 max-w-lg text-[16px] leading-relaxed text-ink/70">
            Every notebook, pencil and bag starts with a simple question: can this be made with something better? We choose recycled and natural materials wherever we can — and tell you plainly what each product is made of.
          </p>
          <ul className="mt-8 space-y-5">
            {points.map(({ Icon, title, copy }, n) => (
              <Reveal as="li" key={title} delay={n * 0.08} className="flex gap-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-cream text-forest"><Icon className="h-5 w-5" /></span>
                <div>
                  <h3 className="text-[17px]">{title}</h3>
                  <p className="mt-1 text-[15px] leading-relaxed text-ink/65">{copy}</p>
                </div>
              </Reveal>
            ))}
          </ul>
          <Link to="/sustainability" className="btn-outline mt-8">Our approach <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Sustainable Product Innovation ---------------- */
function Innovation() {
  const items = [
    { slug: 'newspaper-hb-pencils', material: 'Recycled newspaper', note: 'Pencil bodies made from rolled newspaper.' },
    { slug: 'kraft-paper-pen', material: 'Kraft paper barrel', note: 'Less plastic in the pen you use every day.' },
    { slug: 'monthly-planner', material: 'Undated pages', note: 'Start any month — no page goes unused.' },
    { slug: 'recycled-a4-copier-paper', material: 'Recycled paper', note: 'Everyday office paper, made responsibly.' },
  ];
  const cards = items.map((it) => ({ ...it, p: productBySlug(it.slug) })).filter((c): c is typeof c & { p: Product } => !!c.p);
  return (
    <section className="border-t border-beige/70 bg-ivory py-14 sm:py-20 lg:py-24">
      <div className="container-x">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow mb-3">Better materials, useful products</p>
          <h2 className="h-section">Sustainable Product Innovation</h2>
          <p className="mx-auto mt-4 max-w-xl text-[16px] leading-relaxed text-ink/70">We keep improving familiar, everyday products by rethinking what they are made of — without compromising on how well they work.</p>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10 md:grid-cols-4 lg:mt-12">
          {cards.map(({ p, material, note }, n) => (
            <Reveal key={p.slug} delay={n * 0.06} className="h-full">
              <Link to={`/product/${p.slug}`} className="group flex h-full flex-col">
                <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-cream">
                  <img src={p.images[0]} alt={p.name} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                  <span className="absolute left-3 top-3 inline-flex max-w-[calc(100%-1.5rem)] items-center gap-1.5 rounded-full bg-ivory/95 px-3 py-1 text-[11.5px] font-medium text-forest shadow-sm"><Sprout className="h-3.5 w-3.5 shrink-0" /><span className="truncate">{material}</span></span>
                </div>
                <h3 className="mt-4 px-1 text-[1.05rem] leading-tight transition group-hover:text-terracotta sm:text-[1.2rem]">{p.name}</h3>
                <p className="mt-1.5 px-1 text-[14px] leading-snug text-ink/65">{note}</p>
              </Link>
            </Reveal>
          ))}
        </div>
        <div className="mt-10 text-center">
          <Link to="/shop" className="link-u text-[14.5px] font-medium">Explore the full range <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Areca Leather Laptop Bag ---------------- */
function ArecaBag() {
  const facts = [
    { title: 'The material', copy: 'Made using naturally fallen Areca palm sheaths — a natural alternative to synthetic leather.' },
    { title: 'One of a kind', copy: 'Each sheath is unique, so every bag carries its own tone and texture.' },
    { title: 'Made for work', copy: 'A padded laptop compartment and an everyday professional look.' },
  ];
  /* Photo slots for official PADIPS photography — swap each tile for a SmartImage when the shoot is ready. */
  const closeUps = ['Material close-up', 'Inside the bag', 'Stitching & detail'];
  return (
    <section className="bg-cream py-14 sm:py-20 lg:py-24">
      <div className="container-x grid items-center gap-10 md:grid-cols-2 lg:gap-16">
        <Reveal>
          <div className="relative">
            <SmartImage src={img('leatherBag', 1400)} alt="Areca Leather Laptop Bag" className="aspect-[4/3] rounded-3xl" />
            <span className="absolute left-4 top-4 inline-flex max-w-[calc(100%-2rem)] items-center gap-1.5 rounded-full bg-ivory/95 px-3.5 py-1.5 text-[12px] font-medium text-forest shadow-sm sm:left-5 sm:top-5">
              <Leaf className="h-3.5 w-3.5 shrink-0" /> <span className="truncate">Made from naturally fallen Areca palm sheaths</span>
            </span>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3 sm:gap-4">
            {closeUps.map((label) => (
              <div key={label} className="flex aspect-square flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-earth/30 bg-ivory/70 p-2 text-center">
                <Leaf className="h-5 w-5 text-earth/50" />
                <span className="text-[11.5px] leading-tight text-ink/55 sm:text-[12.5px]">{label}<span className="block text-ink/35">photo coming soon</span></span>
              </div>
            ))}
          </div>
        </Reveal>
        <Reveal delay={0.1} className="max-w-xl">
          <p className="eyebrow mb-3">Signature product</p>
          <h2 className="h-section">The Areca Leather Laptop Bag</h2>
          <p className="mt-4 text-[16px] leading-relaxed text-ink/70">
            Areca palms shed their leaf sheaths naturally. Instead of letting them go to waste, we turn them into a strong, leather-like material — and craft it into a laptop bag for the daily commute, meetings and weekend work.
          </p>
          <dl className="mt-7 divide-y divide-beige border-y border-beige">
            {facts.map((f) => (
              <div key={f.title} className="grid gap-1 py-4 sm:grid-cols-[130px_1fr] sm:gap-4">
                <dt className="text-[15px] font-semibold text-forest">{f.title}</dt>
                <dd className="text-[15px] leading-relaxed text-ink/65">{f.copy}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/product/areca-leather-laptop-bag" className="btn-primary group">View product <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></Link>
            <Link to={quoteLink({ product: 'Areca Leather Laptop Bag' })} className="btn-outline">Bulk / corporate quote</Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------- Brand story ---------------- */
function BrandStory() {
  const stats = [
    { value: String(SITE.established), label: 'Started in Coimbatore' },
    { value: String(CATEGORIES.length), label: 'Product categories' },
    { value: 'B2C + B2B', label: 'Homes, offices & institutions' },
  ];
  return (
    <section className="bg-ivory py-14 sm:py-20 lg:py-24">
      <div className="container-x grid items-center gap-10 md:grid-cols-2 lg:gap-16">
        <Reveal className="order-2 md:order-1">
          <SmartImage src={img('deskWriting', 1400)} alt="Writing at a desk with PADIPS stationery" className="aspect-[4/3] rounded-3xl md:aspect-[4/5] lg:aspect-[5/4]" />
        </Reveal>
        <Reveal delay={0.1} className="order-1 flex flex-col justify-center md:order-2">
          <p className="eyebrow mb-3">About PADIPS</p>
          <h2 className="h-section">Thoughtfully made. Naturally better.</h2>
          <div className="mt-4 space-y-3 text-[16px] leading-relaxed text-ink/70">
            <p>PADIPS is the stationery and lifestyle brand of {SITE.company}, based in Coimbatore, Tamil Nadu.</p>
            <p>We make notebooks, planners, pens and pencils, recycled copier paper, stationery kits and eco-friendly accessories — for homes and schools, and for businesses and institutions that buy in bulk.</p>
            <p>Our focus is simple: useful products, made with recycled and natural materials wherever possible.</p>
          </div>
          <dl className="mt-7 grid grid-cols-3 gap-4 border-t border-beige pt-6">
            {stats.map((s) => (
              <div key={s.label}>
                <dt className="sr-only">{s.label}</dt>
                <dd className="text-[1.3rem] font-semibold leading-none text-forest sm:text-[1.65rem]">{s.value}</dd>
                <dd className="mt-2 text-[12.5px] leading-snug text-ink/60 sm:text-[13.5px]">{s.label}</dd>
              </div>
            ))}
          </dl>
          <Link to="/about" className="btn-outline mt-7 self-start">About us <ArrowRight className="h-4 w-4" /></Link>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------- Institutional Solutions ---------------- */
function Institutions() {
  return (
    <section className="bg-ivory pb-14 sm:pb-20 lg:pb-24">
      <div className="container-x">
        <div className="grid overflow-hidden rounded-3xl bg-cream md:grid-cols-2">
          <SmartImage src={img('spiralNotebook', 1200)} alt="Spiral notebook and stationery" className="aspect-[16/10] md:aspect-auto md:h-full" />
          <div className="p-7 sm:p-10 lg:p-14">
            <span className="grid h-12 w-12 place-items-center rounded-full bg-ivory text-forest"><GraduationCap className="h-6 w-6" /></span>
            <h2 className="mt-5 text-[1.6rem] leading-tight sm:text-[2rem]">For schools, colleges &amp; universities</h2>
            <p className="mt-3 max-w-md text-[15.5px] leading-relaxed text-ink/65">Bulk stationery, customised student and staff kits, and regular institutional supplies — with institutional pricing on request.</p>
            <Link to={quoteLink({ type: 'institutional' })} className="btn-primary mt-7">Enquire for your institution <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <Page title="Home">
      <Hero />
      <Categories />
      <Featured />
      <Corporate />
      <Sustainability />
      <Innovation />
      <ArecaBag />
      <BrandStory />
      <Institutions />
    </Page>
  );
}
