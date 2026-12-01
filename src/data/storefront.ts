export type CurrencyCode = 'INR' | 'USD' | 'AED' | 'SAR';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  label: string;
  rateFromINR: number;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  INR: { code: 'INR', symbol: '₹', label: 'India (INR)', rateFromINR: 1 },
  USD: { code: 'USD', symbol: '$', label: 'Global (USD)', rateFromINR: 0.0118 },
  AED: { code: 'AED', symbol: 'AED ', label: 'UAE (AED)', rateFromINR: 0.0433 },
  SAR: { code: 'SAR', symbol: 'SAR ', label: 'Saudi Arabia (SAR)', rateFromINR: 0.0442 },
};

export interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  image: string;
}

export interface DemoProduct {
  id: string;
  title: string;
  slug: string;
  brand: string;
  category: string;
  productType: 'PHYSICAL' | 'DIGITAL';
  priceINR: number;
  rating: number;
  reviewsCount: number;
  badge: 'TRENDING' | 'BEST_SELLER' | 'NEW_ARRIVAL' | 'LUXURY' | 'DIGITAL';
  image: string;
  summary: string;
}

export const CATEGORIES: CategoryItem[] = [
  { id: 'cat-1', name: 'Smart Electronics', slug: 'smart-electronics', tagline: 'Precision audio, wearables & connected hardware', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80' },
  { id: 'cat-2', name: 'Mobile Accessories', slug: 'mobile-accessories', tagline: 'Mag-safe leather, GaN chargers & optics', image: 'https://images.unsplash.com/photo-1601593346740-925612772716?auto=format&fit=crop&w=800&q=80' },
  { id: 'cat-3', name: 'Smart Home', slug: 'smart-home', tagline: 'Ambient lighting, climate & spatial control', image: 'https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=800&q=80' },
  { id: 'cat-4', name: 'Luxury Lifestyle', slug: 'luxury-lifestyle', tagline: 'Architectural objects & collector editions', image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80' },
  { id: 'cat-5', name: 'Fashion & Accessories', slug: 'fashion-accessories', tagline: 'Tailored essentials & structured leather', image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80' },
  { id: 'cat-6', name: 'Watches', slug: 'watches', tagline: 'Chronographs & minimalist dress timepieces', image: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=800&q=80' },
  { id: 'cat-7', name: 'Digital Products', slug: 'digital-products', tagline: 'UI kits, business systems & creator assets', image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80' },
  { id: 'cat-8', name: 'E-books & Educational Products', slug: 'ebooks-education', tagline: 'Executive playbooks, guides & workbooks', image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80' },
];

export const FEATURED_BRANDS = [
  'AURELIA HOROLOGY', 'KINETIC AUDIO', 'MONOLITH LABS', 'VELOURA ATELIER', 'NEXUS DIGITAL', 'SOLIS HOME',
];

export const DEMO_PRODUCTS: DemoProduct[] = [
  { id: 'prod-1', title: 'Aurelia Sovereign Automatic Watch', slug: 'aurelia-sovereign-automatic-watch', brand: 'AURELIA HOROLOGY', category: 'Watches', productType: 'PHYSICAL', priceINR: 48500, rating: 4.9, reviewsCount: 128, badge: 'LUXURY', image: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=800&q=80', summary: 'Sapphire crystal, brushed obsidian steel case, and hand-stitched calfskin strap.' },
  { id: 'prod-2', title: 'Kinetic Studio ANC Reference Headphones', slug: 'kinetic-studio-anc-headphones', brand: 'KINETIC AUDIO', category: 'Smart Electronics', productType: 'PHYSICAL', priceINR: 24999, rating: 4.8, reviewsCount: 244, badge: 'BEST_SELLER', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80', summary: 'Lossless wireless spatial audio with titanium drivers and 42-hour battery endurance.' },
  { id: 'prod-3', title: 'Global Marketplace Financial & Ledger OS (XLSX + PDF)', slug: 'global-marketplace-financial-ledger-os', brand: 'NEXUS DIGITAL', category: 'Digital Products', productType: 'DIGITAL', priceINR: 2999, rating: 5.0, reviewsCount: 89, badge: 'DIGITAL', image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80', summary: 'Multi-currency P&L sheets, commission trackers, and founder operating templates.' },
  { id: 'prod-4', title: 'Veloura Full-Grain Weekender Duffel', slug: 'veloura-full-grain-weekender-duffel', brand: 'VELOURA ATELIER', category: 'Fashion & Accessories', productType: 'PHYSICAL', priceINR: 18500, rating: 4.7, reviewsCount: 64, badge: 'TRENDING', image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80', summary: 'Cabin-ready leather carryall with solid brass hardware and dedicated tech sleeve.' },
  { id: 'prod-5', title: 'Monolith 140W GaN Pro Charging Dock', slug: 'monolith-140w-gan-charging-dock', brand: 'MONOLITH LABS', category: 'Mobile Accessories', productType: 'PHYSICAL', priceINR: 6499, rating: 4.8, reviewsCount: 312, badge: 'NEW_ARRIVAL', image: 'https://images.unsplash.com/photo-1601593346740-925612772716?auto=format&fit=crop&w=800&q=80', summary: 'Simultaneous laptop, tablet, and smartphone fast charging in anodized charcoal.' },
  { id: 'prod-6', title: 'Modern Commerce Architecture Playbook (EPUB & PDF)', slug: 'modern-commerce-architecture-playbook', brand: 'NEXUS DIGITAL', category: 'E-books & Educational Products', productType: 'DIGITAL', priceINR: 1499, rating: 4.9, reviewsCount: 153, badge: 'DIGITAL', image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80', summary: 'Practical guide to catalog merchandising, multi-vendor operations, and unit economics.' },
];
