import { drizzle } from 'drizzle-orm/d1';
import * as schema from './schema';

export function getDb(d1Binding?: D1Database) {
  const binding =
    d1Binding ?? (globalThis as unknown as { DB?: D1Database }).DB;

  if (!binding) {
    throw new Error(
      'Cloudflare D1 binding "DB" is not configured in this environment.'
    );
  }

  return drizzle(binding, { schema });
}
