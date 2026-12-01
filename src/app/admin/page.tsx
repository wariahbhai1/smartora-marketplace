import React from 'react';
import { desc, eq, sql } from 'drizzle-orm';
import { getDb } from '@/db';
import {
  auditLogs,
  commissions,
  coupons,
  orders,
  payouts,
  products,
  refunds,
  sellers,
  users,
} from '@/db/schema';
import { getCurrentUser } from '@/lib/auth';
import AdminCommandClient from '@/components/admin/AdminCommandClient';

export default async function AdminPage() {
  const user = await getCurrentUser();

  if (!user || user.role !== 'ADMIN') {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-6 text-center">
        <div className="bg-charcoal border border-gold/40 rounded-2xl p-8 max-w-md space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-gold">
            403 • Restricted Governance Zone
          </span>
          <h1 className="font-display text-2xl font-bold text-white">
            Administrator Access Required
          </h1>
          <p className="text-sm text-silver">
            Only verified SMARTORA administrators may access platform governance routes.
          </p>
        </div>
      </div>
    );
  }

  let metrics = {
    totalUsers: 0,
    totalOrders: 0,
    gmvMinor: 0,
    platformFeeMinor: 0,
    sellerNetMinor: 0,
    pendingSellers: 0,
    pendingProducts: 0,
    pendingRefunds: 0,
  };
  let payoutRows: Array<{
    id: string;
    sellerId: string;
    businessName: string;
    amountMinor: number;
    currency: string;
    status: string;
    referenceNote: string | null;
  }> = [];
  let couponRows: Array<{
    id: string;
    code: string;
    discountPercent: number;
    maxDiscountMinor: number | null;
    isActive: boolean;
  }> = [];
  let logRows: Array<{
    id: string;
    action: string;
    targetType: string;
    targetId: string;
    createdAt: string;
  }> = [];

  try {
    const db = getDb();
    const [uC, oS, cS, pSel, pProd, pRef, pOut, cList, aList] = await Promise.all([
      db.select({ count: sql<number>`count(*)` }).from(users),
      db
        .select({
          totalOrders: sql<number>`count(*)`,
          gmvMinor: sql<number>`coalesce(sum(${orders.totalMinor}), 0)`,
        })
        .from(orders)
        .where(sql`${orders.status} != 'CANCELLED'`),
      db
        .select({
          platformFeeMinor: sql<number>`coalesce(sum(case when ${commissions.status} = 'RECORDED' then ${commissions.platformFeeMinor} else 0 end), 0)`,
          sellerNetMinor: sql<number>`coalesce(sum(case when ${commissions.status} = 'RECORDED' then ${commissions.sellerNetMinor} else 0 end), 0)`,
        })
        .from(commissions),
      db.select({ count: sql<number>`count(*)` }).from(sellers).where(eq(sellers.kycStatus, 'PENDING')),
      db
        .select({ count: sql<number>`count(*)` })
        .from(products)
        .where(eq(products.approvalStatus, 'PENDING')),
      db.select({ count: sql<number>`count(*)` }).from(refunds).where(eq(refunds.status, 'REQUESTED')),
      db
        .select({
          id: payouts.id,
          sellerId: payouts.sellerId,
          businessName: sellers.businessName,
          amountMinor: payouts.amountMinor,
          currency: payouts.currency,
          status: payouts.status,
          referenceNote: payouts.referenceNote,
        })
        .from(payouts)
        .innerJoin(sellers, eq(payouts.sellerId, sellers.id))
        .orderBy(desc(payouts.createdAt)),
      db.select().from(coupons).orderBy(desc(coupons.createdAt)),
      db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(15),
    ]);

    metrics = {
      totalUsers: Number(uC[0]?.count ?? 0),
      totalOrders: Number(oS[0]?.totalOrders ?? 0),
      gmvMinor: Number(oS[0]?.gmvMinor ?? 0),
      platformFeeMinor: Number(cS[0]?.platformFeeMinor ?? 0),
      sellerNetMinor: Number(cS[0]?.sellerNetMinor ?? 0),
      pendingSellers: Number(pSel[0]?.count ?? 0),
      pendingProducts: Number(pProd[0]?.count ?? 0),
      pendingRefunds: Number(pRef[0]?.count ?? 0),
    };
    payoutRows = pOut;
    couponRows = cList;
    logRows = aList;
  } catch {
    // Unbound DB fallback
  }

  return (
    <AdminCommandClient
      adminName={user.fullName}
      metrics={metrics}
      initialPayouts={payoutRows}
      initialCoupons={couponRows}
      recentLogs={logRows}
    />
  );
}
