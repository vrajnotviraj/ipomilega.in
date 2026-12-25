import type { Ipo } from '@/types/ipo';
import { getDaysUntilClosing, getIpoType, hasListed, isSme, isPastFivePmIst, parseGainValue } from '@/lib/ipo/format';
import record from './bid-record.json' with { type: 'json' };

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

const { apply, avoid } = record.year_2026.overall;
const inPercent = ({ ipos, winners, win_share, mean_return }: typeof apply) => ({
  ipos,
  winners,
  listedUp: Math.round(win_share * 100),
  averageGain: Math.round(mean_return * 1000) / 10,
});

/**
 * How the rule did on the IPOs that opened in 2026 and listed, by final subscription: the percent that closed above the issue price on
 * listing day, and the average return at that close, with each SME return held between -25% and +100%.
 */
export const BID_CALL_RECORD = { ipos: apply.ipos + avoid.ipos, apply: inPercent(apply), avoid: inPercent(avoid) };

type BoardFields = Partial<Pick<Ipo, 'ipo_type' | 'subscription_date_range' | 'ipo_details' | 'early_read_inputs'>>;

function recordBoardOf(ipo: BoardFields): 'mainboard' | 'nse_sme' | 'bse_sme' | 'overall' {
  if (getIpoType(ipo) === 'Mainboard') return 'mainboard';
  if (ipo.early_read_inputs) return ipo.early_read_inputs.board;
  const exchange = ipo.ipo_details?.ipo_listing ?? '';
  if (!isSme(ipo)) return 'overall';
  if (/nse/i.test(exchange)) return 'nse_sme';
  return /bse/i.test(exchange) ? 'bse_sme' : 'overall';
}

/** How IPOs with this call did on the IPO's own board, in 2026 and in all years, or on all boards when its board is unknown. */
export function getBoardRecord(ipo: BoardFields, call: 'apply' | 'avoid') {
  const board = recordBoardOf(ipo);
  return { board, year2026: record.year_2026[board][call], allYears: record.all_years[board][call], since: record.all_years.opened_from.slice(0, 4) };
}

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
