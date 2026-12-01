import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { desc, eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { supportTickets } from '@/db/schema';
import { getCurrentUser } from '@/lib/auth';

const ticketSchema = z.object({
  subject: z.string().min(4).max(160),
  message: z.string().min(10).max(2000),
});

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ tickets: [] });

    const db = getDb();
    const rows = await db
      .select()
      .from(supportTickets)
      .where(eq(supportTickets.userId, user.id))
      .orderBy(desc(supportTickets.createdAt));

    return NextResponse.json({ tickets: rows });
  } catch {
    return NextResponse.json({ error: 'Failed to load tickets' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const parsed = ticketSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Subject and message required' }, { status: 400 });
    }

    const db = getDb();
    const id = crypto.randomUUID();
    await db.insert(supportTickets).values({
      id,
      userId: user.id,
      subject: parsed.data.subject.trim(),
      message: parsed.data.message.trim(),
      status: 'OPEN',
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({ ok: true, id }, { status: 201 });
  } catch (err) {
    console.error('POST /api/buyer/support error:', err);
    return NextResponse.json({ error: 'Failed to create ticket' }, { status: 500 });
  }
}
