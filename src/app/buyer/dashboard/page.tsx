import { and, desc, eq } from 'drizzle-orm';
import { redirect } from 'next/navigation';
import BuyerDashboardClient from '@/components/buyer/BuyerDashboardClient';
import { getDb } from '@/db';
import { orders, supportTickets, users } from '@/db/schema';
import { getCurrentUser } from '@/lib/auth';

export default async function BuyerDashboardPage() {
  const sessionUser = await getCurrentUser();
  if (!sessionUser) redirect('/buyer/login');
  if (sessionUser.role !== 'BUYER') redirect(sessionUser.role === 'SELLER' ? '/seller/dashboard' : '/');

  const db = getDb();
  const [orderRows, ticketRows, profileRows] = await Promise.all([
    db.select({
      id: orders.id, orderNumber: orders.orderNumber, status: orders.status, currency: orders.currency,
      totalMinor: orders.totalMinor, shippingStatus: orders.shippingStatus, trackingNumber: orders.trackingNumber,
      createdAt: orders.createdAt,
    }).from(orders).where(eq(orders.buyerId, sessionUser.id)).orderBy(desc(orders.createdAt)),
    db.select().from(supportTickets).where(eq(supportTickets.userId, sessionUser.id)).orderBy(desc(supportTickets.createdAt)),
    db.select({ phone: users.phone }).from(users).where(and(eq(users.id, sessionUser.id), eq(users.role, 'BUYER'))).limit(1),
  ]);
  const initialOrders = orderRows.map((order) => ({ ...order, shippingStatus: order.shippingStatus ?? null }));
  const initialTickets = ticketRows.map((ticket) => ({ ...ticket, status: ticket.status }));

  return <BuyerDashboardClient
    user={{ ...sessionUser, phone: profileRows[0]?.phone ?? null }}
    initialOrders={initialOrders}
    initialTickets={initialTickets}
  />;
}
