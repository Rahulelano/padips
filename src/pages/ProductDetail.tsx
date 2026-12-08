import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Building2, Check, FileText, Heart, Package, RotateCcw, ShieldCheck, ShoppingBag, Truck, ZoomIn } from 'lucide-react';
import { Page } from '../components/layout/Layout';
import { Badge, Breadcrumb, DemoNote, Price, QtyStepper, Reveal, SectionHeading, WhatsAppIcon } from '../components/ui/Primitives';
import { ProductCard } from '../components/ui/ProductCard';

import { PRODUCTS, categoryBySlug, productBySlug, quoteLink, type Product } from '../data/products';
import { ProductJsonLd } from '../components/seo/ProductJsonLd';
import { formatINR, SITE, whatsappLink } from '../data/site';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useRecentlyViewed } from '../hooks/useRecentlyViewed';
import NotFound from './NotFound';

function Gallery({ product }: { product: Product }) {
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [origin, setOrigin] = useState('50% 50%');

  useEffect(() => setActive(0), [product.slug]);

  return (
    <div className="flex min-w-0 flex-col-reverse gap-4 md:flex-row">
      <div className="no-scrollbar flex gap-3 overflow-x-auto md:w-20 md:flex-col md:overflow-visible">
        {product.images.map((src, i) => (
          <button
            key={src}
            type="button"
            onClick={() => setActive(i)}
            aria-label={`Show image ${i + 1} of ${product.images.length}`}
            aria-current={i === active}
            className={`aspect-[4/5] w-20 shrink-0 overflow-hidden rounded-2xl border-2 transition ${i === active ? 'border-forest' : 'border-transparent opacity-60 hover:opacity-100'}`}
          >
            <img src={src.replace('w=1400', 'w=240')} alt="" className="h-full w-full object-cover" />
          </button>
        ))}
      </div>
      <div
        className="relative aspect-[4/5] flex-1 cursor-zoom-in overflow-hidden rounded-2xl bg-cream"
        onMouseEnter={() => setZoom(true)}
        onMouseLeave={() => setZoom(false)}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
        }}
      >
        <AnimatePresence mode="wait">
          <motion.img
            key={product.images[active]}
            src={product.images[active]}
            alt={`${product.name} — view ${active + 1}`}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: zoom ? 1.8 : 1 }}
            exit={{ opacity: 0 }}
            transition={{ opacity: { duration: 0.45 }, scale: { duration: 0.35, ease: 'easeOut' } }}
            style={{ transformOrigin: origin }}
            className="absolute inset-0 h-full w-full object-cover"
          />
        </AnimatePresence>
        <div className="absolute left-4 top-4 flex flex-col gap-1.5">
          {product.badge && <Badge label={product.badge} />}
          {!product.inStock && <Badge label="Sold out" />}
        </div>
        <span className="pointer-events-none absolute bottom-4 right-4 hidden items-center gap-1.5 rounded-full bg-ivory/90 px-3 py-1.5 text-[11px] text-forest md:flex">
          <ZoomIn className="h-3.5 w-3.5" /> Hover to zoom
        </span>
      </div>
    </div>
  );
}

