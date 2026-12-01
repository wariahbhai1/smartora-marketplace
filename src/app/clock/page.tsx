'use client';

import { useEffect, useState } from 'react';

type TimeZone = {
  city: string;
  country: string;
  zone: string;
  note: string;
};

const timeZones: TimeZone[] = [
  { city: 'Mumbai', country: 'India', zone: 'Asia/Kolkata', note: 'IST · UTC+5:30' },
  { city: 'Dubai', country: 'United Arab Emirates', zone: 'Asia/Dubai', note: 'GST · UTC+4' },
  { city: 'Riyadh', country: 'Saudi Arabia', zone: 'Asia/Riyadh', note: 'AST · UTC+3' },
  { city: 'London', country: 'United Kingdom', zone: 'Europe/London', note: 'United Kingdom time' },
  { city: 'New York', country: 'United States', zone: 'America/New_York', note: 'Eastern time' },
  { city: 'Tokyo', country: 'Japan', zone: 'Asia/Tokyo', note: 'JST · UTC+9' },
];

function formatTime(date: Date, zone: string) {
  return new Intl.DateTimeFormat('en', {
    timeZone: zone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(date);
}

function formatDate(date: Date, zone: string) {
  return new Intl.DateTimeFormat('en', {
    timeZone: zone,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export default function WorldClockPage() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <main className="min-h-screen bg-obsidian px-5 py-10 text-white sm:px-8 sm:py-16">
      <div className="mx-auto max-w-6xl">
        <header className="mb-12 flex flex-col gap-6 border-b border-white/10 pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <a href="/" className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">
              SMARTORA
            </a>
            <p className="mt-8 text-xs font-semibold uppercase tracking-[0.28em] text-gold">One moment, everywhere</p>
            <h1 className="mt-3 font-display text-4xl tracking-tight sm:text-6xl">World clock</h1>
            <p className="mt-4 max-w-xl text-sm leading-6 text-silver sm:text-base">
              The current local time across cities around the world, kept in sync to the second.
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs text-silver" aria-live="polite">
            <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold opacity-50" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-gold" />
            </span>
            LIVE · UPDATES EVERY SECOND
          </div>
        </header>

        <section aria-label="Current time by city" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {timeZones.map((item, index) => (
            <article
              key={item.zone}
              className={`group rounded-2xl border border-white/10 bg-charcoal p-6 transition hover:border-gold/40 hover:shadow-glow sm:p-7 ${index === 0 ? 'border-gold/30' : ''}`}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl">{item.city}</h2>
                  <p className="mt-1 text-sm text-silver">{item.country}</p>
                </div>
                {index === 0 && (
                  <span className="rounded-full border border-gold/30 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-gold">
                    Featured
                  </span>
                )}
              </div>
              <p className="mt-8 font-mono text-4xl tabular-nums tracking-tight text-gold sm:text-[2.75rem]" aria-label={now ? formatTime(now, item.zone) : 'Loading current time'}>
                {now ? formatTime(now, item.zone) : '--:--:--'}
              </p>
              <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs text-silver">
                <span>{now ? formatDate(now, item.zone) : 'Loading date…'}</span>
                <span className="shrink-0 text-white/50">{item.note}</span>
              </div>
            </article>
          ))}
        </section>

        <footer className="mt-10 flex flex-col gap-2 border-t border-white/10 pt-6 text-xs text-silver sm:flex-row sm:items-center sm:justify-between">
          <span>All times shown in 24-hour format.</span>
          <a href="/" className="transition hover:text-gold">Back to SMARTORA ↗</a>
        </footer>
      </div>
    </main>
  );
}
