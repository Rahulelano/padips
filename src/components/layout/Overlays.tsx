import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, Heart, Search, ShoppingBag, Trash2, X } from 'lucide-react';
import { useUI } from '../../context/UIContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { PRODUCTS, productBySlug, CATEGORIES } from '../../data/products';
import { formatINR, SITE } from '../../data/site';
import { Badge, DemoNote, Price, QtyStepper } from '../ui/Primitives';

function useEscape(open: boolean, close: () => void) {
  useEffect(() => {
    if (!open) return;
    const on = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', on);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', on);
      document.body.style.overflow = '';
    };
  }, [open, close]);
}

const Backdrop = ({ onClick }: { onClick: () => void }) => (
  <motion.div className="fixed inset-0 z-50 bg-forest/40 backdrop-blur-[3px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClick} />
);

/* ---------------- Cart drawer ---------------- */
export function CartDrawer() {
  const { cartOpen, closeCart } = useUI();
  const cart = useCart();
  const nav = useNavigate();
  useEscape(cartOpen, closeCart);
  const remaining = Math.max(0, SITE.freeShippingThreshold - cart.subtotal);
  const pct = Math.min(100, (cart.subtotal / SITE.freeShippingThreshold) * 100);

  const go = (to: string) => {
    closeCart();
    nav(to);
  };

  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          <Backdrop onClick={closeCart} />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Shopping bag"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="paper-ivory fixed inset-y-0 right-0 z-50 flex w-full max-w-[440px] flex-col shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-beige px-6 py-5">
              <h2 className="font-serif text-2xl">Your Bag <span className="text-base text-ink/50">({cart.count})</span></h2>
              <button type="button" onClick={closeCart} aria-label="Close bag" className="grid h-10 w-10 place-items-center rounded-full bg-cream text-forest transition hover:rotate-90">
                <X className="h-5 w-5" />
              </button>
            </div>

            {cart.lines.length > 0 && (
              <div className="border-b border-beige px-6 py-4">
                <p className="text-[13px] text-ink/75">
                  {remaining > 0 ? <>You’re <b className="text-forest">{formatINR(remaining)}</b> away from free shipping.</> : <span className="flex items-center gap-1.5 text-forest"><Check className="h-4 w-4" /> You’ve unlocked free shipping.</span>}
                </p>
                <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-beige">
                  <motion.div className="h-full rounded-full bg-sage" initial={false} animate={{ width: `${pct}%` }} transition={{ duration: 0.6 }} />
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-6 py-4">
              {cart.lines.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <p className="mt-4 font-serif text-2xl text-forest">Your bag is empty</p>
                  <p className="mt-2 max-w-[260px] text-sm text-ink/60">Thoughtful essentials are waiting — start with our bestsellers.</p>
                  <button type="button" onClick={() => go('/shop')} className="btn-primary mt-7">Explore the shop</button>
                </div>
              ) : (
                <ul className="divide-y divide-beige">
                  {cart.lines.map((l) => (
                    <motion.li layout key={l.key} className="flex gap-4 py-5" exit={{ opacity: 0, x: 40 }}>
                      <button type="button" onClick={() => go(`/product/${l.slug}`)} className="h-24 w-20 shrink-0 overflow-hidden rounded-2xl bg-cream">
                        <img src={l.product.images[0]} alt={l.product.name} className="h-full w-full object-cover" />
                      </button>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <button type="button" onClick={() => go(`/product/${l.slug}`)} className="text-left font-serif text-lg leading-tight text-forest hover:text-terracotta">{l.product.name}</button>
                            {l.option && <p className="text-[12px] text-ink/55">{l.option}</p>}
                          </div>
                          <button type="button" onClick={() => cart.remove(l.key)} aria-label={`Remove ${l.product.name}`} className="p-1 text-ink/40 transition hover:text-terracotta">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        <div className="mt-auto flex items-center justify-between pt-2">
                          <QtyStepper small value={l.qty} onChange={(n) => cart.setQty(l.key, n)} />
                          <span className="font-medium text-forest">{formatINR(l.total)}</span>
                        </div>
                      </div>
                    </motion.li>
                  ))}
                </ul>
              )}
            </div>

            {cart.lines.length > 0 && (
              <div className="border-t border-beige bg-cream/60 px-6 py-5">
                <div className="flex justify-between text-sm"><span className="text-ink/70">Subtotal</span><span className="font-medium">{formatINR(cart.subtotal)}</span></div>
                <div className="mt-1.5 flex justify-between text-sm"><span className="text-ink/70">Shipping</span><span>{cart.shipping ? formatINR(cart.shipping) : 'Free'}</span></div>
                <div className="mt-3 flex justify-between border-t border-beige pt-3 font-serif text-2xl text-forest"><span>Total</span><span>{formatINR(cart.total)}</span></div>
                <DemoNote className="mt-1" />
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <button type="button" onClick={() => go('/cart')} className="btn-outline !px-4">View bag</button>
                  <button type="button" onClick={() => go('/checkout')} className="btn-primary !px-4">Checkout</button>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

/* ---------------- Search overlay ---------------- */
export function SearchOverlay() {
  const { searchOpen, setSearchOpen } = useUI();
  const [q, setQ] = useState('');
  const nav = useNavigate();
  const ref = useRef<HTMLInputElement>(null);
  const close = () => setSearchOpen(false);
  useEscape(searchOpen, close);
  useEffect(() => {
    if (searchOpen) {
      setQ('');
      setTimeout(() => ref.current?.focus(), 80);
    }
  }, [searchOpen]);

  const results = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return [];
    return PRODUCTS.filter((p) => `${p.name} ${p.type} ${p.short} ${p.materials.join(' ')}`.toLowerCase().includes(t)).slice(0, 6);
  }, [q]);

  const go = (to: string) => {
    close();
    nav(to);
  };

  return (
    <AnimatePresence>
      {searchOpen && (
        <>
          <Backdrop onClick={close} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Search"
            initial={{ y: '-100%' }}
            animate={{ y: 0 }}
            exit={{ y: '-100%' }}
            transition={{ type: 'tween', duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="paper fixed inset-x-0 top-0 z-50 max-h-[90vh] overflow-y-auto shadow-2xl"
          >
            <div className="container-x py-6 sm:py-10">
              <div className="flex items-center justify-between">
                <p className="eyebrow">Search PADIPS</p>
                <button type="button" onClick={close} aria-label="Close search" className="grid h-10 w-10 place-items-center rounded-full bg-ivory text-forest"><X className="h-5 w-5" /></button>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  go(`/shop${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`);
                }}
                className="mt-4 flex items-center gap-3 border-b-2 border-forest/20 pb-3 focus-within:border-forest"
              >
                <Search className="h-6 w-6 shrink-0 text-forest/60" />
                <input ref={ref} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Planners, pencils, Areca bag…" aria-label="Search products" className="w-full bg-transparent font-serif text-2xl text-forest placeholder:text-forest/35 focus:outline-none sm:text-[1.75rem]" />
                <button type="submit" className="hidden shrink-0 text-[12px] text-terracotta sm:block">See all</button>
              </form>

              {q.trim() === '' ? (
                <div className="mt-8">
                  <p className="text-[11px] text-ink/50">Popular collections</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {CATEGORIES.map((c) => (
                      <button key={c.slug} type="button" onClick={() => go(c.path)} className="rounded-full border border-beige bg-ivory px-4 py-2 text-sm text-forest transition hover:border-forest">{c.name}</button>
                    ))}
                  </div>
                </div>
              ) : results.length === 0 ? (
                <p className="mt-8 text-ink/60">No products match “{q}”. Try “journal”, “pencil” or “bag”.</p>
              ) : (
                <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {results.map((p) => (
                    <li key={p.id}>
                      <button type="button" onClick={() => go(`/product/${p.slug}`)} className="flex w-full items-center gap-4 rounded-3xl bg-ivory p-3 text-left transition hover:shadow-card">
                        <img src={p.images[0]} alt="" className="h-16 w-16 rounded-2xl object-cover" />
                        <span className="min-w-0">
                          <span className="block truncate font-serif text-lg text-forest">{p.name}</span>
                          <span className="block text-sm text-ink/60">{p.quote ? 'Price on request' : formatINR(p.salePrice ?? p.price)}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

/* ---------------- Quick view ---------------- */
export function QuickView() {
  const { quickView, setQuickView } = useUI();
  const close = () => setQuickView(null);
  useEscape(!!quickView, close);
  const p = quickView ? productBySlug(quickView) : undefined;
  const cart = useCart();
  const wish = useWishlist();
  const [qty, setQty] = useState(1);
  const [opt, setOpt] = useState<string | undefined>();
  const [active, setActive] = useState(0);

  useEffect(() => {
    setQty(1);
    setActive(0);
    setOpt(p?.options?.[0]?.values[0]);
  }, [quickView]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <AnimatePresence>
      {p && (
        <>
          <Backdrop onClick={close} />
          <div className="pointer-events-none fixed inset-0 z-50 grid place-items-end sm:place-items-center sm:p-6">
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={`${p.name} quick view`}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 40 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="paper-ivory pointer-events-auto relative grid max-h-[92vh] w-full max-w-4xl overflow-y-auto shadow-2xl sm:rounded-2xl md:grid-cols-2"
            >
              <button type="button" onClick={close} aria-label="Close quick view" className="absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full bg-ivory/90 text-forest shadow-card"><X className="h-5 w-5" /></button>
              <div className="bg-cream p-4">
                <div className="aspect-square overflow-hidden rounded-2xl">
                  <img src={p.images[active]} alt={p.name} className="h-full w-full object-cover" />
                </div>
                <div className="mt-3 grid grid-cols-4 gap-2">
                  {p.images.map((src, i) => (
                    <button key={src} type="button" onClick={() => setActive(i)} aria-label={`View image ${i + 1}`} className={`aspect-square overflow-hidden rounded-xl border-2 transition ${i === active ? 'border-forest' : 'border-transparent opacity-70 hover:opacity-100'}`}>
                      <img src={p.images[i].replace('w=1400', 'w=200')} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex flex-col p-6 sm:p-8">
                {p.badge && <div><Badge label={p.badge} /></div>}
                <h2 className="mt-3 font-serif text-[1.75rem] leading-tight">{p.name}</h2>
                <p className="mt-1 text-earth">{p.tagline}</p>
                <div className="mt-4"><Price product={p} size="lg" /></div>
                <DemoNote />
                <p className="mt-4 text-[15px] leading-relaxed text-ink/75">{p.short}</p>
                {p.options?.map((o) => (
                  <div key={o.name} className="mt-5">
                    <p className="label">{o.name}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {o.values.map((v) => (
                        <button key={v} type="button" onClick={() => setOpt(v)} aria-pressed={opt === v} className={`rounded-full border px-4 py-2 text-sm transition ${opt === v ? 'border-forest bg-forest text-cream' : 'border-beige hover:border-forest'}`}>{v}</button>
                      ))}
                    </div>
                  </div>
                ))}
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <QtyStepper value={qty} onChange={(n) => setQty(Math.max(1, n))} />
                  <button type="button" disabled={!p.inStock} onClick={() => cart.add(p.slug, qty, opt)} className="btn-primary flex-1"><ShoppingBag className="h-4 w-4" /> {p.inStock ? 'Add to Cart' : 'Sold out'}</button>
                  <button type="button" onClick={() => wish.toggle(p.slug)} aria-label="Toggle wishlist" aria-pressed={wish.has(p.slug)} className="grid h-12 w-12 place-items-center rounded-full border border-beige text-forest transition hover:border-forest">
                    <Heart className={`h-5 w-5 ${wish.has(p.slug) ? 'fill-terracotta text-terracotta' : ''}`} />
                  </button>
                </div>
                <Link to={`/product/${p.slug}`} onClick={close} className="link-u mt-6 self-start text-[13px]">View full details <ArrowRight className="h-4 w-4" /></Link>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}

/* ---------------- Toasts ---------------- */
export function Toasts() {
  const { toasts } = useUI();
  return (
    <div className="pointer-events-none fixed bottom-5 left-1/2 z-[60] flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 flex-col gap-2" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div key={t.id} initial={{ opacity: 0, y: 20, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10 }} className="flex items-center gap-3 rounded-full bg-forest px-5 py-3 text-sm text-cream shadow-soft">
            <Check className="h-4 w-4 shrink-0 text-sage" /> {t.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
