import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { desc, eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { supportTickets } from '@/db/schema';
import { AuthError, requireRole } from '@/lib/dal';

const ticketSchema = z.object({
  subject: z.string().trim().min(4).max(160),
  message: z.string().trim().min(10).max(2000),
});

export async function GET() {
  try {
    const user = await requireRole(['BUYER']);
    const rows = await getDb().select().from(supportTickets)
      .where(eq(supportTickets.userId, user.id)).orderBy(desc(supportTickets.createdAt));
    return NextResponse.json({ tickets: rows });
  } catch (error) {
    if (error instanceof AuthError) return NextResponse.json({ error: error.message }, { status: error.status });
    console.error('GET /api/buyer/support error:', error);
    return NextResponse.json({ error: 'Failed to load tickets' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireRole(['BUYER']);
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: 'Request body must be valid JSON.' }, { status: 400 });
    }
    const parsed = ticketSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: 'Subject and message required' }, { status: 400 });

    const id = crypto.randomUUID();
    await getDb().insert(supportTickets).values({
      id, userId: user.id, subject: parsed.data.subject, message: parsed.data.message,
      status: 'OPEN', createdAt: new Date().toISOString(),
    });
    return NextResponse.json({ ok: true, id }, { status: 201 });
  } catch (error) {
    if (error instanceof AuthError) return NextResponse.json({ error: error.message }, { status: error.status });
    console.error('POST /api/buyer/support error:', error);
    return NextResponse.json({ error: 'Failed to create ticket' }, { status: 500 });
  }
}
