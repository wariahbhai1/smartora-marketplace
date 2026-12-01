'use client';

import React from 'react';
import { ArrowRight, LockKeyhole, X } from 'lucide-react';
import { useStore } from '@/context/StoreContext';

export default function AuthModal() {
  const { authModal, setAuthModal, notify } = useStore();
  if (!authModal.open) return null;
  const mode = authModal.mode;
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    notify('Authentication is not connected yet. No account was created or signed in.');
    setAuthModal({ ...authModal, open: false });
  };
  return <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget) setAuthModal({ ...authModal, open: false }); }}>
    <section role="dialog" aria-modal="true" aria-labelledby="auth-title" className="w-full max-w-md rounded-3xl border border-gold/30 bg-charcoal p-6 shadow-2xl sm:p-8">
      <div className="mb-6 flex items-start justify-between"><div><p className="text-[10px] font-bold uppercase tracking-[0.25em] text-gold">SMARTORA account</p><h2 id="auth-title" className="mt-2 font-display text-2xl font-bold text-white">{mode === 'login' ? 'Welcome back' : 'Join the marketplace'}</h2></div><button type="button" aria-label="Close dialog" onClick={() => setAuthModal({ ...authModal, open: false })} className="text-silver hover:text-white"><X className="h-5 w-5" /></button></div>
      <p className="mb-5 text-xs leading-5 text-silver">Preview only. Authentication, account storage, and seller verification are not implemented in Phase 1.</p>
      <form onSubmit={handleSubmit} className="space-y-4"><label className="block text-xs text-silver">Email address<input required type="email" autoComplete="email" className="mt-1.5 w-full rounded-xl border border-white/15 bg-obsidian px-4 py-3 text-sm text-white outline-none focus:border-gold" placeholder="you@example.com" /></label><label className="block text-xs text-silver">Password<input required minLength={8} type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} className="mt-1.5 w-full rounded-xl border border-white/15 bg-obsidian px-4 py-3 text-sm text-white outline-none focus:border-gold" placeholder="At least 8 characters" /></label><button type="submit" className="flex w-full items-center justify-center gap-2 rounded-xl bg-gold py-3.5 text-sm font-bold text-obsidian hover:bg-gold-light"><LockKeyhole className="h-4 w-4" />{mode === 'login' ? 'Preview sign in' : 'Preview registration'}<ArrowRight className="h-4 w-4" /></button></form>
      <button type="button" onClick={() => setAuthModal({ open: true, mode: mode === 'login' ? 'register' : 'login' })} className="mt-5 w-full text-center text-xs text-silver hover:text-gold">{mode === 'login' ? 'New to SMARTORA? Create an account' : 'Already registered? Sign in'}</button>
    </section>
  </div>;
}
