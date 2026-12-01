import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { getDb } from '@/db';
import { users } from '@/db/schema';
import { createUserSession, hashPassword } from '@/lib/auth';
import { checkRateLimit } from '@/lib/rate-limit';
import { recordAuditLog } from '@/lib/dal';

const registerSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(180),
  password: z.string().min(8).max(128),
  confirmPassword: z.string().optional(),
  countryCode: z.string().trim().min(2).max(5).default('IN'),
  preferredCurrency: z.enum(['INR', 'USD', 'AED', 'SAR']).default('INR'),
}).superRefine((value, context) => {
  if (value.confirmPassword !== undefined && value.confirmPassword !== value.password) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ['confirmPassword'], message: 'Passwords do not match.' });
  }
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get('cf-connecting-ip') ?? req.headers.get('x-real-ip') ?? 'unknown';
  const rateLimit = checkRateLimit(`register:${ip}`, 8, 60_000);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: `Too many requests. Retry in ${rateLimit.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  try {
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: 'Request body must be valid JSON.' }, { status: 400 });
    }
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Please provide a valid name, email, matching password (8–128 characters), and country.' },
        { status: 400 }
      );
    }

    const db = getDb();
    const email = parsed.data.email.toLowerCase();
    const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
    if (existing.length) {
      return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 409 });
    }

    const { hashHex, saltHex } = await hashPassword(parsed.data.password);
    const now = new Date().toISOString();
    const userId = crypto.randomUUID();
    const fullName = parsed.data.fullName;
    await db.insert(users).values({
      id: userId,
      email,
      passwordHash: hashHex,
      passwordSalt: saltHex,
      fullName,
      countryCode: parsed.data.countryCode.toUpperCase(),
      preferredCurrency: parsed.data.preferredCurrency,
      role: 'BUYER',
      isActive: true,
      createdAt: now,
      updatedAt: now,
    });

    await createUserSession(userId);
    await recordAuditLog({
      actorUserId: userId,
      action: 'USER_REGISTERED',
      targetType: 'USER',
      targetId: userId,
      metadata: { role: 'BUYER' },
      ipAddress: ip,
    });

    return NextResponse.json({
      ok: true,
      redirectTo: '/buyer/dashboard',
      user: { id: userId, email, fullName, role: 'BUYER', preferredCurrency: parsed.data.preferredCurrency },
    }, { status: 201 });
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json({ error: 'Registration failed. Check database configuration.' }, { status: 500 });
  }
}
