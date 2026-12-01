'use client';

import { useState } from 'react';

type AccountType = 'BUYER' | 'SELLER';
type AuthMode = 'login' | 'register';
interface AccountAuthFormProps { accountType: AccountType; mode: AuthMode }
interface AuthApiResponse {
  error?: string;
  redirectTo?: string | null;
  user?: { fullName: string; role: string };
}

export default function AccountAuthForm({ accountType, mode }: AccountAuthFormProps) {
  const isSeller = accountType === 'SELLER';
  const isRegistration = mode === 'register';
  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [email, setEmail] = useState('');
  const [countryCode, setCountryCode] = useState('IN');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    if (isRegistration && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const endpoint = isRegistration
        ? isSeller ? '/api/auth/register/seller' : '/api/auth/register'
        : '/api/auth/login';
      const payload = isRegistration
        ? isSeller
          ? { fullName, businessName, storeName: businessName, email, password, confirmPassword, countryCode }
          : { fullName, email, password, confirmPassword, countryCode }
        : { email, password, expectedRole: accountType };
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result: AuthApiResponse = await response.json();
      if (!response.ok) {
        setError(result.error || 'We could not complete your request. Please check your details.');
        return;
      }
      if (!result.user || !result.redirectTo) {
        setError('Authentication response was incomplete. Please try again.');
        return;
      }
      window.location.assign(result.redirectTo);
    } catch {
      setError('Network error while connecting to SMARTORA. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  const roleName = isSeller ? 'Seller' : 'Buyer';
  return (
    <main className="flex min-h-screen items-center justify-center bg-obsidian px-4 py-10 text-white">
      <section className="w-full max-w-md space-y-6 rounded-3xl border border-gold/40 bg-charcoal p-6 shadow-2xl sm:p-8">
        <a href="/" className="text-xs font-bold uppercase tracking-[0.25em] text-gold">SMARTORA</a>
        <div>
          <p className="mt-3 text-xs uppercase tracking-[0.2em] text-silver">{roleName} account</p>
          <h1 className="mt-1 font-display text-2xl font-bold">{isRegistration ? `Create ${roleName} Account` : `${roleName} Sign In`}</h1>
        </div>
        {error && <p role="alert" className="rounded-xl border border-red-500/40 bg-red-950/60 p-3 text-sm text-red-200">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegistration && <label className="block space-y-1.5 text-sm"><span>Full name</span><input required minLength={2} maxLength={120} autoComplete="name" value={fullName} onChange={(event) => setFullName(event.target.value)} className="w-full rounded-xl border border-white/15 bg-obsidian px-4 py-3" /></label>}
          {isRegistration && isSeller && <label className="block space-y-1.5 text-sm"><span>Business / store name</span><input required minLength={2} maxLength={150} autoComplete="organization" value={businessName} onChange={(event) => setBusinessName(event.target.value)} className="w-full rounded-xl border border-white/15 bg-obsidian px-4 py-3" /></label>}
          <label className="block space-y-1.5 text-sm"><span>Email address</span><input required type="email" maxLength={180} autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className="w-full rounded-xl border border-white/15 bg-obsidian px-4 py-3" /></label>
          {isRegistration && <label className="block space-y-1.5 text-sm"><span>Country</span><select required value={countryCode} onChange={(event) => setCountryCode(event.target.value)} className="w-full rounded-xl border border-white/15 bg-obsidian px-4 py-3"><option value="IN">India</option><option value="US">United States</option><option value="AE">United Arab Emirates</option><option value="SA">Saudi Arabia</option></select></label>}
          <label className="block space-y-1.5 text-sm"><span>Password</span><input required type="password" minLength={isRegistration ? 8 : 1} maxLength={128} autoComplete={isRegistration ? 'new-password' : 'current-password'} value={password} onChange={(event) => setPassword(event.target.value)} className="w-full rounded-xl border border-white/15 bg-obsidian px-4 py-3" /></label>
          {isRegistration && <label className="block space-y-1.5 text-sm"><span>Confirm password</span><input required type="password" minLength={8} maxLength={128} autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} className="w-full rounded-xl border border-white/15 bg-obsidian px-4 py-3" /></label>}
          <button type="submit" disabled={loading} className="w-full rounded-xl bg-gold py-3.5 text-sm font-bold text-obsidian hover:bg-gold-light disabled:opacity-50">{loading ? 'Please wait…' : isRegistration ? 'Create account' : 'Sign in'}</button>
        </form>
        <nav aria-label="Account options" className="space-y-2 border-t border-white/10 pt-4 text-sm text-silver">
          <p>{isRegistration ? 'Already have an account?' : 'New to SMARTORA?'} <a className="font-semibold text-gold hover:underline" href={`/${accountType.toLowerCase()}/${isRegistration ? 'login' : 'register'}`}>{isRegistration ? 'Sign in' : 'Create account'}</a></p>
          <p>Looking for the {isSeller ? 'buyer' : 'seller'} account flow? <a className="font-semibold text-gold hover:underline" href={`/${isSeller ? 'buyer' : 'seller'}/${mode}`}>Continue here</a></p>
        </nav>
      </section>
    </main>
  );
}
