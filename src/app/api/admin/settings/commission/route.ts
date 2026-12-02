import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { getDb } from '@/db';
import { platformSettings } from '@/db/schema';
import { AuthError, recordAuditLog, requireRole } from '@/lib/dal';
import { COMMISSION_RATE_SETTING_KEY, DEFAULT_COMMISSION_RATE_BPS, isValidCommissionRateBps } from '@/lib/commission';

const commissionSettingSchema = z.object({
  rateBps: z.number().int().min(0).max(10_000),
});

export async function GET() {
  try {
    await requireRole(['ADMIN']);
    const [setting] = await getDb().select({ valueJson: platformSettings.valueJson })
      .from(platformSettings).where(eq(platformSettings.key, COMMISSION_RATE_SETTING_KEY)).limit(1);
    const parsed: unknown = setting ? JSON.parse(setting.valueJson) : DEFAULT_COMMISSION_RATE_BPS;
    const rateBps = typeof parsed === 'number' && isValidCommissionRateBps(parsed)
      ? parsed
      : DEFAULT_COMMISSION_RATE_BPS;
    return NextResponse.json({ rateBps, percentage: rateBps / 100 });
  } catch (error) {
    if (error instanceof AuthError) return NextResponse.json({ error: error.message }, { status: error.status });
    console.error('GET /api/admin/settings/commission error:', error);
    return NextResponse.json({ error: 'Could not load commission settings.' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await requireRole(['ADMIN']);
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: 'Request body must be valid JSON.' }, { status: 400 });
    }
    const parsed = commissionSettingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'rateBps must be an integer from 0 to 10000.' }, { status: 400 });
    }

    const db = getDb();
    const now = new Date().toISOString();
    await db.insert(platformSettings).values({
      key: COMMISSION_RATE_SETTING_KEY,
      valueJson: JSON.stringify(parsed.data.rateBps),
      updatedAt: now,
    }).onConflictDoUpdate({
      target: platformSettings.key,
      set: { valueJson: JSON.stringify(parsed.data.rateBps), updatedAt: now },
    });

    await recordAuditLog({
      actorUserId: admin.id,
      action: 'MARKETPLACE_COMMISSION_RATE_UPDATED',
      targetType: 'PLATFORM_SETTING',
      targetId: COMMISSION_RATE_SETTING_KEY,
      metadata: { rateBps: parsed.data.rateBps, percentage: parsed.data.rateBps / 100 },
      ipAddress: req.headers.get('cf-connecting-ip') ?? req.headers.get('x-real-ip'),
    });

    return NextResponse.json({ ok: true, rateBps: parsed.data.rateBps, percentage: parsed.data.rateBps / 100 });
  } catch (error) {
    if (error instanceof AuthError) return NextResponse.json({ error: error.message }, { status: error.status });
    console.error('PATCH /api/admin/settings/commission error:', error);
    return NextResponse.json({ error: 'Could not update commission settings.' }, { status: 500 });
  }
}
