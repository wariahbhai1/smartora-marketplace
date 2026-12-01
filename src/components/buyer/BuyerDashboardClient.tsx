'use client';

import React, { useState } from 'react';
import { User, Package, LifeBuoy, CheckCircle2 } from 'lucide-react';

interface BuyerOrderSummary {
  id: string;
  orderNumber: string;
  status: string;
  currency: string;
  totalMinor: number;
  shippingStatus: string | null;
  trackingNumber: string | null;
  createdAt: string;
}

interface TicketSummary {
  id: string;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
}

type Currency = 'INR' | 'USD' | 'AED' | 'SAR';
type SupportTicketResponse = { ok: true; id: string } | { error: string };

function isSupportedCurrency(value: string): value is Currency {
  return value === 'INR' || value === 'USD' || value === 'AED' || value === 'SAR';
}

function isSupportTicketResponse(value: unknown): value is SupportTicketResponse {
  if (typeof value !== 'object' || value === null) return false;

  if ('ok' in value && value.ok === true && 'id' in value && typeof value.id === 'string') {
    return true;
  }

  return 'error' in value && typeof value.error === 'string';
}

export default function BuyerDashboardClient({
  user,
  initialOrders,
  initialTickets,
}: {
  user: {
    id: string;
    email: string;
    fullName: string;
    phone: string | null;
    countryCode: string;
    preferredCurrency: string;
  };
  initialOrders: BuyerOrderSummary[];
  initialTickets: TicketSummary[];
}) {
  const [fullName, setFullName] = useState(user.fullName);
  const [phone, setPhone] = useState(user.phone ?? '');
  const [countryCode, setCountryCode] = useState(user.countryCode);
  const [preferredCurrency, setPreferredCurrency] = useState<Currency>(
    isSupportedCurrency(user.preferredCurrency) ? user.preferredCurrency : 'INR'
  );
  const [profileMsg, setProfileMsg] = useState<string | null>(null);

  const [tickets, setTickets] = useState<TicketSummary[]>(initialTickets);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [ticketMsg, setTicketMsg] = useState<string | null>(null);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg(null);
    const res = await fetch('/api/buyer/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fullName, phone, countryCode, preferredCurrency }),
    });
    setProfileMsg(res.ok ? 'Profile updated.' : 'Could not update profile.');
  };

  const handleTicketSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTicketMsg(null);
    const res = await fetch('/api/buyer/support', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subject, message }),
    });
    const data: unknown = await res.json();
    if (!isSupportTicketResponse(data)) {
      setTicketMsg('Failed to create ticket.');
      return;
    }

    if (!res.ok) {
      setTicketMsg('error' in data ? data.error : 'Failed to create ticket.');
      return;
    }

    if (!('id' in data)) {
      setTicketMsg('Failed to create ticket.');
      return;
    }

    setTickets((prev) => [
      {
        id: data.id,
        subject,
        message,
        status: 'OPEN',
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
    setSubject('');
    setMessage('');
    setTicketMsg('Support ticket opened.');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
      <div className="border-b border-white/10 pb-6">
        <span className="text-xs font-bold uppercase tracking-[0.25em] text-gold">
          Buyer Dashboard
        </span>
        <h1 className="font-display text-3xl font-bold text-white mt-1">{fullName}</h1>
        <p className="text-sm text-silver mt-1">{user.email}</p>
      </div>

      <form
        onSubmit={handleProfileSave}
        className="bg-charcoal border border-white/10 rounded-2xl p-6 sm:p-8 space-y-5"
      >
        <div className="flex items-center gap-2">
          <User className="w-5 h-5 text-gold" />
          <h2 className="font-display text-xl font-bold text-white">
            Profile &amp; Currency Preferences
          </h2>
        </div>

        {profileMsg && (
          <p className="text-xs text-gold flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" /> {profileMsg}
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Full Name"
            className="bg-obsidian border border-white/15 rounded-xl px-4 py-2.5 text-sm text-white"
          />
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98765 43210"
            className="bg-obsidian border border-white/15 rounded-xl px-4 py-2.5 text-sm text-white"
          />
          <select
            value={countryCode}
            onChange={(e) => setCountryCode(e.target.value)}
            className="bg-obsidian border border-white/15 rounded-xl px-4 py-2.5 text-sm text-white"
          >
            <option value="IN">India (IN)</option>
            <option value="US">United States (US)</option>
            <option value="AE">UAE (AE)</option>
            <option value="SA">Saudi Arabia (SA)</option>
          </select>
          <select
            value={preferredCurrency}
            onChange={(e) => {
              if (isSupportedCurrency(e.target.value)) {
                setPreferredCurrency(e.target.value);
              }
            }}
            className="bg-obsidian border border-white/15 rounded-xl px-4 py-2.5 text-sm text-white"
          >
            <option value="INR">INR (₹)</option>
            <option value="USD">USD ($)</option>
            <option value="AED">AED</option>
            <option value="SAR">SAR</option>
          </select>
        </div>

        <button
          type="submit"
          className="bg-gold hover:bg-gold-light text-obsidian font-bold text-xs px-6 py-3 rounded-xl"
        >
          Save Profile
        </button>
      </form>

      <div className="bg-charcoal border border-white/10 rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-2">
          <Package className="w-5 h-5 text-gold" />
          <h2 className="font-display text-xl font-bold text-white">Order History</h2>
        </div>

        {initialOrders.length === 0 ? (
          <p className="text-sm text-silver">No orders yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs uppercase text-silver">
                  <th className="py-3 px-4">Order #</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Total</th>
                  <th className="py-3 px-4">Tracking</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {initialOrders.map((o) => (
                  <tr key={o.id}>
                    <td className="py-3 px-4 font-mono text-white">{o.orderNumber}</td>
                    <td className="py-3 px-4 text-gold font-semibold">{o.status}</td>
                    <td className="py-3 px-4 text-white">
                      {o.currency} {(o.totalMinor / 100).toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-xs text-silver">
                      {o.shippingStatus} {o.trackingNumber ? `• ${o.trackingNumber}` : ''}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <form
          onSubmit={handleTicketSubmit}
          className="lg:col-span-5 bg-charcoal border border-white/10 rounded-2xl p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <LifeBuoy className="w-5 h-5 text-gold" />
            <h2 className="font-display text-xl font-bold text-white">New Support Ticket</h2>
          </div>
          {ticketMsg && <p className="text-xs text-gold">{ticketMsg}</p>}
          <input
            type="text"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Subject"
            className="w-full bg-obsidian border border-white/15 rounded-xl px-4 py-2.5 text-sm text-white"
          />
          <textarea
            rows={3}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Describe your request..."
            className="w-full bg-obsidian border border-white/15 rounded-xl px-4 py-2.5 text-sm text-white"
          />
          <button
            type="submit"
            className="w-full bg-gold hover:bg-gold-light text-obsidian font-bold text-xs py-3 rounded-xl"
          >
            Submit Ticket
          </button>
        </form>

        <div className="lg:col-span-7 bg-charcoal border border-white/10 rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-white">Support Tickets</h2>
          {tickets.length === 0 ? (
            <p className="text-sm text-silver">No support tickets found.</p>
          ) : (
            <div className="space-y-3">
              {tickets.map((t) => (
                <div
                  key={t.id}
                  className="bg-obsidian border border-white/10 rounded-xl p-4 space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-white">{t.subject}</p>
                    <span className="text-[11px] font-bold text-gold">{t.status}</span>
                  </div>
                  <p className="text-xs text-silver">{t.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
