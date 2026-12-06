import type { Ipo } from '@/types/ipo';
import { getIpoType, getMarketLotRows, getPriceBand, issuePrice, parseGainValue } from '@/lib/ipo/format';

/** Retail applies up to ₹2 lakh, sHNI above that up to ₹10 lakh, bHNI above ₹10 lakh. */
export const RETAIL_CAP = 200000;
const SHNI_CAP = 1000000;
/** An IPO UPI mandate goes up to ₹5 lakh per application; above that, ASBA through net banking. */
const UPI_CAP = 500000;
/** The calculator's starting amount: about one retail lot, not ₹2 lakh. */
export const DEFAULT_AMOUNT = 15000;

export type Tier = 'retail' | 'shni' | 'bhni';
/** One rung of the ladder: a category and its lot range. maxLots is null for bHNI, which has no upper limit. */
export type Rung = { tier: Tier; minLots: number; maxLots: number | null };
/** What one lot is and the rungs, from the stored application rows (`fromRows`) or worked out when a row is missing. */
export type LotPlan = { lotShares: number; lotCost: number; sme: boolean; fromRows: boolean; rungs: Rung[] };

type LotFields = Pick<Ipo, 'ipo_market_lot' | 'price_band' | 'gmp_price_band' | 'ipo_price' | 'gmp_est_listing' | 'gmp_price_gain'> & Partial<Pick<Ipo, 'ipo_type' | 'subscription_date_range'>> & {
  ipo_details?: { ipo_price_band?: string; ipo_listing?: string; lot_size?: string };
};

// SME tables sometimes say plain "HNI" for the small-HNI rows.
const KEYWORD: Record<Tier, string> = { retail: 'retail', shni: 's[- ]?hni|^hni', bhni: 'b[- ]?hni' };

/** A stored row as numbers, or null when any figure is missing. Some feeds put other tables in ipo_market_lot. */
function rowOf(ipo: LotFields, tier: Tier, size: 'min' | 'max') {
  const row = getMarketLotRows(ipo.ipo_market_lot, KEYWORD[tier])[size];
  const lots = parseGainValue(row?.lot_size);
  const shares = parseGainValue(row?.shares);
  const amount = parseGainValue(row?.amount);
  return lots && shares && amount && lots > 0 ? { lots, shares, amount } : null;
}

/** Upper end of the price band: bids at cut-off are blocked at this price. */
const upperPrice = (ipo: LotFields) => parseGainValue(getPriceBand(ipo)?.split('-').at(-1)) || issuePrice(ipo);

/** Lot size, lot cost and the retail, sHNI and bHNI rungs for an IPO, or null when neither rows nor a lot size and price exist. */
export function lotPlan(ipo: LotFields): LotPlan | null {
  const rows = {
    retailMin: rowOf(ipo, 'retail', 'min'),
    retailMax: rowOf(ipo, 'retail', 'max'),
    shniMin: rowOf(ipo, 'shni', 'min'),
    shniMax: rowOf(ipo, 'shni', 'max'),
    bhniMin: rowOf(ipo, 'bhni', 'min'),
  };
  const sme = getIpoType(ipo) === 'SME';
  const base = rows.retailMin ?? rows.shniMin ?? rows.bhniMin;
  const price = upperPrice(ipo);
  const lotShares = base ? base.shares / base.lots : parseGainValue(ipo.ipo_details?.lot_size);
  const lotCost = base ? Math.round(base.amount / base.lots) : lotShares && price ? lotShares * price : null;
  if (!lotShares || !lotCost) return null;

  // Worked out only when a row is missing. SME individual investors apply for exactly 2 lots.
  const retailMin = rows.retailMin?.lots ?? (sme ? 2 : 1);
  const retailMax = rows.retailMax?.lots ?? (sme ? retailMin : Math.max(retailMin, Math.floor(RETAIL_CAP / lotCost)));
  const shniMin = rows.shniMin?.lots ?? retailMax + 1;
  const shniMax = rows.shniMax?.lots ?? Math.max(shniMin, Math.floor(SHNI_CAP / lotCost));
  const bhniMin = rows.bhniMin?.lots ?? shniMax + 1;

  return {
    lotShares,
    lotCost,
    sme,
    fromRows: Object.values(rows).every(Boolean),
    rungs: [
      { tier: 'retail', minLots: retailMin, maxLots: retailMax },
      { tier: 'shni', minLots: shniMin, maxLots: shniMax },
      { tier: 'bhni', minLots: bhniMin, maxLots: null },
    ],
  };
}

