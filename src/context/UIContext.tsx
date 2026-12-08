import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';

interface Toast {
  id: number;
  message: string;
}

interface UICtx {
  cartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  searchOpen: boolean;
  setSearchOpen: (v: boolean) => void;
  quickView: string | null;
  setQuickView: (slug: string | null) => void;
  toasts: Toast[];
  toast: (message: string) => void;
}

const Ctx = createContext<UICtx | null>(null);

export function UIProvider({ children }: { children: ReactNode }) {
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickView, setQuickView] = useState<string | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const idRef = useRef(0);

  const toast = useCallback((message: string) => {
    const id = ++idRef.current;
    setToasts((t) => [...t.slice(-2), { id, message }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2800);
  }, []);
  const openCart = useCallback(() => {
    setQuickView(null);
    setCartOpen(true);
  }, []);
  const closeCart = useCallback(() => setCartOpen(false), []);

  const value = useMemo(
    () => ({ cartOpen, openCart, closeCart, searchOpen, setSearchOpen, quickView, setQuickView, toasts, toast }),
    [cartOpen, openCart, closeCart, searchOpen, quickView, toasts, toast],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useUI = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error('useUI must be used inside UIProvider');
  return c;
};
