import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ShoppingBag, X } from 'lucide-react';
import { Page } from '../components/layout/Layout';
import { PageHero } from '../components/ui/PageHero';
import { Badge, Price } from '../components/ui/Primitives';

import { ProductCard } from '../components/ui/ProductCard';
import { BESTSELLER_SLUGS, productBySlug, type Product } from '../data/products';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';

export default function Wishlist() {
  const wish = useWishlist();
  const cart = useCart();
  const items = wish.slugs.map(productBySlug).filter((p): p is Product => !!p);
  const suggestions = BESTSELLER_SLUGS.filter((s) => !wish.slugs.includes(s)).slice(0, 4).map(productBySlug).filter((p): p is Product => !!p);

  const moveAll = () => {
    items.filter((p) => p.inStock).forEach((p) => cart.add(p.slug, 1, p.options?.[0]?.values[0], false));
  };

  return (
    <Page title="Wishlist">
      <PageHero eyebrow="Saved for later" title={<>Your <em className="text-terracotta">Wishlist</em></>} copy={items.length ? `${items.length} thoughtful ${items.length === 1 ? 'piece' : 'pieces'} saved. Your wishlist is stored on this device.` : 'Tap the heart on any product to save it here.'} crumbs={[{ label: 'Wishlist' }]} />

      <section className="bg-ivory py-14 sm:py-20">
        <div className="container-x">
          {items.length === 0 ? (
            <div className="paper mx-auto flex max-w-2xl flex-col items-center rounded-2xl px-6 py-16 text-center">
              <h2 className="mt-4 text-[1.75rem]">Nothing saved yet</h2>
              <p className="mt-2 max-w-sm text-ink/65">Explore the collection and save the pieces you love.</p>
              <Link to="/shop" className="btn-primary mt-7">Explore the shop</Link>
            </div>
          ) : (
            <>
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <p className="text-[14px] text-ink/65">{items.length} saved {items.length === 1 ? 'item' : 'items'}</p>
                <button type="button" onClick={moveAll} className="btn-primary !py-3"><ShoppingBag className="h-4 w-4" /> Add all to bag</button>
              </div>
              <ul className="divide-y divide-beige border-y border-beige">
                <AnimatePresence initial={false}>
                  {items.map((p) => (
                    <motion.li key={p.id} layout exit={{ opacity: 0, x: -30 }} className="grid grid-cols-[88px_1fr] gap-4 py-6 sm:grid-cols-[120px_1fr_auto] sm:items-center sm:gap-6">
                      <Link to={`/product/${p.slug}`} className="aspect-[4/5] overflow-hidden rounded-2xl bg-cream">
                        <img src={p.images[0]} alt={p.name} className="h-full w-full object-cover" />
                      </Link>
                      <div className="min-w-0">
                        <div className="flex flex-wrap gap-1.5">{p.badge && <Badge label={p.badge} />}{!p.inStock && <Badge label="Sold out" />}</div>
                        <Link to={`/product/${p.slug}`} className="mt-2 block font-serif text-2xl text-forest hover:text-terracotta">{p.name}</Link>
                        <p className="mt-1 line-clamp-2 text-[14px] text-ink/60">{p.short}</p>
                        <div className="mt-2"><Price product={p} /></div>
                      </div>
                      <div className="col-span-2 flex gap-2 sm:col-span-1">
                        <button type="button" disabled={!p.inStock} onClick={() => { cart.add(p.slug, 1, p.options?.[0]?.values[0]); wish.remove(p.slug); }} className="btn-primary flex-1 !px-5 !py-3 sm:flex-none">
                          <ShoppingBag className="h-4 w-4" /> {p.inStock ? 'Move to bag' : 'Sold out'}
                        </button>
                        <button type="button" onClick={() => wish.toggle(p.slug)} aria-label={`Remove ${p.name}`} className="grid h-12 w-12 place-items-center rounded-full border border-beige text-ink/60 transition hover:border-terracotta hover:text-terracotta">
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            </>
          )}
        </div>
      </section>

      {suggestions.length > 0 && (
        <section className="paper py-16 sm:py-20">
          <div className="container-x">
            <h2 className="text-center text-[1.75rem]">You might also love</h2>
            <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
              {suggestions.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        </section>
      )}
    </Page>
  );
}
