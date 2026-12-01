import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { users } from '@/db/schema';
import { createUserSession, verifyPassword } from '@/lib/auth';
import { checkRateLimit } from '@/lib/rate-limit';

const loginSchema = z.object({
  email: z.string().trim().email().max(180),
  password: z.string().min(1).max(128),
  expectedRole: z.enum(['BUYER', 'SELLER']).optional(),
});

type AccountRole = 'BUYER' | 'SELLER' | 'ADMIN';
function isAccountRole(role: string): role is AccountRole {
  return role === 'BUYER' || role === 'SELLER' || role === 'ADMIN';
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get('cf-connecting-ip') ?? req.headers.get('x-real-ip') ?? 'unknown';
  const rateLimit = checkRateLimit(`login:${ip}`, 10, 60_000);
  if (!rateLimit.allowed) {
    return NextResponse.json({ error: `Too many login attempts. Retry in ${rateLimit.retryAfterSec}s.` }, { status: 429 });
  }

  try {
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: 'Request body must be valid JSON.' }, { status: 400 });
    }
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Enter a valid email and password.' }, { status: 400 });
    }

    const db = getDb();
    const normalizedEmail = parsed.data.email.toLowerCase();
    const rows = await db.select().from(users).where(eq(users.email, normalizedEmail)).limit(1);
    const user = rows[0];
    if (!user || !user.isActive || !isAccountRole(user.role)) {
      return NextResponse.json({ error: 'Invalid credentials or account role.' }, { status: 401 });
    }
    if (parsed.data.expectedRole && user.role !== parsed.data.expectedRole) {
      return NextResponse.json({ error: `This account is not registered as a ${parsed.data.expectedRole.toLowerCase()}.` }, { status: 403 });
    }

    const valid = await verifyPassword(parsed.data.password, user.passwordHash, user.passwordSalt);
    if (!valid) return NextResponse.json({ error: 'Invalid credentials.' }, { status: 401 });

    await createUserSession(user.id);
    const redirectTo = user.role === 'BUYER'
      ? '/buyer/dashboard'
      : user.role === 'SELLER'
        ? '/seller/dashboard'
        : null;

    return NextResponse.json({
      ok: true,
      redirectTo,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        preferredCurrency: user.preferredCurrency,
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json({ error: 'Sign-in failed.' }, { status: 500 });
  }
}
