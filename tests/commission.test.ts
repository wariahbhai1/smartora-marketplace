import { DEFAULT_COMMISSION_RATE_BPS } from '@/lib/commission';

export function calculateCommissionForTest(commissionableAmountMinor: number, rateBps = DEFAULT_COMMISSION_RATE_BPS) {
  const commissionMinor = Math.round((commissionableAmountMinor * rateBps) / 10_000);
  return { commissionMinor, sellerNetMinor: commissionableAmountMinor - commissionMinor };
}

const example = calculateCommissionForTest(1_000_000);
if (example.commissionMinor !== 10_000 || example.sellerNetMinor !== 990_000) {
  throw new Error('1% commission example failed.');
}
