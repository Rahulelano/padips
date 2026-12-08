import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { finalPrice, productBySlug, type Product } from '../data/products';
import { SITE } from '../data/site';
import { useUI } from './UIContext';

export interface CartItem {
  key: string;
  slug: string;
  qty: number;
  option?: string;
}

export interface CartLine extends CartItem {
  product: Product;
  unit: number;
  total: number;
}

interface CartCtx {
  lines: CartLine[];
  count: number;
  subtotal: number;
  shipping: number;
  total: number;
  add: (slug: string, qty?: number, option?: string, openDrawer?: boolean) => void;
  remove: (key: string) => void;
  setQty: (key: string, qty: number) => void;
  clear: () => void;
}

const Ctx = createContext<CartCtx | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useLocalStorage<CartItem[]>('padips:cart', []);
  const { openCart, toast } = useUI();

  const add = useCallback(
    (slug: string, qty = 1, option?: string, openDrawer = true) => {
      const product = productBySlug(slug);
      if (!product || !product.inStock) return;
      const key = option ? `${slug}::${option}` : slug;
      setItems((prev) => {
        const found = prev.find((i) => i.key === key);
        if (found) return prev.map((i) => (i.key === key ? { ...i, qty: Math.min(99, i.qty + qty) } : i));
        return [...prev, { key, slug, qty, option }];
      });
      if (openDrawer) openCart();
      else toast(`${product.name} added to your bag`);
    },
    [setItems, openCart, toast],
  );

  const remove = useCallback((key: string) => setItems((p) => p.filter((i) => i.key !== key)), [setItems]);
  const setQty = useCallback(
    (key: string, qty: number) =>
      setItems((p) => (qty <= 0 ? p.filter((i) => i.key !== key) : p.map((i) => (i.key === key ? { ...i, qty: Math.min(99, qty) } : i)))),
    [setItems],
  );
  const clear = useCallback(() => setItems([]), [setItems]);

  const value = useMemo<CartCtx>(() => {
    const lines: CartLine[] = items
      .map((i) => {
        const product = productBySlug(i.slug);
        if (!product) return null;
        const unit = finalPrice(product);
        return { ...i, product, unit, total: unit * i.qty };
      })
      .filter((l): l is CartLine => l !== null);
    const subtotal = lines.reduce((s, l) => s + l.total, 0);
    const shipping = subtotal === 0 || subtotal >= SITE.freeShippingThreshold ? 0 : SITE.flatShipping;
    return {
      lines,
      count: lines.reduce((s, l) => s + l.qty, 0),
      subtotal,
      shipping,
      total: subtotal + shipping,
      add,
      remove,
      setQty,
      clear,
    };
  }, [items, add, remove, setQty, clear]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useCart = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error('useCart must be used inside CartProvider');
  return c;
};