export default function ProductDetail() {
  const { slug = '' } = useParams();
  const product = productBySlug(slug);
  const cart = useCart();
  const wish = useWishlist();
  const nav = useNavigate();
  const recent = useRecentlyViewed();
  const [qty, setQty] = useState(1);
  const [opts, setOpts] = useState<Record<string, string>>({});
  const [tab, setTab] = useState<'description' | 'materials' | 'features'>('description');

  useEffect(() => {
    if (!product) return;
    setQty(1);
    setTab('description');
    setOpts(Object.fromEntries((product.options ?? []).map((o) => [o.name, o.values[0]])));
    // record after reading current list so the current product isn't shown in "recently viewed"
    const t = setTimeout(() => recent.track(product.slug), 0);
    return () => clearTimeout(t);
  }, [product?.slug]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!product) return <NotFound />;

  const cat = categoryBySlug(product.category);
  const optionLabel = Object.values(opts).join(' / ') || undefined;
  const related = PRODUCTS.filter((p) => p.category === product.category && p.slug !== product.slug).concat(PRODUCTS.filter((p) => p.category !== product.category)).slice(0, 4);
  const recentProducts = recent.slugs.filter((s) => s !== product.slug).map(productBySlug).filter((p): p is Product => !!p).slice(0, 4);
  const saved = wish.has(product.slug);

  const tabs = [
    { id: 'description' as const, label: 'Description' },
    { id: 'materials' as const, label: 'Materials & Specifications' },
    { id: 'features' as const, label: 'Features' },
  ];

  return (
    <Page title={product.name} description={`${product.name} — ${product.short}`}>
      <ProductJsonLd product={product} />
      <section className="paper-ivory pb-16 pt-8 sm:pb-24">
        <div className="container-x">
          <Breadcrumb items={[{ label: 'Shop', to: '/shop' }, ...(cat ? [{ label: cat.title, to: cat.path }] : []), { label: product.name }]} />
          <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16">
            <Gallery product={product} />

            <div className="lg:pt-4">
              <p className="text-[11px] text-earth">{cat?.title}</p>
              <h1 className="mt-3 font-serif text-[2rem] font-semibold leading-[1.15] sm:text-[2.6rem]">{product.name}</h1>
              <p className="mt-2 text-[17px] text-ink/60">{product.tagline}</p>
              <div className="mt-6"><Price product={product} size="lg" /></div>
              {product.quote ? (
                <p className="mt-1 text-[13px] text-ink/55">Quoted on quantity, specification and delivery frequency.</p>
              ) : (
                <>
                  <p className="mt-1 text-[12px] text-ink/50">Inclusive of all taxes</p>
                  <DemoNote />
                </>
              )}

              <p className="mt-6 max-w-lg text-[15.5px] leading-relaxed text-ink/75">{product.short}</p>

              {product.options?.map((o) => (
                <div key={o.name} className="mt-7">
                  <p className="label">{o.name}: <span className="normal-case tracking-normal text-forest">{opts[o.name]}</span></p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {o.values.map((v) => (
                      <button key={v} type="button" aria-pressed={opts[o.name] === v} onClick={() => setOpts((s) => ({ ...s, [o.name]: v }))} className={`rounded-full border px-5 py-2.5 text-sm transition ${opts[o.name] === v ? 'border-forest bg-forest text-cream' : 'border-beige bg-ivory hover:border-forest'}`}>
                        {v}
                      </button>
                    ))}
                  </div>
                </div>
              ))}

              {product.quote ? (
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link to={quoteLink({ product: `${product.name}${optionLabel ? ` (${optionLabel})` : ''}`, type: product.category === 'copier-paper' ? 'copier-paper' : 'gifting' })} className="btn-primary flex-1">
                    <FileText className="h-4 w-4" /> Request a Quote
                  </Link>
                  <button type="button" onClick={() => wish.toggle(product.slug)} aria-pressed={saved} aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'} className="grid h-12 w-12 place-items-center rounded-full border border-beige text-forest transition hover:border-forest">
                    <Heart className={`h-5 w-5 ${saved ? 'fill-terracotta text-terracotta' : ''}`} />
                  </button>
                </div>
              ) : (
                <>
                  <div className="mt-8 flex flex-wrap items-center gap-3">
                    <QtyStepper value={qty} onChange={(n) => setQty(Math.max(1, Math.min(99, n)))} />
                    <button type="button" disabled={!product.inStock} onClick={() => cart.add(product.slug, qty, optionLabel)} className="btn-outline min-w-[160px] flex-1">
                      <ShoppingBag className="h-4 w-4" /> {product.inStock ? 'Add to Cart' : 'Sold out'}
                    </button>
                    <button type="button" onClick={() => wish.toggle(product.slug)} aria-pressed={saved} aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'} className="grid h-12 w-12 place-items-center rounded-full border border-beige text-forest transition hover:border-forest">
                      <Heart className={`h-5 w-5 ${saved ? 'fill-terracotta text-terracotta' : ''}`} />
                    </button>
                  </div>
                  <button
                    type="button"
                    disabled={!product.inStock}
                    onClick={() => {
                      cart.add(product.slug, qty, optionLabel, false);
                      nav('/checkout');
                    }}
                    className="btn-primary mt-3 w-full"
                  >
                    Buy Now
                  </button>
                  <Link to={quoteLink({ product: product.name })} className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-dashed border-forest/40 px-4 py-3 text-[14px] font-medium text-forest transition hover:border-forest hover:bg-cream">
                    <Building2 className="h-4 w-4" /> Buying in bulk for a business or institution? Request a quote
                  </Link>
                </>
              )}
              {!product.inStock && SITE.whatsapp && (
                <a href={whatsappLink(`Hi PADIPS, please notify me when "${product.name}" is back in stock.`)} target="_blank" rel="noreferrer" className="mt-3 flex items-center justify-center gap-2 text-[13px] text-forest underline-offset-4 hover:underline">
                  <WhatsAppIcon className="h-4 w-4" /> Notify me on WhatsApp when available
                </a>
              )}

              <ul className="mt-8 grid gap-3 rounded-2xl border border-beige bg-cream/60 p-5 text-[13.5px] text-ink/75 sm:grid-cols-2">
                <li className="flex gap-3"><Truck className="h-5 w-5 shrink-0 text-forest" /> Free shipping on orders above {formatINR(SITE.freeShippingThreshold)}*</li>
                <li className="flex gap-3"><RotateCcw className="h-5 w-5 shrink-0 text-forest" /> Easy returns — <Link to="/return-policy" className="underline">see policy</Link></li>
                <li className="flex gap-3"><Package className="h-5 w-5 shrink-0 text-forest" /> Thoughtfully packed</li>
                <li className="flex gap-3"><ShieldCheck className="h-5 w-5 shrink-0 text-forest" /> Made by {SITE.company}</li>
              </ul>
              <p className="mt-2 text-[11px] text-ink/45">*Demo shipping threshold — see <Link to="/shipping-policy" className="underline">Shipping Policy</Link>.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Details tabs */}
      <section className="paper py-16 sm:py-20">
        <div className="container-x">
          <div role="tablist" aria-label="Product information" className="no-scrollbar flex gap-2 overflow-x-auto border-b border-beige">
            {tabs.map((t) => (
              <button key={t.id} role="tab" type="button" aria-selected={tab === t.id} onClick={() => setTab(t.id)} className={`relative shrink-0 px-5 py-4 font-display text-[15.5px] font-bold transition ${tab === t.id ? 'text-forest' : 'text-ink/45 hover:text-forest'}`}>
                {t.label}
                {tab === t.id && <motion.span layoutId="tab-line" className="absolute inset-x-3 -bottom-px h-0.5 bg-forest" />}
              </button>
            ))}
          </div>
          <div className="relative grid gap-10 py-10 lg:grid-cols-[1.4fr_1fr]">
            <AnimatePresence mode="wait">
              <motion.div key={tab} role="tabpanel" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
                {tab === 'description' && (
                  <div className="max-w-2xl space-y-4">
                    {product.description.map((d) => <p key={d} className="text-[16px] leading-relaxed text-ink/80">{d}</p>)}
                  </div>
                )}
                {tab === 'materials' && (
                  <div className="max-w-2xl">
                    <p className="label">Materials</p>
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {product.materials.map((m) => <li key={m} className="rounded-full bg-white px-4 py-2 text-sm text-ink">{m}</li>)}
                    </ul>
                    <dl className="mt-8 divide-y divide-beige border-y border-beige">
                      {Object.entries(product.specs).map(([k, v]) => (
                        <div key={k} className="grid grid-cols-[140px_1fr] gap-4 py-3.5 text-[15px] sm:grid-cols-[200px_1fr]">
                          <dt className="text-ink/55">{k}</dt>
                          <dd className="font-medium text-ink">{v}</dd>
                        </div>
                      ))}
                    </dl>
                    <p className="mt-4 text-[12px] text-earth/80">Specifications are indicative and will be updated with confirmed product information.</p>
                  </div>
                )}
                {tab === 'features' && (
                  <ul className="grid max-w-2xl gap-4 sm:grid-cols-2">
                    {product.features.map((f) => (
                      <li key={f} className="flex gap-3 rounded-xl bg-white p-5 text-[15px] text-ink/80"><Check className="mt-0.5 h-4 w-4 shrink-0 text-forest" />{f}</li>
                    ))}
                  </ul>
                )}
              </motion.div>
            </AnimatePresence>
            <div className="relative hidden overflow-hidden rounded-2xl lg:block">
              <img src={product.images[2] ?? product.images[0]} alt="" loading="lazy" className="h-full max-h-[380px] w-full object-cover" />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-ivory py-16 sm:py-24">
        <div className="container-x">
          <SectionHeading eyebrow="You may also like" title="Related Products" />
          <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {related.map((p, i) => <Reveal key={p.id} delay={i * 0.08}><ProductCard product={p} /></Reveal>)}
          </div>
        </div>
      </section>

      {recentProducts.length > 0 && (
        <section className="paper py-16 sm:py-20">
          <div className="container-x">
            <SectionHeading align="left" eyebrow="Your browsing" title="Recently Viewed" />
            <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
              {recentProducts.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        </section>
      )}
    </Page>
  );
}
