import { cookies } from 'next/headers';
import { and, eq, gt } from 'drizzle-orm';
import { getDb } from '@/db';
import { sessions, users } from '@/db/schema';

export const SESSION_COOKIE_NAME = 'smartora_session';
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
type UserRole = 'BUYER' | 'SELLER' | 'ADMIN';

function isUserRole(role: string): role is UserRole {
  return role === 'BUYER' || role === 'SELLER' || role === 'ADMIN';
}

function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('SESSION_SECRET must be set to at least 32 characters in production.');
    }
    return 'dev-only-smartora-session-secret-change-in-production-32chars';
  }
  return secret;
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

function hexToBytes(hex: string): Uint8Array {
  if (hex.length % 2 !== 0 || !/^[0-9a-f]*$/i.test(hex)) return new Uint8Array();
  const bytes = new Uint8Array(hex.length / 2);
  for (let index = 0; index < bytes.length; index += 1) {
    bytes[index] = Number.parseInt(hex.slice(index * 2, index * 2 + 2), 16);
  }
  return bytes;
}

function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let index = 0; index < a.length; index += 1) {
    diff |= a.charCodeAt(index) ^ b.charCodeAt(index);
  }
  return diff === 0;
}

export async function hashPassword(
  password: string,
  existingSaltHex?: string
): Promise<{ hashHex: string; saltHex: string }> {
  const saltBytes = existingSaltHex
    ? hexToBytes(existingSaltHex)
    : crypto.getRandomValues(new Uint8Array(16));
  if (saltBytes.byteLength === 0) throw new Error('Password salt is invalid.');
  // Keep the salt backed by a concrete ArrayBuffer for Web Crypto's BufferSource type.
  const saltBuffer = new ArrayBuffer(saltBytes.byteLength);
  new Uint8Array(saltBuffer).set(saltBytes);
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const derivedBits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: saltBuffer, iterations: 100_000, hash: 'SHA-256' },
    keyMaterial,
    256
  );
  return {
    hashHex: bytesToHex(new Uint8Array(derivedBits)),
    saltHex: bytesToHex(saltBytes),
  };
}

export async function verifyPassword(
  password: string,
  storedHashHex: string,
  storedSaltHex: string
): Promise<boolean> {
  if (!/^[0-9a-f]{64}$/i.test(storedHashHex) || !/^[0-9a-f]{32}$/i.test(storedSaltHex)) {
    return false;
  }
  const { hashHex } = await hashPassword(password, storedSaltHex);
  return timingSafeEqualHex(hashHex, storedHashHex);
}

async function signValue(rawToken: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(getSessionSecret()),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(rawToken));
  return bytesToHex(new Uint8Array(signature));
}

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return bytesToHex(new Uint8Array(digest));
}

/** Prepare the database insert and cookie before committing a multi-row registration batch. */
export async function prepareUserSession(userId: string) {
  const db = getDb();
  const rawToken = bytesToHex(crypto.getRandomValues(new Uint8Array(32)));
  const signedCookieValue = `${rawToken}.${await signValue(rawToken)}`;
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_MS);
  const cookieStore = await cookies();

  return {
    insert: db.insert(sessions).values({
      id: crypto.randomUUID(),
      userId,
      tokenHash: await sha256Hex(rawToken),
      expiresAt: expiresAt.toISOString(),
      createdAt: now.toISOString(),
    }),
    setCookie() {
      cookieStore.set(SESSION_COOKIE_NAME, signedCookieValue, {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        expires: expiresAt,
      });
    },
  };
}

export async function createUserSession(userId: string): Promise<void> {
  const preparedSession = await prepareUserSession(userId);
  await getDb().batch([preparedSession.insert]);
  preparedSession.setCookie();
}

export async function clearUserSession(): Promise<void> {
  const cookieStore = await cookies();
  const rawCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (rawCookie) {
    const [rawToken] = rawCookie.split('.');
    if (rawToken) {
      try {
        await getDb().delete(sessions).where(eq(sessions.tokenHash, await sha256Hex(rawToken)));
      } catch {
        // Clear the browser cookie even if revocation storage is temporarily unavailable.
      }
    }
  }
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export interface SessionUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  countryCode: string;
  preferredCurrency: string;
  phone: string | null;
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  try {
    const cookieStore = await cookies();
    const signedCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!signedCookie) return null;

    const [rawToken, providedSignature, ...extraParts] = signedCookie.split('.');
    if (!rawToken || !providedSignature || extraParts.length > 0) return null;
    if (!timingSafeEqualHex(providedSignature, await signValue(rawToken))) return null;

    const tokenHash = await sha256Hex(rawToken);
    const rows = await getDb()
      .select({
        id: users.id,
        email: users.email,
        fullName: users.fullName,
        role: users.role,
        countryCode: users.countryCode,
        preferredCurrency: users.preferredCurrency,
        phone: users.phone,
        isActive: users.isActive,
      })
      .from(sessions)
      .innerJoin(users, eq(sessions.userId, users.id))
      .where(and(eq(sessions.tokenHash, tokenHash), gt(sessions.expiresAt, new Date().toISOString())))
      .limit(1);

    const user = rows[0];
    if (!user || !user.isActive || !isUserRole(user.role)) return null;

    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      countryCode: user.countryCode,
      preferredCurrency: user.preferredCurrency,
      phone: user.phone,
    };
  } catch {
    return null;
  }
}
