import type { FinancialReport } from '@/types/ipo';
import { parseGainValue, parseIpoDate } from '@/lib/ipo/format';

/** When a period ended, from "31 Mar 2025", "Jun 2025", "2025 (Standalone)" or "FY25". A bare year ends on 31 March. */
export function periodTime(period: string): number | null {
  const text = period.replace(/\(.*\)/, '').trim();
  const month = text.match(/^([a-z]+)\s+(\d{4})$/i);
  const monthStart = month && new Date(`1 ${month[1]} ${month[2]}`);
  if (monthStart && !isNaN(monthStart.getTime())) return new Date(monthStart.getFullYear(), monthStart.getMonth() + 1, 0).getTime();

  const exact = parseIpoDate(text);
  if (exact) return exact.getTime();
  const year = periodYear(text);
  return year ? new Date(year, 2, 31).getTime() : null;
}

/** The year in "2025" or "FY25", or null. */
function periodYear(text: string): number | null {
  const fullYear = text.match(/\b(20\d{2})\b/)?.[1];
  if (fullYear) return Number(fullYear);
  const shortYear = text.match(/FY\s*'?(\d{2})\b/i)?.[1];
  return shortYear ? 2000 + Number(shortYear) : null;
}

/** False when one period is consolidated and the other standalone, so their figures are not comparable. */
export const isSameBasis = (a: FinancialReport, b: FinancialReport) => basisOf(a) === basisOf(b);
const basisOf = (report: FinancialReport) => report.period_ended?.match(/\((.*)\)/)?.[1].toLowerCase() ?? null;

/**
 * The reports without figures their own row rules out: a profit in a year whose expense is above its revenue
 * (a loss stored without its minus sign), a revenue that repeats the assets, and a net worth well below the reserves it includes.
 */
export const withoutMisprints = (reports: (FinancialReport & { reserves_and_surplus?: string })[]): FinancialReport[] =>
  reports.map((report) => {
    const isUnsignedLoss = (parseGainValue(report.profit_after_tax) ?? 0) > 0 && isAbove(report.expense, report.revenue);
    const isNetWorthTooLow = isAbove(report.reserves_and_surplus, report.net_worth, 1.1);
    const revenue = parseGainValue(report.revenue);
    const isRevenueAssets = revenue !== null && revenue === parseGainValue(report.assets);
    return {
      ...report,
      ...(isRevenueAssets && { revenue: '' }),
      ...(isUnsignedLoss && { profit_after_tax: '' }),
      ...(isNetWorthTooLow && { net_worth: undefined }),
    };
  });

/** Whether both figures are known and the first is above the second times `margin`. */
function isAbove(first: string | undefined, second: string | undefined, margin = 1): boolean {
  const [a, b] = [parseGainValue(first), parseGainValue(second)];
  return a !== null && b !== null && a > b * margin;
}

const [MARCH, DECEMBER] = [2, 11];

/**
 * The latest run of consecutive full years on one basis, oldest first and at most three. Part years are left out.
 * Years end in March, or in December for a company with no March report.
 */
export function fullYears(reports: FinancialReport[]): { year: number; report: FinancialReport }[] {
  const dated = reports.flatMap((report) => {
    const time = periodTime(report.period_ended ?? '');
    return time === null ? [] : [{ end: new Date(time), report }];
  });
  const endMonth = dated.some(({ end }) => end.getMonth() === MARCH) ? MARCH : DECEMBER;
  const years = dated
    .filter(({ end, report }) => end.getMonth() === endMonth && parseGainValue(report.revenue) !== null)
    .map(({ end, report }) => ({ year: end.getFullYear(), report }))
    .sort((a, b) => a.year - b.year);

  const run = years.slice(-1);
  for (const entry of years.slice(0, -1).reverse()) {
    if (run.length === 3 || entry.year !== run[0].year - 1 || !isSameBasis(entry.report, run[0].report)) break;
    run.unshift(entry);
  }
  return run;
}

/** Yearly revenue growth in percent from the first to the last full year, or null with fewer than two. */
export function revenueCagr(reports: FinancialReport[]): number | null {
  const years = fullYears(reports);
  const first = parseGainValue(years[0]?.report.revenue);
  const last = parseGainValue(years.at(-1)?.report.revenue);
  if (years.length < 2 || !first || first < 0 || last === null || last < 0) return null;
  return ((last / first) ** (1 / (years.length - 1)) - 1) * 100;
}

/** The latest full year's profit as a percent of closing net worth and, with the year before, of average net worth. */
export function returnsOnNetWorth(reports: FinancialReport[]): { onClosing: number | null; onAverage: number | null } {
  const [before, latest] = [undefined, ...fullYears(reports)].slice(-2);
  const profit = parseGainValue(latest?.report.profit_after_tax);
  const closing = parseGainValue(latest?.report.net_worth);
  const opening = parseGainValue(before?.report.net_worth);
  if (profit === null || !closing || closing < 0) return { onClosing: null, onAverage: null };
  return {
    onClosing: (profit / closing) * 100,
    onAverage: opening && opening > 0 ? (profit / ((opening + closing) / 2)) * 100 : null,
  };
}

/** Above this a scraped debt to equity is a misprint, such as the return on equity in the wrong row. */
const HIGHEST_PLAUSIBLE_RATIO = 20;

/** Borrowings over net worth at the latest full year end, else the scraped ratio, else the analysis's own. */
export function debtToEquity(reports: FinancialReport[], scraped: string | undefined, analysed?: number | string | null): number | null {
  const latest = fullYears(reports).at(-1)?.report;
  const borrowings = parseGainValue(latest?.total_borrowing);
  const netWorth = parseGainValue(latest?.net_worth);
  if (borrowings !== null && netWorth !== null && netWorth > 0) return borrowings / netWorth;
  return [scraped, analysed == null ? undefined : String(analysed)]
    .map(parseGainValue)
    .find((ratio) => ratio !== null && ratio >= 0 && ratio <= HIGHEST_PLAUSIBLE_RATIO) ?? null;
}
