import { NextRequest, NextResponse } from 'next/server';
import { and, eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { inventory, orderItems, orders, payments } from '@/db/schema';
import { AuthError, recordAuditLog, requireSession } from '@/lib/dal';

/** Test payment verification is an explicit opt-in and is never a gateway verifier. */
function isTestPaymentModeEnabled(): boolean {
  return process.env.PAYMENT_MODE === 'TEST';
}

export async function POST(req: NextRequest) {
  // Fail closed before parsing or touching payment state in every environment.
  if (!isTestPaymentModeEnabled()) {
    return NextResponse.json(
      { error: 'Payment verification is disabled. PAYMENT_MODE=TEST is required.' },
      { status: 503 }
    );
  }

  try {
    const user = await requireSession();
    const body = await req.json().catch(() => null) as Record<string, unknown> | null;
    if (
      !body ||
      typeof body.paymentId !== 'string' ||
      typeof body.orderId !== 'string' ||
      !body.paymentId.trim() ||
      !body.orderId.trim()
    ) {
      return NextResponse.json({ error: 'Invalid payment verification payload.' }, { status: 400 });
    }

    const db = getDb();
    const [payment] = await db
      .select()
      .from(payments)
      .where(and(eq(payments.id, body.paymentId), eq(payments.orderId, body.orderId)))
      .limit(1);
    if (!payment || payment.provider !== 'TEST_MODE') {
      return NextResponse.json({ error: 'TEST_MODE payment record not found.' }, { status: 404 });
    }

    const [order] = await db
      .select()
      .from(orders)
      .where(and(eq(orders.id, body.orderId), eq(orders.buyerId, user.id)))
      .limit(1);
    if (!order) return NextResponse.json({ error: 'Order not found.' }, { status: 404 });

    if (payment.amountMinor !== order.totalMinor || payment.currency !== order.currency) {
      return NextResponse.json({ error: 'Payment amount or currency does not match order.' }, { status: 409 });
    }

    if (order.status === 'PAID' && payment.status === 'VERIFIED') {
      return NextResponse.json({
        ok: true,
        idempotent: true,
        paymentId: payment.id,
        paymentStatus: 'VERIFIED',
        orderId: order.id,
        orderStatus: 'PAID',
      });
    }
    if (order.status !== 'PENDING_PAYMENT' || payment.status !== 'INITIATED') {
      return NextResponse.json({ error: 'Payment or order is not in a verifiable state.' }, { status: 409 });
    }

    const items = await db
      .select({
        id: orderItems.id,
        productId: orderItems.productId,
        sellerId: orderItems.sellerId,
        productType: orderItems.productType,
        inventoryId: orderItems.inventoryId,
        quantity: orderItems.quantity,
        lineTotalMinor: orderItems.lineTotalMinor,
      })
      .from(orderItems)
      .where(eq(orderItems.orderId, order.id));

    if (items.length === 0) {
      return NextResponse.json({ error: 'Order has no items.' }, { status: 409 });
    }

    const binding = (globalThis as unknown as { DB?: D1Database }).DB;
    if (!binding) throw new Error('Cloudflare D1 binding "DB" is not configured.');
    const now = new Date().toISOString();
    const statements: D1PreparedStatement[] = [
      binding
        .prepare("UPDATE payments SET status = 'VERIFIED', updated_at = ? WHERE id = ? AND order_id = ? AND status = 'INITIATED' AND provider = 'TEST_MODE'")
        .bind(now, payment.id, order.id),
      binding
        .prepare("UPDATE orders SET status = 'PAID', updated_at = ? WHERE id = ? AND buyer_id = ? AND status = 'PENDING_PAYMENT'")
        .bind(now, order.id, user.id),
    ];

    const sellerNets = new Map<string, number>();
    for (const item of items) {
      if (item.productType === 'PHYSICAL') {
        if (!item.inventoryId) {
          return NextResponse.json({ error: 'Physical order item is missing its inventory selection.' }, { status: 409 });
        }
        const [inv] = await db
          .select({ id: inventory.id })
          .from(inventory)
          .where(and(eq(inventory.id, item.inventoryId), eq(inventory.productId, item.productId)))
          .limit(1);
        if (!inv) {
          return NextResponse.json({ error: 'Order inventory selection is invalid.' }, { status: 409 });
        }

        // If stock is insufficient, NULL violates the NOT NULL constraint and D1
        // rolls back the entire batch, including payment/order status and ledger writes.
        statements.push(
          binding
            .prepare('UPDATE inventory SET stock_quantity = CASE WHEN stock_quantity >= ? THEN stock_quantity - ? ELSE NULL END, updated_at = ? WHERE id = ?')
            .bind(item.quantity, item.quantity, now, item.inventoryId)
        );
      }

      // Test-mode commission is fixed at 10% (1000 basis points), independent of
      // seller/category overrides; production settlement must use verified webhooks.
      const feeMinor = Math.round((item.lineTotalMinor * 1000) / 10_000);
      const sellerNetMinor = item.lineTotalMinor - feeMinor;
      sellerNets.set(item.sellerId, (sellerNets.get(item.sellerId) ?? 0) + sellerNetMinor);

      statements.push(
        binding
          .prepare("INSERT INTO commissions (id, order_id, order_item_id, seller_id, commission_rate_bps, gross_minor, platform_fee_minor, seller_net_minor, status, created_at) VALUES (?, ?, ?, ?, 1000, ?, ?, ?, 'PENDING', ?)")
          .bind(crypto.randomUUID(), order.id, item.id, item.sellerId, item.lineTotalMinor, feeMinor, sellerNetMinor, now)
      );
    }

    for (const [sellerId, amountMinor] of sellerNets) {
      statements.push(
        binding
          .prepare("INSERT INTO seller_ledgers (id, seller_id, order_id, payout_id, entry_type, amount_minor, currency, note, created_at) VALUES (?, ?, ?, NULL, 'SALE_CREDIT', ?, ?, 'Net proceeds from test-mode sale', ?)")
          .bind(crypto.randomUUID(), sellerId, order.id, amountMinor, order.currency, now)
      );
    }

    // D1 batch is atomic. The migration's unique indexes on commission order_item_id
    // and seller ledger (order_id, seller_id, entry_type) make concurrent retries roll
    // back in full instead of double-decrementing stock or duplicating seller credits.
    await binding.batch(statements);

    // Audit logging is intentionally outside the settlement transaction; it must not
    // be allowed to leave a partially settled order, and settlement is already durable.
    try {
      await recordAuditLog({
        actorUserId: user.id,
        action: 'PAYMENT_VERIFIED_ORDER_PAID',
        targetType: 'PAYMENT',
        targetId: payment.id,
        metadata: { orderId: order.id, amountMinor: payment.amountMinor, mode: 'TEST_MODE' },
        ipAddress: req.headers.get('x-forwarded-for') ?? 'unknown',
      });
    } catch (auditError) {
      console.error('Payment verification audit log failed:', auditError);
    }

    return NextResponse.json({
      ok: true,
      paymentId: payment.id,
      paymentStatus: 'VERIFIED',
      orderId: order.id,
      orderStatus: 'PAID',
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error('POST /api/payments/verify error:', err);
    return NextResponse.json({ error: 'Payment verification failed; no settlement changes were committed.' }, { status: 500 });
  }
}
