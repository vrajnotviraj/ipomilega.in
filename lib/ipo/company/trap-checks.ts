import type { Ipo } from '@/types/ipo';
import type { IpoComprehensiveAnalysis } from '@/types/ipo-comprehensive-analysis';
import { parseGainValue } from '@/lib/ipo/format';
import { debtToEquity, fullYears, withoutMisprints } from '@/lib/ipo/company/financial-years';

type CheckId = 'sellerShare' | 'promotersSelling' | 'profitJump' | 'lastYearResult' | 'debt' | 'priceToEarnings' | 'generalPurposes';

/** `finding` names the sentence to show in messages/<lang>/analysis.json; `values` are its figures, amounts in crores. */
export interface TrapCheck {
  id: CheckId;
  status: 'flag' | 'clear';
  finding: CheckId | 'promotersNotSelling';
  values: Record<string, number>;
}

const FLAG_ABOVE = { sellerSharePercent: 50, profitTimes: 2, debtToEquity: 1.5, priceToEarnings: 60 };
const FLAG_FROM_GENERAL_PERCENT = 20;

/** The usual reasons a share disappoints its owners, checked where the figures exist. Pass the English documents, since it matches words in them. */
export function getTrapChecks(ipo: Pick<Ipo, 'issue' | 'ipo_valuation'>, stored: IpoComprehensiveAnalysis): TrapCheck[] {
  const analysis = { ...stored, financialReport: withoutMisprints(stored.financialReport ?? []) };
  return [
    sellerShare(ipo),
    promotersSelling(ipo, analysis),
    profitJump(analysis),
    lastYearResult(analysis),
    debt(ipo, analysis),
    priceToEarnings(ipo),
    generalPurposes(ipo),
  ].filter((check) => check !== null);
}

const checked = (id: CheckId, isFlag: boolean, values: Record<string, number>, finding: TrapCheck['finding'] = id): TrapCheck => ({
  id, status: isFlag ? 'flag' : 'clear', finding, values,
});

/** Fresh issue plus offer for sale in crores, or null unless both are known. */
function issueTotal({ issue }: Pick<Ipo, 'issue'>): number | null {
  if (typeof issue?.fresh_issue_cr !== 'number' || typeof issue.offer_for_sale_cr !== 'number') return null;
  return issue.fresh_issue_cr + issue.offer_for_sale_cr || null;
}

function sellerShare(ipo: Pick<Ipo, 'issue'>): TrapCheck | null {
  const total = issueTotal(ipo);
  if (total === null) return null;
  const percent = (ipo.issue!.offer_for_sale_cr! / total) * 100;
  return checked('sellerShare', percent > FLAG_ABOVE.sellerSharePercent, { percent });
}

function promotersSelling({ issue }: Pick<Ipo, 'issue'>, analysis: IpoComprehensiveAnalysis): TrapCheck | null {
  const nobodySells = issue?.offer_for_sale_cr === 0;
  const selling = nobodySells ? false : analysis.fundamentals?.offer_structure?.promoters_selling;
  if (typeof selling !== 'boolean') return null;
  return checked('promotersSelling', selling, {}, selling ? 'promotersSelling' : 'promotersNotSelling');
}

function profitJump(analysis: IpoComprehensiveAnalysis): TrapCheck | null {
  const [before, latest] = fullYears(analysis.financialReport).slice(-2);
  const from = parseGainValue(before?.report.profit_after_tax);
  const to = parseGainValue(latest?.report.profit_after_tax);
  if (from === null || to === null || from <= 0) return null;
  return checked('profitJump', to > from * FLAG_ABOVE.profitTimes, { from, to, year: latest.year });
}

function lastYearResult(analysis: IpoComprehensiveAnalysis): TrapCheck | null {
  const latest = fullYears(analysis.financialReport).at(-1);
  const profit = parseGainValue(latest?.report.profit_after_tax);
  if (!latest || profit === null) return null;
  return checked('lastYearResult', profit < 0, { profit, year: latest.year });
}

const LENDS_MONEY = /\bNBFC\b|non-banking|microfinance|\blending\b|personal loans|asset reconstruction/i;
const LENDER_NAME = /\b(bank|finance|fincorp|asset reconstruction)( company)?( limited| ltd\.?)?$/i;

/** Lenders borrow in order to lend, so high debt is normal for them. */
const isLender = ({ company_name, fundamentals }: IpoComprehensiveAnalysis) =>
  LENDER_NAME.test(company_name?.trim() ?? '') || LENDS_MONEY.test(fundamentals?.business_model ?? '');

function debt(ipo: Pick<Ipo, 'ipo_valuation'>, analysis: IpoComprehensiveAnalysis): TrapCheck | null {
  // The analysis's own ratio is left out: some of them divide all liabilities, not debt, by equity.
  const ratio = debtToEquity(analysis.financialReport, ipo.ipo_valuation?.debt_to_equity_ratio);
  if (ratio === null || isLender(analysis)) return null;
  return checked('debt', ratio > FLAG_ABOVE.debtToEquity, { ratio });
}

function priceToEarnings(ipo: Pick<Ipo, 'ipo_valuation'>): TrapCheck | null {
  const times = parseGainValue(ipo.ipo_valuation?.priceearning_pe_ratio);
  if (times === null || times <= 0) return null;
  return checked('priceToEarnings', times > FLAG_ABOVE.priceToEarnings, { times });
}

/** General corporate purposes as a share of the issue. A purpose that lumps in acquisitions or fees has no figure of its own, so there is no check. */
function generalPurposes(ipo: Pick<Ipo, 'issue'>): TrapCheck | null {
  const purposes = (ipo.issue?.objects ?? []).filter(({ purpose }) => /general corporate/i.test(purpose ?? ''));
  const total = issueTotal(ipo);
  if (total === null || purposes.length !== 1) return null;
  const { purpose, amount_cr: amount } = purposes[0];
  if (amount === null || !/^general corporate (purposes?|expenses)\W*$/i.test(purpose.trim())) return null;
  const percent = (amount / total) * 100;
  return checked('generalPurposes', percent >= FLAG_FROM_GENERAL_PERCENT, { amount, percent });
}
