import type { Ipo } from '@/types/ipo';
import { getDaysUntilClosing, hasListed, isPastFivePmIst, parseGainValue } from '@/lib/ipo/format';

export type BidCall = 'apply' | 'avoid' | 'wait';

/** Why the call is what it is: demand is strong or thin, or it is too early to say. */
export type BidCallReason = 'strong' | 'thin' | 'building' | 'noBids';

export interface BidCallResult {
  call: BidCall;
  reason: BidCallReason;
  /** Times subscribed in all, or null before bids come in. */
  total: number | null;
  /** Bidding has closed, so the call can no longer change. */
  final: boolean;
}

/** Times subscribed from which the call is Apply. */
export const APPLY_FROM = 5;

/** How the rule did on the 125 analysed IPOs that opened from 8 Sep to 17 Dec 2026, by final subscription. */
export const BID_CALL_RECORD = {
  ipos: 125,
  apply: { ipos: 61, listedUp: 77, averageGain: 21.6 },
  avoid: { ipos: 64, listedUp: 47, averageGain: 2 },
} as const;

type BidCallFields = Partial<Pick<Ipo, 'total_sr' | 'listing_price' | 'closing_date' | 'ipo_dates'>>;

/**
 * Apply, Avoid or Wait for the listing, from total subscription, which tracked listing gains better than QIB, NII or retail did.
 * Thin demand is Wait until the closing day, since most bids come in then, and Avoid from that day on.
 * Null once the IPO lists or when its closing date is unknown.
 */
export function getBidCall(ipo: BidCallFields | null | undefined): BidCallResult | null {
  const daysToClose = getDaysUntilClosing(ipo);
  if (!ipo || hasListed(ipo) || daysToClose === null) return null;

  const total = parseGainValue(ipo.total_sr);
  const final = isPastFivePmIst(ipo.ipo_dates?.ipo_close_date || ipo.closing_date) === true;
  if (total === null) return final ? null : { call: 'wait', reason: 'noBids', total, final };
  if (total >= APPLY_FROM) return { call: 'apply', reason: 'strong', total, final };
  return daysToClose > 0 ? { call: 'wait', reason: 'building', total, final } : { call: 'avoid', reason: 'thin', total, final };
}
