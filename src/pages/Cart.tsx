import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Leaf, Lock, Trash2, Truck } from 'lucide-react';
import { Page } from '../components/layout/Layout';
import { Breadcrumb, DemoNote, QtyStepper } from '../components/ui/Primitives';

import { ProductCard } from '../components/ui/ProductCard';
import { BESTSELLER_SLUGS, productBySlug, type Product } from '../data/products';
import { formatINR, SITE } from '../data/site';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

export default function Cart() {
  const cart = useCart();
  const wish = useWishlist();
  const remaining = Math.max(0, SITE.freeShippingThreshold - cart.subtotal);
  const inCart = new Set(cart.lines.map((l) => l.slug));
  const upsell = BESTSELLER_SLUGS.filter((s) => !inCart.has(s)).slice(0, 4).map(productBySlug).filter((p): p is Product => !!p);

  return (
    <Page title="Shopping Cart">
      <section className="paper pb-10 pt-8">
        <div className="container-x">
          <Breadcrumb items={[{ label: 'Shopping Cart' }]} />
          <h1 className="mt-6 font-serif text-4xl font-semibold sm:text-5xl">Your Bag</h1>
          <p className="mt-2 text-ink/60">{cart.count} {cart.count === 1 ? 'item' : 'items'}</p>
        </div>
      </section>

      <section className="bg-ivory py-12 sm:py-16">
        <div className="container-x">
          {cart.lines.length === 0 ? (
            <div className="paper mx-auto flex max-w-2xl flex-col items-center rounded-2xl px-6 py-16 text-center">
              <h2 className="mt-4 text-[1.75rem]">Your bag is empty</h2>
              <p className="mt-2 max-w-sm text-ink/65">Let’s fill it with something thoughtful.</p>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <Link to="/shop" className="btn-primary">Shop all</Link>
                {wish.slugs.length > 0 && <Link to="/wishlist" className="btn-outline">View wishlist ({wish.slugs.length})</Link>}
              </div>
            </div>
          ) : (
            <div className="grid gap-10 lg:grid-cols-[1fr_400px] lg:gap-14">
              <div>
                <div className="hidden grid-cols-[1fr_140px_120px_40px] gap-4 border-b border-beige pb-3 text-[11px] text-earth sm:grid">
                  <span>Product</span><span>Quantity</span><span className="text-right">Total</span><span />
                </div>
                <ul className="divide-y divide-beige">
                  <AnimatePresence initial={false}>
                    {cart.lines.map((l) => (
                      <motion.li key={l.key} layout exit={{ opacity: 0, height: 0 }} className="grid grid-cols-[88px_1fr] gap-4 py-6 sm:grid-cols-[1fr_140px_120px_40px] sm:items-center">
                        <div className="contents sm:flex sm:items-center sm:gap-5">
                          <Link to={`/product/${l.slug}`} className="aspect-[4/5] w-[88px] shrink-0 overflow-hidden rounded-2xl bg-cream sm:w-24">
                            <img src={l.product.images[0]} alt={l.product.name} className="h-full w-full object-cover" />
                          </Link>
                          <div className="min-w-0">
                            <Link to={`/product/${l.slug}`} className="font-serif text-xl text-forest hover:text-terracotta sm:text-2xl">{l.product.name}</Link>
                            {l.option && <p className="text-[13px] text-ink/55">{l.option}</p>}
                            <p className="mt-1 text-[14px] text-ink/65">{formatINR(l.unit)} each</p>
                            <div className="mt-3 flex items-center gap-3 sm:hidden">
                              <QtyStepper small value={l.qty} onChange={(n) => cart.setQty(l.key, n)} />
                              <span className="ml-auto font-medium text-forest">{formatINR(l.total)}</span>
                              <button type="button" onClick={() => cart.remove(l.key)} aria-label={`Remove ${l.product.name}`} className="p-2 text-ink/40 hover:text-terracotta"><Trash2 className="h-4 w-4" /></button>
                            </div>
                          </div>
                        </div>
                        <div className="hidden sm:block"><QtyStepper small value={l.qty} onChange={(n) => cart.setQty(l.key, n)} /></div>
                        <p className="hidden text-right font-medium text-forest sm:block">{formatINR(l.total)}</p>
                        <button type="button" onClick={() => cart.remove(l.key)} aria-label={`Remove ${l.product.name}`} className="hidden h-10 w-10 place-items-center rounded-full text-ink/40 transition hover:bg-cream hover:text-terracotta sm:grid"><Trash2 className="h-4 w-4" /></button>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
                <div className="mt-6 flex flex-wrap justify-between gap-3">
                  <Link to="/shop" className="link-u text-[13px]">← Continue shopping</Link>
                  <button type="button" onClick={cart.clear} className="text-[12px] text-ink/50 hover:text-terracotta">Clear bag</button>
                </div>
              </div>

              <aside className="lg:sticky lg:top-28 lg:self-start">
                <div className="paper rounded-2xl p-7">
                  <h2 className="text-2xl">Order summary</h2>
                  <div className="mt-5 rounded-2xl bg-ivory/80 p-4 text-[13px] text-ink/75">
                    <p className="flex items-center gap-2"><Truck className="h-4 w-4 text-terracotta" />{remaining > 0 ? <>Add <b className="text-forest">{formatINR(remaining)}</b> more for free shipping</> : 'Free shipping unlocked'}</p>
                    <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-beige"><div className="h-full rounded-full bg-sage transition-all duration-700" style={{ width: `${Math.min(100, (cart.subtotal / SITE.freeShippingThreshold) * 100)}%` }} /></div>
                  </div>
                  <dl className="mt-6 space-y-3 text-[15px]">
                    <div className="flex justify-between"><dt className="text-ink/65">Subtotal</dt><dd>{formatINR(cart.subtotal)}</dd></div>
                    <div className="flex justify-between"><dt className="text-ink/65">Shipping</dt><dd>{cart.shipping ? formatINR(cart.shipping) : 'Free'}</dd></div>
                    <div className="flex justify-between border-t border-beige pt-4 font-serif text-2xl text-forest"><dt>Total</dt><dd>{formatINR(cart.total)}</dd></div>
                  </dl>
                  <p className="mt-1 text-[12px] text-ink/50">Inclusive of all taxes</p>
                  <Link to="/checkout" className="btn-primary mt-6 w-full">Proceed to checkout <ArrowRight className="h-4 w-4" /></Link>
                  <DemoNote className="mt-3 text-center" />
                  <ul className="mt-6 space-y-2 border-t border-beige pt-5 text-[12.5px] text-ink/60">
                    <li className="flex items-center gap-2"><Lock className="h-3.5 w-3.5 text-terracotta" /> Checkout is a preview — no payment is taken</li>
                    <li className="flex items-center gap-2"><Leaf className="h-3.5 w-3.5 text-terracotta" /> Thoughtfully packed</li>
                  </ul>
                </div>
              </aside>
            </div>
          )}
        </div>
      </section>

      {upsell.length > 0 && (
        <section className="paper py-16 sm:py-20">
          <div className="container-x">
            <h2 className="text-center text-[1.75rem]">Complete your set</h2>
            <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
              {upsell.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        </section>
      )}
    </Page>
  );
}
