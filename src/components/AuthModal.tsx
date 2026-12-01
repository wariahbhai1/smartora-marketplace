'use client';

import React, { useState } from 'react';
import { X, ShieldCheck } from 'lucide-react';
import { useStore } from '@/context/StoreContext';

type Currency = 'INR' | 'USD' | 'AED' | 'SAR';

type AuthResponse = {
  error?: string;
  user?: {
    fullName: string;
    role: string;
  };
};

export default function AuthModal() {
  const { authModal, setAuthModal, notify } = useStore();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [countryCode, setCountryCode] = useState('IN');
  const [preferredCurrency, setPreferredCurrency] = useState<Currency>('INR');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!authModal.open) return null;
  const isRegister = authModal.mode === 'register';

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(isRegister ? '/api/auth/register' : '/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(isRegister
          ? { fullName, email, password, countryCode, preferredCurrency }
          : { email, password }),
      });
      const data = await response.json() as AuthResponse;
      if (!response.ok) {
        setError(data.error || 'Authentication failed.');
        return;
      }
      if (!data.user) {
        setError('Authentication response was incomplete.');
        return;
      }
      setAuthModal({ open: false, mode: 'login' });
      notify(`Welcome, ${data.user.fullName} (${data.user.role})!`);
      window.location.reload();
    } catch {
      setError('Network error while connecting to SMARTORA auth.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget) setAuthModal({ ...authModal, open: false }); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="auth-title" className="w-full max-w-md space-y-5 rounded-3xl border border-gold/40 bg-charcoal p-6 sm:p-8">
        <div className="flex items-start justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-gold">SMARTORA Account</span>
            <h2 id="auth-title" className="mt-1 font-display text-2xl font-bold text-white">{isRegister ? 'Create Global Account' : 'Sign In to SMARTORA'}</h2>
          </div>
          <button type="button" aria-label="Close authentication dialog" onClick={() => setAuthModal({ ...authModal, open: false })} className="p-1.5 text-silver hover:text-white"><X className="h-5 w-5" /></button>
        </div>

        {error && <div role="alert" className="rounded-xl border border-red-500/40 bg-red-950/60 p-3 text-xs text-red-200">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && <input type="text" required minLength={2} maxLength={120} autoComplete="name" value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder="Full Name" className="w-full rounded-xl border border-white/15 bg-obsidian px-3.5 py-2.5 text-sm text-white outline-none placeholder:text-silver/50 focus:border-gold" />}
          <input type="email" required maxLength={180} autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email Address" aria-label="Email address" className="w-full rounded-xl border border-white/15 bg-obsidian px-3.5 py-2.5 text-sm text-white outline-none placeholder:text-silver/50 focus:border-gold" />
          <input type="password" required minLength={8} maxLength={128} autoComplete={isRegister ? 'new-password' : 'current-password'} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Password" aria-label="Password" className="w-full rounded-xl border border-white/15 bg-obsidian px-3.5 py-2.5 text-sm text-white outline-none placeholder:text-silver/50 focus:border-gold" />
          {isRegister && <div className="grid grid-cols-2 gap-3">
            <select aria-label="Country" value={countryCode} onChange={(event) => setCountryCode(event.target.value)} className="rounded-xl border border-white/15 bg-obsidian px-3.5 py-2.5 text-xs text-white">
              <option value="IN">India</option><option value="US">United States</option><option value="AE">UAE</option><option value="SA">Saudi Arabia</option>
            </select>
            <select aria-label="Preferred display currency" value={preferredCurrency} onChange={(event) => setPreferredCurrency(event.target.value as Currency)} className="rounded-xl border border-white/15 bg-obsidian px-3.5 py-2.5 text-xs text-white">
              <option value="INR">INR</option><option value="USD">USD</option><option value="AED">AED</option><option value="SAR">SAR</option>
            </select>
          </div>}
          <button type="submit" disabled={loading} className="w-full rounded-xl bg-gold py-3.5 text-sm font-bold text-obsidian transition-colors hover:bg-gold-light disabled:opacity-50">{loading ? 'Please wait...' : isRegister ? 'Create Account' : 'Sign In'}</button>
        </form>
        <div className="flex items-center justify-between border-t border-white/10 pt-4 text-xs text-silver">
          <span className="inline-flex items-center gap-1 text-gold"><ShieldCheck className="h-4 w-4" /> PBKDF2 + HttpOnly Session</span>
          <button type="button" onClick={() => { setError(null); setAuthModal({ open: true, mode: isRegister ? 'login' : 'register' }); }} className="font-semibold text-white hover:text-gold">{isRegister ? 'Already registered? Sign in' : 'Need an account? Register'}</button>
        </div>
      </section>
    </div>
  );
}
