import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#0B0B0B',
        charcoal: '#151515',
        gold: '#D4AF37',
        'gold-soft': '#E7CA70',
        silver: '#B7B7B7',
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'Arial', 'sans-serif'],
        display: ['var(--font-display)', 'Georgia', 'serif'],
      },
      boxShadow: {
        glow: '0 0 48px rgba(212, 175, 55, 0.12)',
      },
    },
  },
  plugins: [],
};

export default config;
