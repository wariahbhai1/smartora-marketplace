'use client';

import { useState } from 'react';

interface SellerDashboardClientProps {
  fullName: string;
  email: string;
  businessName: string;
  storeName: string;
  status: string;
}

export default function SellerDashboardClient({ fullName, email, businessName, storeName, status }: SellerDashboardClientProps) {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function logout() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/auth/logout', { method: 'POST' });
      if (!response.ok) throw new Error('Logout failed. Please try again.');
      window.location.assign('/');
    } catch {
      setError('Could not sign out. Please try again.');
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-obsidian px-4 py-10 text-white sm:px-6 lg:px-8">
      <section className="mx-auto w-full max-w-3xl space-y-6">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-6">
          <div><p className="text-xs font-bold uppercase tracking-[0.25em] text-gold">Seller dashboard</p><h1 className="mt-2 font-display text-3xl font-bold">Welcome, {fullName}</h1><p className="mt-1 text-sm text-silver">{email}</p></div>
          <button type="button" onClick={logout} disabled={loading} className="rounded-xl border border-white/20 px-4 py-2 text-sm hover:border-gold disabled:opacity-50">{loading ? 'Signing out…' : 'Sign out'}</button>
        </header>
        {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
        <section className="space-y-4 rounded-2xl border border-gold/30 bg-charcoal p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold">Store profile</h2>
          <dl className="grid gap-4 sm:grid-cols-2"><div><dt className="text-xs uppercase tracking-wider text-silver">Business</dt><dd className="mt-1">{businessName}</dd></div><div><dt className="text-xs uppercase tracking-wider text-silver">Store</dt><dd className="mt-1">{storeName}</dd></div><div><dt className="text-xs uppercase tracking-wider text-silver">Seller review status</dt><dd className="mt-1 font-semibold text-gold">{status}</dd></div></dl>
          {status === 'PENDING' && <p className="text-sm text-silver">Your seller profile is awaiting review. Store publishing remains disabled until approval.</p>}
        </section>
        <a href="/" className="inline-flex rounded-xl bg-gold px-5 py-3 text-sm font-bold text-obsidian">Return to SMARTORA</a>
      </section>
    </main>
  );
}
