import type { Metadata } from 'next';
import React from 'react';
import './globals.css';
import { StoreProvider } from '@/context/StoreContext';

export const metadata: Metadata = {
  title: 'SMARTORA — EVERYTHING. SMARTER. | Global Luxury Marketplace',
  description:
    'Worldwide multi-vendor marketplace for smart electronics, luxury lifestyle, physical craft, and verified digital products.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="bg-obsidian text-white antialiased selection:bg-gold selection:text-obsidian min-h-screen flex flex-col">
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
