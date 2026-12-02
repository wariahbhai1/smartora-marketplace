import { eq } from 'drizzle-orm';
import { redirect } from 'next/navigation';
import { getDb } from '@/db';
import { sellers, stores } from '@/db/schema';
import { getCurrentUser } from '@/lib/auth';
import { getMarketplaceCommissionRateBps } from '@/lib/commission';
import SellerDashboardClient from '@/components/seller/SellerDashboardClient';

export default async function SellerDashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/seller/login');
  if (user.role !== 'SELLER') redirect(user.role === 'BUYER' ? '/buyer/dashboard' : '/');

  const db = getDb();
  const [seller] = await db.select().from(sellers).where(eq(sellers.userId, user.id)).limit(1);
  if (!seller) redirect('/seller/register');
  const [store] = await db.select().from(stores).where(eq(stores.sellerId, seller.id)).limit(1);
  const commissionRateBps = await getMarketplaceCommissionRateBps();

  return <SellerDashboardClient
    fullName={user.fullName}
    email={user.email}
    businessName={seller.businessName}
    storeName={store?.storeName ?? seller.businessName}
    status={seller.kycStatus}
    commissionRateBps={commissionRateBps}
  />;
}
