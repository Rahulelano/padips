import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { Logo } from '../ui/Primitives';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useUI } from '../../context/UIContext';
import { SITE } from '../../data/site';
import { CATEGORIES } from '../../data/products';

export const SHOP_LINKS = [{ label: 'Shop All', to: '/shop' }, ...CATEGORIES.map((c) => ({ label: c.name, to: c.path }))];

const NAV = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/shop', dropdown: true },
  { label: 'About Us', to: '/about' },
  { label: 'Sustainability', to: '/sustainability' },
  { label: 'Corporate Solutions', to: '/corporate-solutions' },
  { label: 'Blog', to: '/blog' },
  { label: 'Contact', to: '/contact' },
];

export function AnnouncementBar() {
  return (
    <div className="bg-forest text-cream">
      <p className="container-x flex h-9 items-center justify-center text-center text-[12px] font-medium sm:text-[13px]">
        <Link to="/corporate-solutions#quote" className="transition hover:text-beige">{SITE.announcement} →</Link>
      </p>
    </div>
  );
}

const Count = ({ n }: { n: number }) =>
  n > 0 ? (
    <span className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-terracotta px-1 text-[10px] font-semibold text-white">
      {n > 99 ? '99+' : n}
    </span>
  ) : null;

const item = ({ isActive }: { isActive: boolean }) =>
  `block py-2.5 font-display text-[18px] font-semibold transition ${isActive ? 'text-forest' : 'text-ink hover:text-forest'}`;

const iconBtn = 'relative grid h-10 w-10 place-items-center rounded-full text-forest transition hover:bg-cream';
const desk = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-1 whitespace-nowrap px-2.5 py-2 text-[14.5px] transition xl:px-3.5 ${isActive ? 'font-medium text-forest' : 'text-ink/70 hover:text-forest'}`;

export function Header() {
  const { count } = useCart();
  const wish = useWishlist();
  const { openCart, setSearchOpen } = useUI();
  const [scrolled, setScrolled] = useState(false);
  const [mobile, setMobile] = useState(false);
  const loc = useLocation();

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => {
    setMobile(false);
  }, [loc.pathname, loc.search]);
  useEffect(() => {
    document.body.style.overflow = mobile ? 'hidden' : '';
    if (!mobile) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMobile(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobile]);

  return (
    <>
      <header className={`sticky top-0 z-40 border-b bg-ivory/95 backdrop-blur transition-shadow ${scrolled ? 'border-beige shadow-[0_4px_20px_-12px_rgba(41,56,45,.18)]' : 'border-beige/70'}`}>
        {/* Row 1: menu/search (left) · centred logo · account/wishlist/cart (right) */}
        <div className="container-x grid h-[72px] grid-cols-[1fr_auto_1fr] items-center gap-3 lg:h-[84px]">
          <div className="-ml-2 flex items-center">
            <button type="button" onClick={() => setMobile(true)} aria-label="Open menu" aria-expanded={mobile} className={`lg:hidden ${iconBtn}`}>
              <Menu className="h-5 w-5" />
            </button>
            <button type="button" onClick={() => setSearchOpen(true)} aria-label="Search products" className={iconBtn}>
              <Search className="h-[19px] w-[19px]" />
            </button>
          </div>

          <Logo heightClass="h-10 sm:h-12 lg:h-14" />

          <div className="-mr-2 flex items-center justify-end">
            <Link to="/account" aria-label="Account and order tracking" className={`hidden sm:grid ${iconBtn}`}>
              <User className="h-[19px] w-[19px]" />
            </Link>
            <Link to="/wishlist" aria-label={`Wishlist (${wish.slugs.length})`} className={`hidden sm:grid ${iconBtn}`}>
              <Heart className="h-[19px] w-[19px]" />
              <Count n={wish.slugs.length} />
            </Link>
            <button type="button" onClick={openCart} aria-label={`Shopping bag (${count} ${count === 1 ? 'item' : 'items'})`} className={iconBtn}>
              <ShoppingBag className="h-[19px] w-[19px]" />
              <Count n={count} />
            </button>
          </div>
        </div>

        {/* Row 2 (desktop): centred navigation */}
        <div className="hidden border-t border-beige/60 lg:block">
          <nav aria-label="Primary" className="container-x flex h-12 justify-center">
            <ul className="flex items-center">
              {NAV.map((n) =>
                n.dropdown ? (
                  <li key={n.label} className="group relative">
                    <NavLink to={n.to} className={desk} aria-haspopup="true">
                      {n.label} <ChevronDown className="h-3.5 w-3.5 transition-transform group-hover:rotate-180" />
                    </NavLink>
                    <div className="invisible absolute left-1/2 top-full z-50 w-64 -translate-x-1/2 pt-2 opacity-0 transition-all duration-200 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                      <ul className="rounded-2xl border border-beige bg-ivory p-2 shadow-soft">
                        {SHOP_LINKS.map((s) => (
                          <li key={s.label}>
                            <Link to={s.to} className="block rounded-xl px-3.5 py-2 text-[14px] text-ink/75 transition hover:bg-cream hover:text-forest">{s.label}</Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </li>
                ) : (
                  <li key={n.label}>
                    <NavLink to={n.to} end={n.to === '/'} className={desk}>{n.label}</NavLink>
                  </li>
                ),
              )}
            </ul>
          </nav>
        </div>
      </header>

      {/* Menu drawer (all screen sizes) */}
      <AnimatePresence>
        {mobile && (
          <>
            <motion.div className="fixed inset-0 z-50 bg-ink/30" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMobile(false)} />
            <motion.aside
              role="dialog"
              aria-label="Menu"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.3, ease: 'easeOut' }}
              className="fixed inset-y-0 left-0 z-50 flex w-[85%] max-w-sm flex-col overflow-y-auto bg-ivory shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-beige px-5 py-4">
                <Logo />
                <button type="button" onClick={() => setMobile(false)} aria-label="Close menu" className={iconBtn}>
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="flex-1 px-5 py-4" aria-label="Primary">
                <ul>
                  <li><NavLink to="/" end className={item}>Home</NavLink></li>
                  <li>
                    <NavLink to="/shop" className={item}>Shop</NavLink>
                    <ul className="mt-1">
                      {SHOP_LINKS.map((s) => (
                        <li key={s.label}><Link to={s.to} className="block py-1.5 pl-3 text-[15px] text-ink/65 transition hover:text-forest">{s.label}</Link></li>
                      ))}
                    </ul>
                  </li>
                  {NAV.filter((n) => !n.dropdown && n.to !== '/').map((n) => (
                    <li key={n.label}><NavLink to={n.to} className={item}>{n.label}</NavLink></li>
                  ))}
                  <li className="mt-3 border-t border-beige pt-3"><Link to="/account" className="block py-2 text-[15px] text-ink/70 hover:text-forest">Account &amp; order tracking</Link></li>
                  <li><Link to="/wishlist" className="block py-2 text-[15px] text-ink/70 hover:text-forest">Wishlist ({wish.slugs.length})</Link></li>
                </ul>
              </nav>
              <div className="border-t border-beige px-5 py-5 text-[14px] text-ink/70">
                <a href={SITE.phoneHref} className="block font-medium text-forest">{SITE.phone}</a>
                <a href={`mailto:${SITE.email}`} className="mt-1 block">{SITE.email}</a>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
