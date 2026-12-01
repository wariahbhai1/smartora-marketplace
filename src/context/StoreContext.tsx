'use client';

import React, { createContext, useContext, useMemo, useState } from 'react';
import { CURRENCIES, CurrencyCode, DEMO_PRODUCTS, DemoProduct } from '@/data/storefront';

export interface CartEntry { product: DemoProduct; quantity: number }
interface StoreContextValue {
  currency: CurrencyCode; setCurrency: (c: CurrencyCode) => void; formatPrice: (priceInINR: number) => string;
  cart: CartEntry[]; cartCount: number; cartSubtotalINR: number; isCartOpen: boolean; setIsCartOpen: (open: boolean) => void;
  addToCart: (product: DemoProduct) => void; updateQty: (productId: string, qty: number) => void; removeFromCart: (productId: string) => void;
  wishlist: string[]; toggleWishlist: (productId: string) => void; searchQuery: string; setSearchQuery: (q: string) => void;
  authModal: { open: boolean; mode: 'login' | 'register' }; setAuthModal: (state: { open: boolean; mode: 'login' | 'register' }) => void;
  activeNotice: string | null; notify: (msg: string) => void;
}
const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrency] = useState<CurrencyCode>('INR');
  const [cart, setCart] = useState<CartEntry[]>([{ product: DEMO_PRODUCTS[1], quantity: 1 }]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [wishlist, setWishlist] = useState<string[]>(['prod-1']);
  const [searchQuery, setSearchQuery] = useState('');
  const [authModal, setAuthModal] = useState<{ open: boolean; mode: 'login' | 'register' }>({ open: false, mode: 'login' });
  const [activeNotice, setActiveNotice] = useState<string | null>(null);

  const notify = (msg: string) => {
    setActiveNotice(msg);
    window.setTimeout(() => setActiveNotice((prev) => (prev === msg ? null : prev)), 3500);
  };
  const formatPrice = (priceInINR: number) => {
    const cfg = CURRENCIES[currency];
    const converted = priceInINR * cfg.rateFromINR;
    if (currency === 'INR') return `${cfg.symbol}${Math.round(converted).toLocaleString('en-IN')}`;
    return `${cfg.symbol}${converted.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };
  const addToCart = (product: DemoProduct) => {
    setCart((prev) => {
      const idx = prev.findIndex((item) => item.product.id === product.id);
      if (idx > -1) { const copy = [...prev]; copy[idx] = { ...copy[idx], quantity: copy[idx].quantity + 1 }; return copy; }
      return [...prev, { product, quantity: 1 }];
    });
    setIsCartOpen(true);
    notify(`Added “${product.title}” to bag (Demo preview).`);
  };
  const removeFromCart = (productId: string) => setCart((prev) => prev.filter((item) => item.product.id !== productId));
  const updateQty = (productId: string, qty: number) => {
    if (qty <= 0) { removeFromCart(productId); return; }
    setCart((prev) => prev.map((item) => item.product.id === productId ? { ...item, quantity: qty } : item));
  };
  const toggleWishlist = (productId: string) => setWishlist((prev) => {
    const exists = prev.includes(productId);
    notify(exists ? 'Removed from wishlist.' : 'Saved to wishlist (Demo session).');
    return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
  });
  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);
  const cartSubtotalINR = useMemo(() => cart.reduce((sum, item) => sum + item.product.priceINR * item.quantity, 0), [cart]);

  return <StoreContext.Provider value={{ currency, setCurrency, formatPrice, cart, cartCount, cartSubtotalINR, isCartOpen, setIsCartOpen, addToCart, updateQty, removeFromCart, wishlist, toggleWishlist, searchQuery, setSearchQuery, authModal, setAuthModal, activeNotice, notify }}>{children}</StoreContext.Provider>;
}
export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
