import type { Ipo } from '@/types/ipo';
import { estimatedListing, formatRupees, issuePrice, parseGainValue } from '@/lib/ipo/format';
import { lotPlan } from '@/lib/ipo/tools/ipo-lot-calculator';

/**
 * Tax and sell-side charges for FY 2026-27 (AY 2027-28), in one place so a Budget change is one edit.
 * Tax: Income-tax Act 2025 s.196 (short-term, old 111A) and s.198 (long-term, old 112A).
 * Charges: STT on a delivery sell, NSE transaction charge (BSE is 0.00375%), SEBI fee, GST, a typical DP charge.
 */
export const PROFIT_RULES = {
  fy: '2026-27',
  stcgRate: 0.2,
  ltcgRate: 0.125,
  ltcgExempt: 125000,
  cess: 0.04,
  sttSell: 0.001,
  exchangeCharge: 0.0000297,
  sebiFee: 0.000001,
  gst: 0.18,
  dpCharge: 15.93,
  basicExemption: 400000, // new regime, the default since FY 2023-24
  carryForwardYears: 8,
} as const;

export type ProfitInput = {
  issue: number;
  sell: number;
  shares: number;
  longTerm?: boolean;
  brokerage?: number;
  dp?: number;
  /** Other income for the year when the reader ticks "below the basic exemption limit"; null leaves the limit unused. */
  otherIncome?: number | null;
};

const paise = (value: number) => Math.round(value * 100) / 100;

/** Whole rupees without a sign, for lines whose sign is in the words ("you keep", "charges -"). */
export const unsignedRupees = (value: number) => formatRupees(Math.round(Math.abs(value)));

/** A tax rate with cess, in percent to one decimal: 20.8 short-term, 13 long-term. */
export const rateWithCess = (base: number) => Math.round(base * (1 + PROFIT_RULES.cess) * 1000) / 10;

/**
 * What one sale of IPO shares leaves you. Charges other than STT reduce the taxable gain (STT is not deductible).
 * The 87A rebate does not reach these special-rate gains; surcharge (income over ₹50 lakh) is ignored.
 * shortcut: the ₹1.25 lakh long-term exemption assumes no other equity gains this year; ask for them if readers need it.
 */
export function profitOf({ issue, sell, shares, longTerm = false, brokerage = 0, dp = PROFIT_RULES.dpCharge, otherIncome = null }: ProfitInput) {
  const r = PROFIT_RULES;
  const gross = (sell - issue) * shares;
  const turnover = sell * shares;
  const stt = turnover * r.sttSell;
  const exchange = turnover * r.exchangeCharge;
  const sebi = turnover * r.sebiFee;
  const gst = (brokerage + exchange + sebi) * r.gst;
  const dpCharge = shares > 0 ? dp : 0;
  const charges = stt + exchange + sebi + gst + dpCharge + brokerage;

  const taxableGain = gross - (charges - stt);
  const ltcgExempt = longTerm ? Math.min(Math.max(taxableGain, 0), r.ltcgExempt) : 0;
  const basicLeft = otherIncome === null ? 0 : Math.max(0, r.basicExemption - otherIncome);
  const taxBase = Math.max(0, taxableGain - ltcgExempt - basicLeft);
  const rate = (longTerm ? r.ltcgRate : r.stcgRate) * (1 + r.cess);
  const tax = Math.round(taxBase * rate);

  return {
    gross: paise(gross),
    turnover: paise(turnover),
    charges: { stt: paise(stt), exchange: paise(exchange), sebi: paise(sebi), gst: paise(gst), dp: paise(dpCharge), brokerage: paise(brokerage), total: paise(charges) },
    taxableGain: paise(taxableGain),
    tax,
    rate: rateWithCess(longTerm ? r.ltcgRate : r.stcgRate),
    net: paise(gross - charges - tax),
  };
}

export type ProfitStage = 'closed' | 'live' | 'listed';

/** One IPO as the calculator reads it: the price to sell at is the listing price once listed, else the GMP estimate. */
export type ProfitRow = {
  slug: string | null;
  name: string;
  stage: ProfitStage;
  issue: number;
  sell: number;
  source: 'listing' | 'gmp';
  /** GMP per share and when it was captured, for the "unofficial" label. */
  gmp: number | null;
  gmpAt: string | null;
  lotShares: number;
  /** Lots in the minimum retail application: 1 on Mainboard, often 2 on SME. */
  lots: number;
  hasAnalysis: boolean;
};

type Row = { ipo: Ipo; analysis?: unknown };

/** An IPO as a calculator row, or null without an issue price, a sell price or a lot size. */
export function profitRowOf({ ipo, analysis }: Row, stage: ProfitStage): ProfitRow | null {
  const issue = issuePrice(ipo);
  const plan = lotPlan(ipo);
  const lotShares = plan?.lotShares;
  const listed = stage === 'listed' ? parseGainValue(ipo.listing_price) : null;
  const sell = stage === 'listed' ? listed : estimatedListing(ipo).price;
  if (!issue || !sell || !lotShares || lotShares < 1) return null;

  const gmp = stage === 'listed' ? null : parseGainValue(ipo.gmp_ipo_gmp) ?? sell - issue;
  return {
    slug: ipo.slug || null,
    name: ipo.upcoming_ipo_2025 || ipo.ipo_name || '',
    stage,
    issue,
    sell,
    source: stage === 'listed' ? 'listing' : 'gmp',
    gmp,
    gmpAt: stage === 'listed' ? null : ipo.gmp_updated_at || null,
    lotShares,
    lots: plan?.rungs[0].minLots ?? 1,
    hasAnalysis: Boolean(analysis),
  };
}

const LISTED_SHOWN = 8;
/** Listing soon, then open now, then the latest listings (losers included), from getIpoBuckets. */
export function profitRowsOf({ live, closed, past }: { live: Row[]; closed: Row[]; past: Row[] }): ProfitRow[] {
  const of = (rows: Row[], stage: ProfitStage) => rows.map((row) => profitRowOf(row, stage)).filter((row): row is ProfitRow => row !== null);
  return [...of(closed, 'closed'), ...of(live, 'live'), ...of(past, 'listed').slice(0, LISTED_SHOWN)];
}

/** One minimum application, short-term, no brokerage: the default case the page shows. */
export const defaultCase = (row: ProfitRow) => profitOf({ issue: row.issue, sell: row.sell, shares: row.lotShares * row.lots });

/** The calculator's inputs as typed. */
export type ProfitFields = { issue: string; sell: string; lotShares: string; lots: number; longTerm: boolean; brokerage: string; dp: string; exempt: boolean; otherIncome: string };

const numberOf = (text: string) => (text.trim() === '' ? NaN : Number(text.replace(/,/g, '')));

/** Which fields are invalid, and the input for profitOf when none is. */
export function parseFields(fields: ProfitFields) {
  const [issue, sell, lotShares, brokerage, dp, otherIncome] = [fields.issue, fields.sell, fields.lotShares, fields.brokerage, fields.dp, fields.otherIncome].map(numberOf);
  const invalid = {
    issue: !(issue > 0),
    sell: !(sell > 0),
    lotShares: !(Number.isInteger(lotShares) && lotShares > 0),
    brokerage: !(brokerage >= 0),
    dp: !(dp >= 0),
    otherIncome: fields.exempt && !(otherIncome >= 0),
  };
  const input: ProfitInput | null = Object.values(invalid).some(Boolean)
    ? null
    : { issue, sell, shares: lotShares * fields.lots, longTerm: fields.longTerm, brokerage, dp, otherIncome: fields.exempt ? otherIncome : null };
  return { invalid, sell, input };
}
