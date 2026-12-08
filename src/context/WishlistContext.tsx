import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { productBySlug } from '../data/products';
import { useUI } from './UIContext';

interface WishCtx {
  slugs: string[];
  has: (slug: string) => boolean;
  toggle: (slug: string) => void;
  remove: (slug: string) => void;
}

const Ctx = createContext<WishCtx | null>(null);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [slugs, setSlugs] = useLocalStorage<string[]>('padips:wishlist', []);
  const { toast } = useUI();

  const toggle = useCallback(
    (slug: string) => {
      const name = productBySlug(slug)?.name ?? 'Item';
      const exists = slugs.includes(slug);
      toast(exists ? `${name} removed from wishlist` : `${name} saved to wishlist`);
      setSlugs((prev) => (prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]));
    },
    [slugs, setSlugs, toast],
  );
  const remove = useCallback((slug: string) => setSlugs((p) => p.filter((s) => s !== slug)), [setSlugs]);

  const value = useMemo(() => ({ slugs, has: (s: string) => slugs.includes(s), toggle, remove }), [slugs, toggle, remove]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useWishlist = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error('useWishlist must be used inside WishlistProvider');
  return c;
};
