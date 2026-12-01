/**
 * Provider webhook signature verification helpers.
 * These helpers verify signatures only; webhook handlers must additionally validate
 * event type, payment/order association, amount, currency, and idempotency before
 * invoking any state transition. Never trust a client-supplied provider reference.
 */

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function hmacSha256Hex(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  return toHex(new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(message))));
}

/** Verify Razorpay's X-Razorpay-Signature against the exact raw request body. */
export async function verifyRazorpayWebhookSignature(
  rawBody: string,
  signature: string | null,
  secret = process.env.RAZORPAY_WEBHOOK_SECRET
): Promise<boolean> {
  if (!secret || !signature) return false;
  const expected = await hmacSha256Hex(secret, rawBody);
  return constantTimeEqual(signature.toLowerCase(), expected);
}

/**
 * Verify Stripe's `t=...,v1=...` signature using the exact raw body and a bounded
 * timestamp window. Call this before parsing the webhook JSON.
 */
export async function verifyStripeWebhookSignature(
  rawBody: string,
  signatureHeader: string | null,
  secret = process.env.STRIPE_WEBHOOK_SECRET,
  toleranceSeconds = 300,
  nowSeconds = Math.floor(Date.now() / 1000)
): Promise<boolean> {
  if (!secret || !signatureHeader) return false;

  const fields = signatureHeader.split(',').map((part) => part.trim());
  const timestampField = fields.find((part) => part.startsWith('t='));
  const timestamp = timestampField ? Number(timestampField.slice(2)) : NaN;
  if (!Number.isSafeInteger(timestamp) || Math.abs(nowSeconds - timestamp) > toleranceSeconds) return false;

  const signatures = fields
    .filter((part) => part.startsWith('v1='))
    .map((part) => part.slice(3).toLowerCase());
  if (signatures.length === 0) return false;

  const expected = await hmacSha256Hex(secret, `${timestamp}.${rawBody}`);
  return signatures.some((signature) => constantTimeEqual(signature, expected));
}
