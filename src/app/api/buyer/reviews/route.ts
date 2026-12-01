import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { and, eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { products, reviews } from '@/db/schema';
import { getCurrentUser } from '@/lib/auth';

const reviewSchema = z.object({
  productId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(3).max(1200),
});

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Please sign in to post a review.' }, { status: 401 });
    }

    const body = await req.json();
    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Rating (1-5) and comment required.' }, { status: 400 });
    }

    const db = getDb();
    const prod = await db
      .select({ id: products.id })
      .from(products)
      .where(and(eq(products.id, parsed.data.productId), eq(products.isActive, true)))
      .limit(1);

    if (!prod[0]) {
      return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
    }

    const id = crypto.randomUUID();
    await db.insert(reviews).values({
      id,
      productId: parsed.data.productId,
      buyerId: user.id,
      rating: parsed.data.rating,
      comment: parsed.data.comment.trim(),
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({ ok: true, id }, { status: 201 });
  } catch (err) {
    console.error('POST /api/buyer/reviews error:', err);
    return NextResponse.json({ error: 'Failed to submit review' }, { status: 500 });
  }
}