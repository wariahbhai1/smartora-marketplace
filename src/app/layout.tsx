import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SMARTORA | Everything. Smarter.',
  description:
    'Discover a more considered way to shop. SMARTORA brings exceptional finds together in one place.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-obsidian font-sans text-white antialiased">{children}</body>
    </html>
  );
}
