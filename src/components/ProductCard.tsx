'use client';

import React from 'react';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import { DemoProduct } from '@/data/storefront';
import { useStore } from '@/context/StoreContext';

export default function ProductCard({ product }: { product: DemoProduct }) {
  const { formatPrice, addToCart, wishlist, toggleWishlist } = useStore();
  const saved = wishlist.includes(product.id);
  return <article className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-charcoal transition-all hover:border-gold/50">
    <div><div className="relative aspect-[4/3] overflow-hidden bg-obsidian"><img src={product.image} alt={product.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" /><span className="absolute left-3 top-3 rounded-full border border-gold/40 bg-obsidian/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-gold">{product.productType} • Demo</span><button type="button" onClick={() => toggleWishlist(product.id)} aria-label={`${saved ? 'Remove' : 'Save'} ${product.title} ${saved ? 'from' : 'to'} wishlist`} className="absolute right-3 top-3 rounded-full border border-white/15 bg-obsidian/85 p-2 text-white hover:border-gold"><Heart className={`h-4 w-4 ${saved ? 'fill-gold text-gold' : ''}`} /></button></div>
      <div className="space-y-2 p-5"><div className="flex items-center justify-between text-[11px] text-silver"><span className="uppercase tracking-wider">{product.brand}</span><span className="inline-flex items-center gap-1 font-semibold text-gold"><Star className="h-3.5 w-3.5 fill-gold" />{product.rating.toFixed(1)} ({product.reviewsCount})</span></div><h3 className="font-display text-lg font-bold leading-snug text-white">{product.title}</h3><p className="line-clamp-2 text-xs text-silver">{product.summary}</p></div>
    </div><div className="flex items-center justify-between gap-3 border-t border-white/5 px-5 pb-5 pt-4"><span className="text-base font-bold text-gold">{formatPrice(product.priceINR)}</span><button type="button" onClick={() => addToCart(product)} className="inline-flex items-center gap-1.5 rounded-xl bg-gold px-4 py-2.5 text-xs font-bold text-obsidian transition-colors hover:bg-gold-light"><ShoppingBag className="h-3.5 w-3.5" /><span>Add to Bag</span></button></div>
  </article>;
}
