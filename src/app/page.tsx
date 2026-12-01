const highlights = [
  {
    number: '01',
    title: 'Considered design',
    description: 'A refined, effortless experience from the first look to the final detail.',
  },
  {
    number: '02',
    title: 'Curated discovery',
    description: 'Explore a world of exceptional products, all in one destination.',
  },
  {
    number: '03',
    title: 'Made for what’s next',
    description: 'A thoughtful marketplace designed to grow with your ambitions.',
  },
];

export default function HomePage() {
  return (
    <main className="overflow-hidden">
      <header className="relative z-10 border-b border-white/10">
        <nav
          aria-label="Main navigation"
          className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-8"
        >
          <a href="#home" className="font-display text-xl font-bold tracking-[0.2em] text-white">
            SMARTORA<span className="text-gold">.</span>
          </a>
          <a
            href="#discover"
            className="rounded-full border border-gold/50 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-gold transition hover:bg-gold hover:text-obsidian"
          >
            Discover
          </a>
        </nav>
      </header>

      <section id="home" className="relative isolate">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 -top-32 -z-10 h-[34rem] w-[34rem] rounded-full bg-gold/10 blur-[120px]"
        />
        <div className="mx-auto grid min-h-[660px] max-w-7xl items-center gap-14 px-6 py-24 lg:grid-cols-12 lg:px-8 lg:py-28">
          <div className="lg:col-span-7">
            <p className="mb-6 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.28em] text-gold">
              <span className="h-px w-9 bg-gold" />
              A new standard in discovery
            </p>
            <h1 className="max-w-3xl font-display text-5xl font-medium leading-[1.08] tracking-tight text-white sm:text-6xl lg:text-7xl">
              Everything you seek.
              <span className="mt-2 block italic text-gold">Smarter, by design.</span>
            </h1>
            <p className="mt-8 max-w-xl text-base leading-7 text-silver sm:text-lg">
              Welcome to a more considered marketplace. Discover exceptional finds and thoughtful
              essentials in one beautifully simple destination.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <a
                href="#discover"
                className="inline-flex items-center gap-3 rounded-full bg-gold px-7 py-3.5 text-sm font-bold text-obsidian transition hover:bg-gold-soft"
              >
                Explore SMARTORA <span aria-hidden="true">↗</span>
              </a>
              <span className="text-xs tracking-wide text-silver">A marketplace in the making</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-md lg:col-span-5 lg:max-w-none">
            <div className="absolute inset-5 rounded-[2rem] border border-gold/20" />
            <div className="relative flex aspect-[4/5] flex-col justify-between overflow-hidden rounded-[1.7rem] border border-white/10 bg-gradient-to-br from-[#252116] via-charcoal to-[#101010] p-8 shadow-glow sm:p-10">
              <div aria-hidden="true" className="absolute inset-0 opacity-30">
                <div className="absolute -right-12 top-16 h-64 w-64 rounded-full border border-gold/30" />
                <div className="absolute -right-2 top-26 h-52 w-52 rounded-full border border-gold/20" />
                <div className="absolute -right-20 top-8 h-80 w-80 rounded-full border border-gold/10" />
              </div>
              <div className="relative flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.24em] text-gold">
                <span>SMARTORA</span>
                <span>EST. 2026</span>
              </div>
              <div className="relative">
                <p className="mb-3 text-xs uppercase tracking-[0.25em] text-silver">The art of more</p>
                <p className="font-display text-4xl leading-tight text-white sm:text-5xl">
                  Find your
                  <br />
                  <span className="italic text-gold">next favorite.</span>
                </p>
              </div>
              <div className="relative flex items-end justify-between border-t border-white/15 pt-5">
                <span className="max-w-[13rem] text-xs leading-5 text-silver">
                  A world of possibility, thoughtfully brought together.
                </span>
                <span aria-hidden="true" className="text-2xl text-gold">✳</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="discover" className="border-y border-white/10 bg-white/[0.02]">
        <div className="mx-auto max-w-7xl px-6 py-20 lg:px-8 lg:py-24">
          <div className="mb-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">Our promise</p>
              <h2 className="mt-3 font-display text-3xl text-white sm:text-4xl">A better way to browse.</h2>
            </div>
            <p className="max-w-md text-sm leading-6 text-silver">
              SMARTORA is taking shape around the things that matter: clarity, quality, and the joy
              of finding something just right.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {highlights.map((item) => (
              <article key={item.number} className="rounded-2xl border border-white/10 bg-charcoal/70 p-7 sm:p-8">
                <span className="font-display text-sm italic text-gold">{item.number}</span>
                <h3 className="mt-7 font-display text-xl text-white">{item.title}</h3>
                <p className="mt-3 text-sm leading-6 text-silver">{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <footer className="mx-auto flex max-w-7xl flex-col gap-3 px-6 py-8 text-xs text-silver sm:flex-row sm:items-center sm:justify-between lg:px-8">
        <a href="#home" className="font-display font-bold tracking-[0.18em] text-white">
          SMARTORA<span className="text-gold">.</span>
        </a>
        <p>© {new Date().getFullYear()} SMARTORA. A marketplace in the making.</p>
      </footer>
    </main>
  );
}
