import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { getDb } from '@/db';
import { sellers, stores } from '@/db/schema';
import { AuthError, recordAuditLog, requireSession } from '@/lib/dal';

const sellerProfileSchema = z.object({
  businessName: z.string().trim().min(2).max(150),
  businessType: z.enum(['INDIVIDUAL', 'COMPANY']).default('INDIVIDUAL'),
  taxId: z.string().trim().max(60).optional(),
  countryCode: z.string().trim().min(2).max(5).default('IN'),
  payoutCurrency: z.enum(['INR', 'USD', 'AED', 'SAR']).default('INR'),
  storeName: z.string().trim().min(2).max(120),
  description: z.string().trim().max(1000).optional(),
  logoUrl: z.string().url().max(500).optional().or(z.literal('')),
});

function slugifyStore(name: string, userId: string): string {
  const base = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return `${base || 'smartora-store'}-${userId.slice(0, 6)}`;
}

function getClientIp(req: NextRequest): string | null {
  // Use proxy-provided headers rather than trusting arbitrary X-Forwarded-For input.
  return req.headers.get('cf-connecting-ip') ?? req.headers.get('x-real-ip');
}

export async function GET() {
  try {
    const user = await requireSession();
    const db = getDb();
    const sellerRows = await db.select().from(sellers).where(eq(sellers.userId, user.id)).limit(1);
    const seller = sellerRows[0] ?? null;
    if (!seller) return NextResponse.json({ seller: null, store: null });

    const storeRows = await db.select().from(stores).where(eq(stores.sellerId, seller.id)).limit(1);
    return NextResponse.json({ seller, store: storeRows[0] ?? null });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error('GET /api/seller/profile error:', error);
    return NextResponse.json({ error: 'Failed to load seller profile.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireSession();
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: 'Request body must be valid JSON.' }, { status: 400 });
    }

    const parsed = sellerProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Please provide valid business and store details.' },
        { status: 400 }
      );
    }

    const db = getDb();
    const now = new Date().toISOString();
    const existingSellers = await db.select().from(sellers).where(eq(sellers.userId, user.id)).limit(1);
    let sellerId: string;
    const businessName = parsed.data.businessName;
    const storeName = parsed.data.storeName;

    if (existingSellers[0]) {
      sellerId = existingSellers[0].id;
      // Any profile resubmission returns the seller to review and disables the store,
      // preventing edits to verified identity details from retaining approval.
      await db.update(sellers).set({
        businessName,
        businessType: parsed.data.businessType,
        taxId: parsed.data.taxId || null,
        countryCode: parsed.data.countryCode.toUpperCase(),
        payoutCurrency: parsed.data.payoutCurrency,
        kycStatus: 'PENDING',
        approvedBy: null,
        approvedAt: null,
        updatedAt: now,
      }).where(eq(sellers.id, sellerId));

      const existingStores = await db.select().from(stores).where(eq(stores.sellerId, sellerId)).limit(1);
      if (existingStores[0]) {
        await db.update(stores).set({
          storeName,
          description: parsed.data.description || null,
          logoUrl: parsed.data.logoUrl || null,
          isActive: false,
          updatedAt: now,
        }).where(eq(stores.id, existingStores[0].id));
      } else {
        await db.insert(stores).values({
          id: crypto.randomUUID(),
          sellerId,
          storeName,
          slug: slugifyStore(storeName, user.id),
          logoUrl: parsed.data.logoUrl || null,
          description: parsed.data.description || null,
          isActive: false,
          createdAt: now,
          updatedAt: now,
        });
      }
    } else {
      sellerId = crypto.randomUUID();
      await db.insert(sellers).values({
        id: sellerId,
        userId: user.id,
        businessName,
        businessType: parsed.data.businessType,
        taxId: parsed.data.taxId || null,
        countryCode: parsed.data.countryCode.toUpperCase(),
        payoutCurrency: parsed.data.payoutCurrency,
        commissionRateBps: 1000,
        kycStatus: 'PENDING',
        createdAt: now,
        updatedAt: now,
      });
      await db.insert(stores).values({
        id: crypto.randomUUID(),
        sellerId,
        storeName,
        slug: slugifyStore(storeName, user.id),
        logoUrl: parsed.data.logoUrl || null,
        description: parsed.data.description || null,
        isActive: false,
        createdAt: now,
        updatedAt: now,
      });
    }

    await recordAuditLog({
      actorUserId: user.id,
      action: 'SELLER_PROFILE_SUBMITTED',
      targetType: 'SELLER',
      targetId: sellerId,
      metadata: { storeName, payoutCurrency: parsed.data.payoutCurrency },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ ok: true, sellerId, kycStatus: 'PENDING' });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error('POST /api/seller/profile error:', error);
    return NextResponse.json({ error: 'Failed to save seller profile.' }, { status: 500 });
  }
}
