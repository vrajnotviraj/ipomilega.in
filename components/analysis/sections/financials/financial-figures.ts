import type { FinancialReport } from "@/types/ipo";
import type { Dictionary } from "@/messages";
import { DAY_MS, parseGainValue } from "@/lib/ipo/format";
import { fullYears, isSameBasis, periodTime } from "@/lib/ipo/company/financial-years";

export interface FinancialHighlight {
  label: string;
  value: string;
  /** Signed change on the year before, as text and as a number for its colour. Null without a comparable year. */
  change: { text: string; value: number } | null;
  /** True when the figure itself is below zero (a loss or a negative margin), so it reads in loss red. */
  isLoss: boolean;
}

/** A report figure in crores; the feed writes them as strings, sometimes with commas. */
export const croresOf = (raw: string | undefined) => parseGainValue(raw) ?? 0;

/** A short chart label: "FY25" for a year ending in March, "Sep 24" for any other period end, else the period as written. */
export function periodLabel(period: string): string {
  const time = periodTime(period);
  if (time === null) return period;
  const date = new Date(time);
  const shortYear = String(date.getFullYear()).slice(2);
  if (date.getMonth() === 2) return `FY${shortYear}`;
  return `${date.toLocaleDateString("en-US", { month: "short" })} ${shortYear}`;
}

/** The latest period when it covers part of a year, with its months since 31 March. Null when no report shows the year ends in March. */
export function partYear(reports: FinancialReport[]): { period: string; months: number } | null {
  const endMonths = reports.map((report) => periodTime(report.period_ended || "")).map((time) => (time === null ? null : new Date(time).getMonth()));
  const latest = endMonths.at(-1);
  if (latest == null || latest === 2 || !endMonths.includes(2)) return null;
  return { period: periodLabel(reports.at(-1)!.period_ended), months: (latest + 10) % 12 };
}

/** A period's end as "31 Mar 2026", else the period as written. */
function periodEnd(period: string): string {
  const time = periodTime(period);
  return time === null ? period : new Date(time).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

/** The reports that state revenue or profit, oldest first, and whether every period could be dated (only then are year-on-year changes safe). */
export function sortReports(allReports: FinancialReport[]): { reports: FinancialReport[]; dated: boolean } {
  const reports = allReports.filter((report) => parseGainValue(report.revenue) !== null || parseGainValue(report.profit_after_tax) !== null);
  const times = reports.map((report) => periodTime(report.period_ended || ""));
  if (times.some((time) => time === null)) return { reports, dated: false };

  const sorted = reports.map((report, i) => ({ report, time: times[i]! })).sort((a, b) => a.time - b.time);
  return { reports: sorted.map((entry) => entry.report), dated: true };
}

/**
 * The latest report that has one about a year before it, so a part-year stub period is never compared with a full year.
 * A standalone year has nothing to compare with a consolidated one. Falls back to the latest full year, then the newest report.
 */
function latestYearPair(reports: FinancialReport[], dated: boolean) {
  const latest = reports[reports.length - 1];
  if (!dated) return { current: latest, previous: null };

  for (let i = reports.length - 1; i > 0; i--) {
    const [previous, current] = [reports[i - 1], reports[i]];
    const gapDays = (periodTime(current.period_ended)! - periodTime(previous.period_ended)!) / DAY_MS;
    if (gapDays >= 330 && gapDays <= 400) return { current, previous: isSameBasis(previous, current) ? previous : null };
  }
  return { current: fullYears(reports).at(-1)?.report ?? latest, previous: null };
}

/** Crores as "₹354 Cr" or "-₹7.52 Cr". */
export const formatCrores = (value: number) =>
  `${value < 0 ? "-" : ""}₹${Math.abs(value).toLocaleString("en-IN", { maximumFractionDigits: Math.abs(value) >= 100 ? 0 : 2 })} Cr`;

const signed = (value: number, unit: string) => `${value > 0 ? "+" : ""}${value.toFixed(1)}${unit}`;

/** Percent change, or null when the base is zero or negative and a percentage would mislead. */
function percentChange(current: number, previous: number | null) {
  if (previous === null || previous <= 0) return null;
  const value = ((current - previous) / previous) * 100;
  return { text: signed(value, "%"), value };
}

type Figure = "revenue" | "profit_after_tax" | "assets";

const marginOf = (report: FinancialReport) => {
  const revenue = croresOf(report.revenue);
  const profit = parseGainValue(report.profit_after_tax);
  return revenue > 0 && profit !== null ? (profit / revenue) * 100 : null;
};

/** Revenue, profit, net margin and assets for the latest year, each with its change on the year before. */
export function getFinancialHighlights(reports: FinancialReport[], dated: boolean, d: Dictionary) {
  const words = d.analysis.financials;
  const { current, previous } = latestYearPair(reports, dated);
  const previousOf = (field: Figure) => (previous ? parseGainValue(previous[field]) : null);
  // A missing figure reads N/A, never ₹0.
  const amount = (field: Figure) => {
    const value = parseGainValue(current[field]);
    return {
      value: value === null ? d.common.na : formatCrores(value),
      change: value === null ? null : percentChange(value, previousOf(field)),
    };
  };

  const profit = parseGainValue(current.profit_after_tax);
  const margin = marginOf(current);
  const previousMargin = previous ? marginOf(previous) : null;
  const marginChange = margin !== null && previousMargin !== null ? margin - previousMargin : null;

  const highlights: FinancialHighlight[] = [
    { label: words.revenue, ...amount("revenue"), isLoss: false },
    { label: words.profitAfterTax, ...amount("profit_after_tax"), isLoss: profit !== null && profit < 0 },
    {
      label: words.netMargin,
      value: margin === null ? d.common.na : `${margin.toFixed(1)}%`,
      change: marginChange === null ? null : { text: signed(marginChange, ` ${words.pts}`), value: marginChange },
      isLoss: margin !== null && margin < 0,
    },
    { label: words.assets, ...amount("assets"), isLoss: false },
  ];

  return {
    highlights,
    period: periodEnd(current.period_ended),
    previousPeriod: previous ? periodEnd(previous.period_ended) : null,
  };
}