export type LotResult = {
  /** Lots the amount buys and can be applied for: 0 when below the minimum application. */
  lots: number;
  /** Money blocked for those lots, at the upper band. */
  cost: number;
  /** Category those lots fall in, or null below the minimum. */
  tier: Tier | null;
  /** Rupees short of the minimum application, 0 when the amount reaches it. */
  short: number;
  /** Minimum application in lots and rupees. */
  minLots: number;
  minCost: number;
  /** Retail, shareholder and employee bids up to ₹2 lakh can tick cut-off; NII must bid a price. */
  cutOff: boolean;
  /** Whether a UPI mandate covers it. */
  upi: boolean;
};

/** How many lots `amount` rupees buys, and which category that puts the application in. lots = floor(amount / lot cost). */
export function lotsFor(plan: LotPlan, amount: number): LotResult {
  const minLots = plan.rungs[0].minLots;
  const minCost = minLots * plan.lotCost;
  const bought = Math.floor(Math.max(0, amount) / plan.lotCost);
  // The highest rung the lots reach. Lots past a rung's max with no rung above stay in it.
  const rung = [...plan.rungs].reverse().find((r) => bought >= r.minLots) ?? null;
  const lots = rung ? bought : 0;
  const cost = lots * plan.lotCost;
  return {
    lots,
    cost,
    tier: rung?.tier ?? null,
    short: rung ? 0 : minCost - Math.max(0, amount),
    minLots,
    minCost,
    cutOff: rung?.tier === 'retail' && cost <= RETAIL_CAP,
    upi: lots > 0 && cost <= UPI_CAP,
  };
}

/** Most lots one UPI mandate covers. */
export const upiMaxLots = (plan: LotPlan) => Math.floor(UPI_CAP / plan.lotCost);

/** "UPI works", "UPI up to N lots, ASBA above" or "ASBA only" for a rung. */
export function rungPayment(plan: LotPlan, rung: Rung): 'upi' | 'split' | 'asba' {
  const upiLots = upiMaxLots(plan);
  if (rung.minLots > upiLots) return 'asba';
  return rung.maxLots !== null && rung.maxLots <= upiLots ? 'upi' : 'split';
}

/** Rupees a whole number of lots blocks. */
export const costOf = (plan: LotPlan, lots: number) => lots * plan.lotCost;

/** An IPO the calculator can use: open or upcoming, with a lot plan. `slug` is null when it cannot deep-link. */
export type LotIpo = { slug: string | null; name: string; open: boolean; date: string | null; analysis: boolean; plan: LotPlan };

type Row = { ipo: Ipo; analysis?: unknown };

/** One IPO for the calculator, or null without a lot plan. `date` is the close date when open, else the open date. */
function lotIpoOf({ ipo, analysis }: Row, open: boolean): LotIpo | null {
  const plan = lotPlan(ipo);
  if (!plan) return null;
  const date = open ? ipo.ipo_dates?.ipo_close_date || ipo.closing_date : ipo.ipo_dates?.ipo_open_date || ipo.open_date;
  return { slug: ipo.slug || null, name: ipo.upcoming_ipo_2025 || ipo.ipo_name || '', open, date: date || null, analysis: Boolean(analysis), plan };
}

/** Open IPOs (closing soonest first) then upcoming ones (opening soonest first), each with a lot plan. */
export function lotIpos({ live, upcoming }: { live: Row[]; upcoming: Row[] }): LotIpo[] {
  return [...live.map((row) => lotIpoOf(row, true)), ...upcoming.map((row) => lotIpoOf(row, false))].filter((ipo): ipo is LotIpo => ipo !== null);
}

/** The IPO shown first: the open one closing soonest whose minimum `amount` covers, else the first on the list. */
export const defaultIndex = (ipos: LotIpo[], amount: number) => Math.max(0, ipos.findIndex((ipo) => ipo.open && lotsFor(ipo.plan, amount).lots > 0));
