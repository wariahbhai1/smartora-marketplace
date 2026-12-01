'use client';

import React, { useMemo, useState } from 'react';
import { Search, Heart, ShoppingBag, Globe, User, Sparkles, X } from 'lucide-react';
import { CURRENCIES, CurrencyCode, DEMO_PRODUCTS } from '@/data/storefront';
import { useStore } from '@/context/StoreContext';

export default function Navbar() {
  const { currency, setCurrency, formatPrice, cartCount, setIsCartOpen, wishlist, searchQuery, setSearchQuery, addToCart, setAuthModal, activeNotice, notify } = useStore();
  const [searchFocused, setSearchFocused] = useState(false);
  const suggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return DEMO_PRODUCTS.filter((p) => p.title.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)).slice(0, 4);
  }, [searchQuery]);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-obsidian/95 backdrop-blur">
      <div className="border-b border-gold/25 bg-charcoal px-4 py-2 text-center text-xs tracking-wide text-silver">
        <span className="mr-2 font-semibold uppercase tracking-widest text-gold">SMARTORA • EVERYTHING. SMARTER.</span>
        <span>Curated Physical &amp; Digital Commerce • Demo Preview Catalog Active</span>
      </div>
      {activeNotice && <div role="status" className="bg-gold px-4 py-1.5 text-center text-xs font-semibold text-obsidian">{activeNotice}</div>}
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <a href="#home" className="flex flex-col" aria-label="SMARTORA home">
          <span className="font-display text-2xl font-bold tracking-[0.22em] text-gold">SMARTORA</span>
          <span className="text-[10px] uppercase tracking-[0.28em] text-silver">EVERYTHING. SMARTER.</span>
        </a>
        <nav aria-label="Main navigation" className="hidden items-center gap-6 text-xs uppercase tracking-widest text-silver lg:flex">
          <a href="#categories" className="transition-colors hover:text-gold">Categories</a><a href="#trending" className="transition-colors hover:text-gold">Trending</a><a href="#digital" className="transition-colors hover:text-gold">Digital</a><a href="#luxury" className="transition-colors hover:text-gold">Luxury</a><a href="#sell" className="transition-colors hover:text-gold">Sell on SMARTORA</a>
        </nav>
        <div className="relative min-w-[220px] flex-1 lg:max-w-md">
          <div className="relative"><Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-silver" /><input type="search" value={searchQuery} onFocus={() => setSearchFocused(true)} onBlur={() => window.setTimeout(() => setSearchFocused(false), 180)} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search watches, audio, templates..." aria-label="Search demo catalog" className="w-full rounded-full border border-white/15 bg-charcoal py-2 pl-10 pr-9 text-xs text-white placeholder:text-silver/60 focus:border-gold focus:outline-none" />{searchQuery && <button type="button" onClick={() => setSearchQuery('')} aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 text-silver hover:text-white"><X className="h-3.5 w-3.5" /></button>}</div>
          {searchFocused && searchQuery && <div className="absolute left-0 right-0 z-50 mt-2 overflow-hidden rounded-2xl border border-gold/40 bg-charcoal shadow-2xl">{suggestions.length ? suggestions.map((item) => <button key={item.id} type="button" onMouseDown={() => addToCart(item)} className="flex w-full items-center justify-between border-b border-white/5 px-4 py-3 text-left hover:bg-white/5 last:border-0"><span><span className="block text-xs font-semibold text-white">{item.title}</span><span className="text-[11px] text-silver">{item.brand} • {item.productType}</span></span><span className="text-xs font-bold text-gold">{formatPrice(item.priceINR)}</span></button>) : <p className="px-4 py-3 text-xs text-silver">No demo products match “{searchQuery}”.</p>}</div>}
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <label className="flex items-center gap-1.5 rounded-full border border-white/15 bg-charcoal px-2.5 py-1.5 text-xs text-silver"><Globe className="h-3.5 w-3.5 text-gold" /><select aria-label="Select display currency (demo rates)" value={currency} onChange={(e) => setCurrency(e.target.value as CurrencyCode)} className="cursor-pointer bg-transparent font-semibold text-white focus:outline-none">{Object.values(CURRENCIES).map((c) => <option key={c.code} value={c.code} className="bg-charcoal text-white">{c.code}</option>)}</select></label>
          <button type="button" onClick={() => setAuthModal({ open: true, mode: 'login' })} className="hidden items-center gap-1.5 px-2.5 py-1.5 text-xs text-silver hover:text-gold sm:inline-flex"><User className="h-4 w-4" /><span>Login</span></button>
          <button type="button" onClick={() => setAuthModal({ open: true, mode: 'register' })} className="hidden items-center gap-1 rounded-full border border-gold/40 px-3 py-1.5 text-xs font-semibold text-gold transition-colors hover:bg-gold hover:text-obsidian md:inline-flex"><Sparkles className="h-3.5 w-3.5" /><span>Register</span></button>
          <button type="button" aria-label={`Wishlist, ${wishlist.length} saved`} onClick={() => notify(`${wishlist.length} item${wishlist.length === 1 ? '' : 's'} saved in this demo session.`)} className="relative rounded-full border border-white/10 bg-charcoal p-2 text-silver hover:border-gold hover:text-gold"><Heart className="h-4 w-4" />{wishlist.length > 0 && <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-gold text-[10px] font-bold text-obsidian">{wishlist.length}</span>}</button>
          <button type="button" onClick={() => setIsCartOpen(true)} aria-label={`Shopping bag, ${cartCount} items`} className="inline-flex items-center gap-2 rounded-full bg-gold px-3 py-2 text-xs font-bold text-obsidian transition-colors hover:bg-gold-light sm:px-4"><ShoppingBag className="h-4 w-4" /><span>{cartCount}</span></button>
        </div>
      </div>
    </header>
  );
}
