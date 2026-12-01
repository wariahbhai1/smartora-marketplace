import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { getDb } from '@/db';
import { sellers, stores, users } from '@/db/schema';
import { prepareUserSession, hashPassword } from '@/lib/auth';
import { checkRateLimit } from '@/lib/rate-limit';
import { recordAuditLog } from '@/lib/dal';

const sellerRegistrationSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  businessName: z.string().trim().min(2).max(150),
  storeName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(180),
  password: z.string().min(8).max(128),
  confirmPassword: z.string().min(8).max(128),
  countryCode: z.enum(['IN', 'US', 'AE', 'SA']),
}).superRefine((value, context) => {
  if (value.password !== value.confirmPassword) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ['confirmPassword'], message: 'Passwords do not match.' });
  }
});

function makeStoreSlug(storeName: string, userId: string): string {
  const normalized = storeName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
  return `${normalized || 'smartora-store'}-${userId.replace(/-/g, '')}`;
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get('cf-connecting-ip') ?? req.headers.get('x-real-ip') ?? 'unknown';
  const rateLimit = checkRateLimit(`register:${ip}`, 8, 60_000);
  if (!rateLimit.allowed) {
    return NextResponse.json({ error: `Too many requests. Retry in ${rateLimit.retryAfterSec}s.` }, { status: 429 });
  }

  try {
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: 'Request body must be valid JSON.' }, { status: 400 });
    }
    const parsed = sellerRegistrationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Provide valid account, store, country, and matching password details.' }, { status: 400 });
    }

    const db = getDb();
    const email = parsed.data.email.toLowerCase();
    const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
    if (existing.length) {
      return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 409 });
    }

    const userId = crypto.randomUUID();
    const sellerId = crypto.randomUUID();
    const storeId = crypto.randomUUID();
    const { hashHex, saltHex } = await hashPassword(parsed.data.password);
    const preparedSession = await prepareUserSession(userId);
    const now = new Date().toISOString();

    // D1 batch is atomic: account, seller, store, and session rows commit together.
    await db.batch([
      db.insert(users).values({
        id: userId,
        email,
        passwordHash: hashHex,
        passwordSalt: saltHex,
        fullName: parsed.data.fullName,
        countryCode: parsed.data.countryCode,
        preferredCurrency: 'INR',
        role: 'SELLER',
        isActive: true,
        createdAt: now,
        updatedAt: now,
      }),
      db.insert(sellers).values({
        id: sellerId,
        userId,
        businessName: parsed.data.businessName,
        businessType: 'INDIVIDUAL',
        countryCode: parsed.data.countryCode,
        payoutCurrency: 'INR',
        commissionRateBps: 1000,
        kycStatus: 'PENDING',
        createdAt: now,
        updatedAt: now,
      }),
      db.insert(stores).values({
        id: storeId,
        sellerId,
        storeName: parsed.data.storeName,
        slug: makeStoreSlug(parsed.data.storeName, userId),
        isActive: false,
        createdAt: now,
        updatedAt: now,
      }),
      preparedSession.insert,
    ]);
    preparedSession.setCookie();

    await recordAuditLog({
      actorUserId: userId,
      action: 'SELLER_REGISTERED',
      targetType: 'SELLER',
      targetId: sellerId,
      metadata: { storeName: parsed.data.storeName, kycStatus: 'PENDING' },
      ipAddress: ip,
    });

    return NextResponse.json({
      ok: true,
      redirectTo: '/seller/dashboard',
      user: { id: userId, email, fullName: parsed.data.fullName, role: 'SELLER' },
      seller: { id: sellerId, storeId, kycStatus: 'PENDING' },
    }, { status: 201 });
  } catch (error) {
    console.error('Seller registration error:', error);
    return NextResponse.json({ error: 'Seller registration failed. Check your details and database configuration.' }, { status: 500 });
  }
}
