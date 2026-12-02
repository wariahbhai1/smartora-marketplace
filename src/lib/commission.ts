import { getDb } from '@/db';
import { platformSettings } from '@/db/schema';
import { eq } from 'drizzle-orm';

export const DEFAULT_COMMISSION_RATE_BPS = 100;
export const COMMISSION_RATE_SETTING_KEY = 'marketplace_commission_rate_bps';

export interface CommissionBreakdown {
  commissionableAmountMinor: number;
  commissionRateBps: number;
  platformCommissionMinor: number;
  sellerNetMinor: number;
}

export function isValidCommissionRateBps(rateBps: number): boolean {
  return Number.isInteger(rateBps) && rateBps >= 0 && rateBps <= 10_000;
}

/**
 * The input is merchandise amount only. Shipping, tax and payment gateway fees
 * are not included in this amount and are not commissionable under the current policy.
 */
export function calculateCommission(
  commissionableAmountMinor: number,
  commissionRateBps: number
): CommissionBreakdown {
  if (!Number.isSafeInteger(commissionableAmountMinor) || commissionableAmountMinor < 0) {
    throw new Error('Commissionable amount must be a non-negative integer in minor currency units.');
  }
  if (!isValidCommissionRateBps(commissionRateBps)) {
    throw new Error('Commission rate must be between 0 and 10000 basis points.');
  }

  const platformCommissionMinor = Math.round((commissionableAmountMinor * commissionRateBps) / 10_000);
  return {
    commissionableAmountMinor,
    commissionRateBps,
    platformCommissionMinor,
    sellerNetMinor: commissionableAmountMinor - platformCommissionMinor,
  };
}

export async function getMarketplaceCommissionRateBps(): Promise<number> {
  const [setting] = await getDb()
    .select({ valueJson: platformSettings.valueJson })
    .from(platformSettings)
    .where(eq(platformSettings.key, COMMISSION_RATE_SETTING_KEY))
    .limit(1);

  if (!setting) return DEFAULT_COMMISSION_RATE_BPS;
  try {
    const parsed: unknown = JSON.parse(setting.valueJson);
    return typeof parsed === 'number' && isValidCommissionRateBps(parsed)
      ? parsed
      : DEFAULT_COMMISSION_RATE_BPS;
  } catch {
    return DEFAULT_COMMISSION_RATE_BPS;
  }
}
