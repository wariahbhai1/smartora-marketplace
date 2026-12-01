import { AuthError, requireRole } from '@/lib/dal';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const user = await requireRole(['BUYER']);
    return NextResponse.json({ user });
  } catch (error) {
    if (error instanceof AuthError) return NextResponse.json({ error: error.message }, { status: error.status });
    return NextResponse.json({ error: 'Failed to load account.' }, { status: 500 });
  }
}
