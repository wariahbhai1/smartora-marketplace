'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  BarChart3,
  Wallet,
  TicketPercent,
  ShieldAlert,
  CheckCircle2,
  ArrowUpRight,
} from 'lucide-react';

interface AdminMetrics {
  totalUsers: number;
  totalOrders: number;
  gmvMinor: number;
  platformFeeMinor: number;
  sellerNetMinor: number;
  pendingSellers: number;
  pendingProducts: number;
  pendingRefunds: number;
}

interface PayoutItem {
  id: string;
  sellerId: string;
  businessName: string;
  amountMinor: number;
  currency: string;
  status: string;
  referenceNote: string | null;
}

interface CouponItem {
  id: string;
  code: string;
  discountPercent: number;
  maxDiscountMinor: number | null;
  isActive: boolean;
}

interface AuditLogItem {
  id: string;
  action: string;
  targetType: string;
  targetId: string;
  createdAt: string;
}

export default function AdminCommandClient({
  adminName,
  metrics,
  initialPayouts,
  initialCoupons,
  recentLogs,
}: {
  adminName: string;
  metrics: AdminMetrics;
  initialPayouts: PayoutItem[];
  initialCoupons: CouponItem[];
  recentLogs: AuditLogItem[];
}) {
  const [payoutList, setPayoutList] = useState<PayoutItem[]>(initialPayouts);
  const [couponList, setCouponList] = useState<CouponItem[]>(initialCoupons);
  const [code, setCode] = useState('');
  const [discountPercent, setDiscountPercent] = useState('10');
  const [maxDiscountMajor, setMaxDiscountMajor] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  const settlePayout = async (payoutId: string) => {
    setNotice(null);
    const res = await fetch(`/api/admin/payouts/${payoutId}/settle`, {
      method: 'POST',
    });
    const data = await res.json();
    if (res.ok) {
      setPayoutList((prev) =>
        prev.map((p) => (p.id === payoutId ? { ...p, status: 'SETTLED' } : p))
      );
      setNotice('Payout settled and seller ledger debited.');
    } else {
      setNotice(data.error || 'Could not settle payout.');
    }
  };

  const createCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    const res = await fetch('/api/admin/coupons', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code,
        discountPercent: Number(discountPercent),
        maxDiscountMinor: maxDiscountMajor
          ? Math.round(Number(maxDiscountMajor) * 100)
          : null,
        isActive: true,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setCouponList((prev) => [
        {
          id: data.id,
          code: data.code,
          discountPercent: Number(discountPercent),
          maxDiscountMinor: maxDiscountMajor
            ? Math.round(Number(maxDiscountMajor) * 100)
            : null,
          isActive: true,
        },
        ...prev,
      ]);
      setCode('');
      setMaxDiscountMajor('');
      setNotice(`Coupon ${data.code} created.`);
    } else {
      setNotice(data.error || 'Failed to create coupon.');
    }
  };

  const toggleCoupon = async (coupon: CouponItem) => {
    const res = await fetch('/api/admin/coupons', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: coupon.id, isActive: !coupon.isActive }),
    });
    if (res.ok) {
      setCouponList((prev) =>
        prev.map((c) => (c.id === coupon.id ? { ...c, isActive: !c.isActive } : c))
      );
    }
  };

  const fmt = (minor: number) => `₹${(minor / 100).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.25em] text-gold">
            SMARTORA Command Center
          </span>
          <h1 className="font-display text-3xl font-bold text-white mt-1">
            Platform Governance — {adminName}
          </h1>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/admin/sellers"
            className="inline-flex items-center gap-1.5 bg-charcoal hover:bg-charcoal-light border border-gold/40 text-gold text-xs font-bold px-4 py-2.5 rounded-xl"
          >
            <span>Seller KYC ({metrics.pendingSellers})</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            href="/admin/products"
            className="inline-flex items-center gap-1.5 bg-charcoal hover:bg-charcoal-light border border-white/15 hover:border-gold text-white text-xs font-bold px-4 py-2.5 rounded-xl"
          >
            <span>Product Queue ({metrics.pendingProducts})</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {notice && (
        <div className="bg-charcoal border border-gold/40 text-gold text-xs p-4 rounded-xl">
          {notice}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-charcoal border border-white/10 rounded-2xl p-5 space-y-1">
          <p className="text-[11px] uppercase tracking-wider text-silver flex items-center gap-1.5">
            <BarChart3 className="w-3.5 h-3.5 text-gold" /> Gross Merchandise Value
          </p>
          <p className="text-2xl font-bold text-white">{fmt(metrics.gmvMinor)}</p>
          <p className="text-xs text-silver">{metrics.totalOrders} orders • {metrics.totalUsers} users</p>
        </div>

        <div className="bg-charcoal border border-gold/30 rounded-2xl p-5 space-y-1">
          <p className="text-[11px] uppercase tracking-wider text-silver">
            SMARTORA Commission Revenue
          </p>
          <p className="text-2xl font-bold text-gold">{fmt(metrics.platformFeeMinor)}</p>
          <p className="text-xs text-silver">10% standard marketplace rate</p>
        </div>

        <div className="bg-charcoal border border-white/10 rounded-2xl p-5 space-y-1">
          <p className="text-[11px] uppercase tracking-wider text-silver flex items-center gap-1.5">
            <Wallet className="w-3.5 h-3.5 text-gold" /> Seller Net Earnings
          </p>
          <p className="text-2xl font-bold text-white">{fmt(metrics.sellerNetMinor)}</p>
          <p className="text-xs text-silver">Recorded in seller ledgers</p>
        </div>

        <div className="bg-charcoal border border-white/10 rounded-2xl p-5 space-y-1">
          <p className="text-[11px] uppercase tracking-wider text-silver flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5 text-gold" /> Open Refund Requests
          </p>
          <p className="text-2xl font-bold text-white">{metrics.pendingRefunds}</p>
          <p className="text-xs text-silver">Pending admin resolution</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-6 bg-charcoal border border-white/10 rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-white">Seller Payout Settlements</h2>
          {payoutList.length === 0 ? (
            <p className="text-sm text-silver">No payout batches created yet.</p>
          ) : (
            <div className="space-y-3">
              {payoutList.map((p) => (
                <div
                  key={p.id}
                  className="bg-obsidian border border-white/10 rounded-xl p-4 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-bold text-white">{p.businessName}</p>
                    <p className="text-xs text-silver">
                      {p.currency} {(p.amountMinor / 100).toFixed(2)} • {p.status}
                    </p>
                  </div>
                  {p.status !== 'SETTLED' ? (
                    <button
                      type="button"
                      onClick={() => settlePayout(p.id)}
                      className="inline-flex items-center gap-1 bg-gold hover:bg-gold-light text-obsidian font-bold text-xs px-3.5 py-2 rounded-xl"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Settle
                    </button>
                  ) : (
                    <span className="text-xs font-bold text-gold">SETTLED</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-6 bg-charcoal border border-white/10 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <TicketPercent className="w-5 h-5 text-gold" />
            <h2 className="font-display text-xl font-bold text-white">Promotional Coupons</h2>
          </div>

          <form onSubmit={createCoupon} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="CODE (e.g. SMART10)"
              className="bg-obsidian border border-white/15 rounded-xl px-3 py-2 text-xs text-white uppercase"
            />
            <input
              type="number"
              required
              min="1"
              max="90"
              value={discountPercent}
              onChange={(e) => setDiscountPercent(e.target.value)}
              placeholder="Discount %"
              className="bg-obsidian border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
            />
            <button
              type="submit"
              className="bg-gold hover:bg-gold-light text-obsidian font-bold text-xs py-2 px-4 rounded-xl"
            >
              Create Coupon
            </button>
          </form>

          <div className="space-y-2 pt-2">
            {couponList.map((c) => (
              <div
                key={c.id}
                className="bg-obsidian border border-white/10 rounded-xl px-4 py-2.5 flex items-center justify-between text-xs"
              >
                <span className="font-mono font-bold text-gold">
                  {c.code} — {c.discountPercent}% OFF
                </span>
                <button
                  type="button"
                  onClick={() => toggleCoupon(c)}
                  className="text-white hover:text-gold font-semibold"
                >
                  {c.isActive ? 'Active (Disable)' : 'Disabled (Enable)'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-charcoal border border-white/10 rounded-2xl p-6 space-y-4">
        <h2 className="font-display text-xl font-bold text-white">Recent Security &amp; Governance Audit Logs</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 text-silver uppercase">
                <th className="py-2.5 px-3">Action</th>
                <th className="py-2.5 px-3">Target</th>
                <th className="py-2.5 px-3">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {recentLogs.map((log) => (
                <tr key={log.id}>
                  <td className="py-2.5 px-3 font-mono text-gold">{log.action}</td>
                  <td className="py-2.5 px-3 text-white">
                    {log.targetType}: {log.targetId.slice(0, 12)}
                  </td>
                  <td className="py-2.5 px-3 text-silver">{log.createdAt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
