import { useEffect, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AnnouncementBar, Header } from './Header';
import { Footer } from './Footer';
import { trackPageView } from '../../lib/analytics';
import { CartDrawer, QuickView, SearchOverlay, Toasts } from './Overlays';
import { WhatsAppIcon } from '../ui/Primitives';
import { SITE, whatsappLink } from '../../data/site';
import { VoiceAssistant } from '../assistant/VoiceAssistant';

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only z-[70] rounded-full bg-forest px-4 py-2 text-cream focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>
      <AnnouncementBar />
      <Header />
      <main id="main" className="flex-1">{children}</main>
      <Footer />
      <CartDrawer />
      <SearchOverlay />
      <QuickView />
      <Toasts />
      <WhatsAppButton />
      <VoiceAssistant />
    </div>
  );
}

/**
 * Floating WhatsApp button. Kept small on phones and faded out while the page is
 * scrolling (and over the footer, which already lists every contact option),
 * so it never sits on top of product buttons or text.
 */
function WhatsAppButton() {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | undefined;
    const footerVisible = () => {
      const f = document.querySelector('footer');
      return !!f && f.getBoundingClientRect().top < window.innerHeight - 40;
    };
    const on = () => {
      setHidden(true);
      clearTimeout(t);
      t = setTimeout(() => setHidden(footerVisible()), 700);
    };
    window.addEventListener('scroll', on, { passive: true });
    return () => { window.removeEventListener('scroll', on); clearTimeout(t); };
  }, []);
  if (!SITE.whatsapp) return null;
  return (
    <a
      href={whatsappLink('Hello PADIPS! I would like to know more about your products.')}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat with PADIPS on WhatsApp"
      tabIndex={hidden ? -1 : 0}
      className={`fixed bottom-4 right-4 z-30 grid h-12 w-12 place-items-center rounded-full bg-forest text-cream shadow-soft ring-4 ring-ivory transition-all duration-300 hover:-translate-y-1 hover:bg-terracotta sm:bottom-5 sm:right-5 sm:h-14 sm:w-14 ${hidden ? 'pointer-events-none translate-y-4 opacity-0' : 'opacity-100'}`}
    >
      <WhatsAppIcon className="h-5 w-5 sm:h-6 sm:w-6" />
    </a>
  );
}

/** Fade/slide page transition + scroll-to-top + document title. */
function setMeta(selector: string, attr: string, key: string, content: string) {
  let el = document.head.querySelector<HTMLElement>(selector);
  if (!el) {
    el = document.createElement(selector.startsWith('link') ? 'link' : 'meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute(selector.startsWith('link') ? 'href' : 'content', content);
}

/** Page wrapper: sets title, meta description, Open Graph + canonical tags, and scroll position. */
export function Page({
  title,
  description,
  image,
  noindex,
  canonical,
  type = 'website',
  rawTitle,
  jsonLd,
  children,
}: {
  title: string;
  description?: string;
  image?: string;
  noindex?: boolean;
  canonical?: string;
  type?: 'website' | 'article';
  /** Use the title exactly as given (no " · PADIPS" suffix). */
  rawTitle?: boolean;
  jsonLd?: object;
  children: ReactNode;
}) {
  const { pathname, hash } = useLocation();
  const ldStr = jsonLd ? JSON.stringify(jsonLd) : '';
  useEffect(() => {
    const full = rawTitle ? title : title === 'Home' ? `${SITE.brand} — ${SITE.tagline}` : `${title} · ${SITE.brand}`;
    const desc = description ?? SITE.description;
    const abs = (u: string) => (/^https?:/.test(u) ? u : `${SITE.url}${u}`);
    document.title = full;
    setMeta('meta[name="description"]', 'name', 'description', desc);
    setMeta('meta[name="robots"]', 'name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow');
    setMeta('meta[property="og:title"]', 'property', 'og:title', full);
    setMeta('meta[property="og:description"]', 'property', 'og:description', desc);
    setMeta('meta[property="og:type"]', 'property', 'og:type', type);
    setMeta('meta[property="og:url"]', 'property', 'og:url', `${SITE.url}${pathname}`);
    if (image) setMeta('meta[property="og:image"]', 'property', 'og:image', abs(image));
    setMeta('link[rel="canonical"]', 'rel', 'canonical', canonical || `${SITE.url}${pathname}`);
    let ld = document.getElementById('page-jsonld');
    if (ldStr) {
      if (!ld) {
        ld = document.createElement('script');
        ld.id = 'page-jsonld';
        ld.setAttribute('type', 'application/ld+json');
        document.head.appendChild(ld);
      }
      ld.textContent = ldStr;
    } else ld?.remove();
    trackPageView(pathname);
  }, [title, description, image, noindex, canonical, type, rawTitle, ldStr, pathname]);
  useEffect(() => {
    if (hash) {
      const t = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120);
      return () => clearTimeout(t);
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname, hash]);
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  );
}
