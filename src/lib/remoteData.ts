import { CATEGORIES, PRODUCTS, type Category, type Product } from '../data/products';
import { SITE } from '../data/site';
import { api, mediaUrl } from './api';

type Settings = Partial<{
  announcement: string; tagline: string; phone: string; email: string; whatsapp: string; address: string[];
  social: Partial<typeof SITE.social>; heroTitle: string; heroAccent: string; heroCopy: string;
  showDemoNotice: boolean; freeShippingThreshold: number; flatShipping: number;
}>;

/**
 * Loads the live catalogue and site settings from the API and swaps them into the
 * existing data modules *in place*, so every page keeps working unchanged.
 * If the API is unreachable (or slow), the site falls back to the bundled data.
 */
export async function loadRemoteData(timeoutMs = 3500) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const [catalog, s] = await Promise.all([
      api<{ categories: Category[]; products: Product[] }>('/api/catalog', { signal: ctrl.signal }),
      api<{ settings: Settings }>('/api/settings', { signal: ctrl.signal }),
    ]);
    if (catalog?.categories?.length) {
      CATEGORIES.splice(0, CATEGORIES.length, ...catalog.categories.map((c) => ({ ...c, image: mediaUrl(c.image), heroImage: mediaUrl(c.heroImage) })));
    }
    if (catalog?.products) {
      PRODUCTS.splice(0, PRODUCTS.length, ...catalog.products.map((p) => ({ ...p, images: p.images.length ? p.images.map(mediaUrl) : ['/eco-planner.jpg'] })));
    }
    const st = s?.settings ?? {};
    const clean = Object.fromEntries(Object.entries(st).filter(([, v]) => v !== undefined && v !== null && v !== ''));
    Object.assign(SITE, clean, { social: { ...SITE.social, ...(st.social ?? {}) } });
    if (st.phone) SITE.phoneHref = `tel:${st.phone.replace(/[^\d+]/g, '')}`;
  } catch {
    /* keep bundled defaults */
  } finally {
    clearTimeout(timer);
  }
}
