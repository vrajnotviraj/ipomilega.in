import type { Ipo } from '@/types/ipo';
import {
  ALLOTMENT_CATEGORIES,
  dayNumberInIndia,
  getAllotmentRatio,
  getIpoType,
  getMarketLotRows,
  parseGainValue,
  type AllotmentCategoryDef,
} from '@/lib/ipo/format';
import { getBidCall } from '@/lib/ipo/listing-call/bid-call';
import { addWorkingDays, dayOf } from '@/lib/ipo/planner/days';
import { finalSubscription, typicalGain, type DaysLeft } from '@/lib/ipo/planner/demand';

export type Category = AllotmentCategoryDef['key'];

/** One minimum application in a category. */
export type BidOption = {
  category: Category;
  /** Rupees blocked by one application. */
  cost: number;
  /** Chance one application is allotted, 0 to 1. */
  odds: number;
  /** Rupees of shares one allotted application receives: all of `cost`, or less when a lottery winner gets only the minimum lot. */
  allotted: number;
  /** Rupees one allotted application gains if the IPO lists like similar past ones. */
  gain: number;
  /** True while the odds come from an estimate of the final subscription. */
  estimated: boolean;
};

export type PlannerIpo = {
  id: string;
  name: string;
  slug: string | null;
  logo: string | null;
  board: string;
  /** Listing gain in % of past IPOs with similar demand, see typicalGain. */
  typicalGain: number;
  /** Last day to bid. */
  closeDay: number;
  /** First day the money of a bid that wasn't allotted can be used again: the refund date, when banks unblock it. */
  freeDay: number;
  /** First day the money of an allotted bid is back, after selling on listing day. */
  cashDay: number;
  /** The listed companies whose shareholders may bid in the quota, or null when the IPO has none. */
  quotaParents: string[] | null;
  options: BidOption[];
};

/** `thin` is an Avoid from getBidCall; `slow` is still open but on course for demand that usually lists flat. */
export type SkipReason = 'noDates' | 'thin' | 'slow' | 'noLot';

export type SkippedIpo = { id: string; name: string; reason: SkipReason };

/** The IPO as the planner sees it, or the reason it can't be planned. */
export function toPlannerIpo(id: string, ipo: Ipo, slug: string | null, quotaParents: string[] | null = null): PlannerIpo | SkippedIpo {
  const name = ipo.upcoming_ipo_2025 || ipo.ipo_name || 'IPO';
  const skip = (reason: SkipReason): SkippedIpo => ({ id, name, reason });

  const closeDay = dayOf(ipo.ipo_dates?.ipo_close_date || ipo.closing_date);
  if (closeDay === null) return skip('noDates');
  if (getBidCall(ipo)?.call === 'avoid') return skip('thin');

  const daysLeft = daysLeftUntil(closeDay);
  const gainPercent = typicalGain(parseGainValue(ipo.total_sr), daysLeft);
  if (gainPercent <= 0) return skip('slow');

  const quota = quotaParents ?? (parseGainValue(ipo.shareholder_sr) !== null ? [] : null);
  const options = bidOptions(ipo, gainPercent, quota !== null, daysLeft);
  if (!options.length) return skip('noLot');

  return {
    id,
    name,
    slug,
    logo: ipo.image_url || null,
    board: getIpoType(ipo),
    typicalGain: gainPercent,
    closeDay,
    freeDay: dayAfterClose(ipo.ipo_dates?.refunds, closeDay) ?? addWorkingDays(closeDay, 2),
    cashDay: addWorkingDays(dayAfterClose(ipo.ipo_dates?.ipo_listing_date, closeDay) ?? addWorkingDays(closeDay, 3), 1),
    quotaParents: quota,
    options,
  };
}

export const isSkipped = (item: PlannerIpo | SkippedIpo): item is SkippedIpo => 'reason' in item;

function daysLeftUntil(closeDay: number): DaysLeft {
  const today = dayNumberInIndia(new Date());
  if (today >= closeDay) return 0;
  return addWorkingDays(today, 1) >= closeDay ? 1 : 2;
}

/** The minimum application in each category the IPO offers. */
function bidOptions(ipo: Ipo, gainPercent: number, hasQuota: boolean, daysLeft: DaysLeft): BidOption[] {
  return ALLOTMENT_CATEGORIES.filter((cat) => cat.key !== 'shareholder' || hasQuota).flatMap((cat) => {
    const cost = parseGainValue(getMarketLotRows(ipo.ipo_market_lot, cat.matchKeyword).min?.amount);
    return cost ? [bidOption(ipo, cat, cost, gainPercent, daysLeft)] : [];
  });
}

/**
 * Odds and value of one minimum application at the final subscription.
 *
 * Retail, S-HNI and shareholder winners get the whole application, so the odds are 1 in the subscription.
 * A B-HNI lottery winner gets only the S-HNI minimum, a `slot` share of the application, so the odds are 1 in subscription x slot.
 * Under that, nobody is drawn out: everyone gets their pro-rata share, which is never below the slot.
 */
function bidOption(ipo: Ipo, cat: AllotmentCategoryDef, cost: number, gainPercent: number, daysLeft: DaysLeft): BidOption {
  const live = getAllotmentRatio(ipo, cat).subscription;
  const subscription = Math.max(1, finalSubscription(cat.key, live, daysLeft));
  const slot = cat.key === 'bhni' ? slotShare(ipo, cost) : 1;
  const allotted = Math.round(cost * Math.max(slot, 1 / subscription));
  return {
    category: cat.key,
    cost,
    odds: Math.min(1, 1 / (subscription * slot)),
    allotted,
    gain: Math.round((allotted * gainPercent) / 100),
    estimated: daysLeft > 0 || !live,
  };
}

/** The share of a B-HNI application a lottery winner receives: the S-HNI minimum over the B-HNI minimum, about one fifth. */
function slotShare(ipo: Ipo, bhniCost: number): number {
  const slot = parseGainValue(getMarketLotRows(ipo.ipo_market_lot, 's[- ]?hni').min?.amount);
  return slot ? Math.min(1, slot / bhniCost) : 0.2;
}

/** The date's day number when it falls after the close; null for a missing or garbled date like "2026". */
function dayAfterClose(raw: string | undefined, closeDay: number): number | null {
  const day = dayOf(raw);
  return day !== null && day > closeDay ? day : null;
}
