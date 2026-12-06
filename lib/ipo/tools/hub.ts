import type { Ipo } from '@/types/ipo';
import type { BuyBeforeIpo, QuotaIpo } from '@/lib/ipo/quota';
import {
  ALLOTMENT_CATEGORIES, allotmentOddsN, daysFromToday, getAllotmentRatio, getIpoType, getMarketLotRows, gmpGainPerApplication, newestTimestamp,
  parseEstListingPercent, parseGainValue,
} from '@/lib/ipo/format';

type Row = { ipo: Ipo; analysis?: unknown };
type Buckets = { live: Row[]; upcoming: Row[]; closed: Row[]; past: Row[] };
type Quota = { ipos: QuotaIpo[]; rumoured: QuotaIpo[]; buyBefore: BuyBeforeIpo[] };

const RETAIL = ALLOTMENT_CATEGORIES[0];
const nameOf = (row: Row) => row.ipo.upcoming_ipo_2025 || '';
const allotmentDate = (row: Row) => row.ipo.ipo_dates?.basis_of_allotment;

/** Quota IPOs whose last day to buy is still open (3:30 PM IST on the day), soonest first. */
const openBuyBefore = (quota: Quota) =>
  quota.buyBefore.filter((ipo) => ipo.lastBuyDate && !ipo.lastBuyClosed).sort((a, b) => a.lastBuyDate!.localeCompare(b.lastBuyDate!));

/** The first open or upcoming IPO (bucket order) with a minimum retail application amount. */
function soonestLot(rows: Row[]) {
  for (const row of rows) {
    const amount = parseGainValue(getMarketLotRows(row.ipo.ipo_market_lot, RETAIL.matchKeyword).min?.amount);
    if (amount) return { name: nameOf(row), amount };
  }
  return null;
}

/** The open IPO with the longest retail draw; an undersubscribed book (1 in 1) says nothing. */
function longestRetailDraw(live: Row[]) {
  const best = live
    .map((row) => ({ row, lottery: getAllotmentRatio(row.ipo, RETAIL).lottery }))
    .filter((entry): entry is { row: Row; lottery: number } => entry.lottery !== null && entry.lottery > 1)
    .sort((a, b) => b.lottery - a.lottery)[0];
  return best ? { name: nameOf(best.row), n: allotmentOddsN(best.lottery)! } : null;
}

/** Closed IPOs with an allotment date, as days from today. */
const allotmentDays = (closed: Row[], now: Date) =>
  closed.flatMap((row) => {
    const days = daysFromToday(allotmentDate(row), now);
    return days === null ? [] : [{ row, days }];
  });

/** The soonest allotment after today, or null. */
function nextAllotment(days: { row: Row; days: number }[]) {
  const next = days.filter((entry) => entry.days > 0).sort((a, b) => a.days - b.days)[0];
  return next ? { name: nameOf(next.row), date: allotmentDate(next.row)! } : null;
}

/** The latest listing with a listing gain, or null. */
function latestListing(past: Row[]) {
  for (const row of past) {
    const gain = parseGainValue(row.ipo.listing_gain);
    if (gain !== null) return { name: nameOf(row), gain };
  }
  return null;
}

/** The one live figure each hub card shows, as raw values for the page to word; null when today's data has nothing to say. */
export function hubFigures({ live, upcoming, closed, past }: Buckets, quota: Quota, now = new Date()) {
  const days = allotmentDays(closed, now);
  return {
    updatedAt: newestTimestamp([...live, ...closed].map((row) => row.ipo.subscription_captured_at)),
    quota: { count: quota.ipos.length, nextBuyDate: openBuyBefore(quota)[0]?.lastBuyDate ?? null },
    quotaList: quota.ipos.length + quota.rumoured.length,
    planner: live.length + upcoming.length,
    lots: soonestLot([...live, ...upcoming]),
    chances: longestRetailDraw(live),
    allotmentsToday: days.filter((entry) => entry.days === 0).length,
    nextAllotment: nextAllotment(days),
    listing: latestListing(past),
  };
}

/** Open IPOs for the hub's Open now strip, closing soonest first, with the answers each card shows before the click. */
export const openNowOf = (live: Row[], now = new Date()) =>
  live
    .filter((row) => row.ipo.slug)
    .map((row) => {
      const { ipo } = row;
      const retail = getAllotmentRatio(ipo, RETAIL);
      const closes = ipo.ipo_dates?.ipo_close_date || ipo.closing_date;
      return {
        ipo,
        slug: ipo.slug!,
        name: nameOf(row),
        closes,
        closesIn: daysFromToday(closes, now),
        sme: getIpoType(ipo) === 'SME',
        /** Retail times subscribed, null before the first reading. */
        retail: retail.subscription,
        /** The N in "about 1 in N"; null when every retail applicant gets a lot or there is no reading. */
        oddsN: retail.lottery !== null && retail.lottery > 1 ? allotmentOddsN(retail.lottery) : null,
        everyoneGetsALot: retail.lottery !== null && retail.lottery <= 1,
        gmp: parseEstListingPercent(ipo.gmp_price_gain),
        gmpGain: gmpGainPerApplication(ipo),
        minBid: parseGainValue(getMarketLotRows(ipo.ipo_market_lot, RETAIL.matchKeyword).min?.amount),
        hasAnalysis: Boolean(row.analysis),
      };
    })
    .sort((a, b) => (a.closesIn ?? Infinity) - (b.closesIn ?? Infinity));

/** When the open IPOs' subscription was last read. */
export const openNowAsOf = (live: Row[]) => newestTimestamp(live.map((row) => row.ipo.subscription_captured_at));

/** For the empty Open now strip: the next three IPOs to open, soonest first. */
export const nextOpeningOf = (upcoming: Row[], now = new Date()) =>
  upcoming
    .flatMap((row) => {
      const opens = row.ipo.ipo_dates?.ipo_open_date;
      const days = daysFromToday(opens, now);
      return days === null || days < 0 ? [] : [{ ipo: row.ipo, name: nameOf(row), opens: opens!, days, hasAnalysis: Boolean(row.analysis) }];
    })
    .sort((a, b) => a.days - b.days)
    .slice(0, 3);

/** The quota checker tile's preview: dated last days to buy still open, soonest first, then quota IPOs with no date yet. */
export function quotaPreviewOf(quota: Quota, size = 3) {
  const undated = quota.ipos.filter((ipo) => !ipo.lastBuyDate);
  return [...openBuyBefore(quota), ...undated].slice(0, size).map((ipo) => ({ id: ipo.id, name: ipo.name, parent: ipo.parents[0] ?? null, lastBuyDate: ipo.lastBuyDate }));
}
