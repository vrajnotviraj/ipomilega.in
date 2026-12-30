import type { IpoComprehensiveAnalysis } from "@/types/ipo-comprehensive-analysis";
import type { Ipo } from "@/types/ipo";
import type { Dictionary } from "@/messages";
import {
  ALLOTMENT_CATEGORIES,
  allotmentOddsN,
  formatIssueSize,
  formatPriceBand,
  formatRupees,
  getAllotmentRatio,
  getPriceBand,
  ipoIssueSize,
  parseGainValue,
} from "@/lib/ipo/format";
import type { ShareFacts } from "@/lib/seo/share";

type SectionKey = "overview" | "timing" | "financials" | "risk" | "performance" | "flexibility";
type SectionNames = Dictionary["analysis"]["sections"];

export interface SectionTab {
  key: SectionKey;
  label: string;
  score?: number;
}

/** The page's sections in reading order, leaving out any the analysis has no data for. Timing leads: "apply now?" is the first question. */
export function getSectionTabs(analysis: IpoComprehensiveAnalysis, names: SectionNames): SectionTab[] {
  const sections = [
    { key: "timing", label: names.timing, data: analysis.time },
    { key: "financials", label: names.financials, data: analysis.fundamentals },
    { key: "risk", label: names.risk, data: analysis.risk_meter },
    { key: "performance", label: names.performance, data: analysis.performance },
    { key: "flexibility", label: names.flexibility, data: analysis.flexibility },
  ] as const;

  const scoredTabs = sections
    .filter((section) => section.data)
    .map(({ key, label, data }) => ({ key, label, score: data.score ?? 0 }));

  return [{ key: "overview", label: names.overview }, ...scoredTabs];
}

/** The five section scores in the fixed order the radar draws them. */
export function getScoreAxes(analysis: IpoComprehensiveAnalysis, names: SectionNames) {
  return [
    { label: names.financials, score: analysis.fundamentals?.score ?? 0 },
    { label: names.performance, score: analysis.performance?.score ?? 0 },
    { label: names.flexibility, score: analysis.flexibility?.score ?? 0 },
    { label: names.timing, score: analysis.time?.score ?? 0 },
    { label: names.risk, score: analysis.risk_meter?.score ?? 0 },
  ];
}

/** The four issue dates as strings, empty when missing. */
export function getIssueDates(analysis: IpoComprehensiveAnalysis) {
  return {
    opening: analysis.time?.issue_dates?.opening || "",
    closing: analysis.time?.issue_dates?.closing || "",
    allotment: analysis.time?.allotment_timeline?.date || "",
    listing: analysis.time?.listing_details?.expected_date || "",
  };
}

/** The price band as "₹93-99" from the IPO record, which follows revisions, or else the analysis. "Price TBA" or "N/A" without one. */
export const priceBandText = (analysis: IpoComprehensiveAnalysis, ipo: Ipo) => formatPriceBand(getPriceBand(ipo) ?? analysis.ipo_details?.price_band);

/** Cost of one lot at the cut-off (the last number in the band). */
function getMinInvestment(analysis: IpoComprehensiveAnalysis, ipo: Ipo): number | null {
  const bandNumbers = priceBandText(analysis, ipo).replace(/,/g, "").match(/\d+(?:\.\d+)?/g);
  const cutOffPrice = bandNumbers?.length ? parseFloat(bandNumbers[bandNumbers.length - 1]) : null;
  const lotShares = getLotShares(analysis);
  return cutOffPrice && lotShares ? cutOffPrice * lotShares : null;
}

/** The cost of one lot as "₹1,49,760", or the N/A word. */
export const formatMinInvestment = (analysis: IpoComprehensiveAnalysis, ipo: Ipo, na: string) => {
  const value = getMinInvestment(analysis, ipo);
  return value ? formatRupees(value) : na;
};

/** Shares per lot, from ipo_details.shares or else lot_size. */
export function getLotShares(analysis: IpoComprehensiveAnalysis): number | undefined {
  return analysis.ipo_details?.shares || analysis.ipo_details?.lot_size;
}

/** To two decimals: 12.346 as 12.35. */
export const round2 = (value: number) => Math.round(value * 100) / 100;

/** An amount in crores with every digit it has: 1255.5 as "₹1,255.5 Cr". */
export const croreText = (crores: number) => `${formatRupees(crores)} Cr`;

/** The issue size as "₹255 Cr", or as the source writes it when it has no crore amount. Null when unknown. */
export function getIssueSize(analysis: IpoComprehensiveAnalysis, ipo: Ipo): string | null {
  const size = ipoIssueSize(ipo) ?? formatIssueSize(analysis.ipo_details?.issue_size);
  const crores = size?.match(/([\d,]+(?:\.\d+)?)\s*cr/i)?.[1];
  return crores ? croreText(Number(crores.replace(/,/g, ""))) : size;
}

/** Whether any investor category has allotment odds yet. */
export function hasAllotmentOdds(ipo: Ipo): boolean {
  return ALLOTMENT_CATEGORIES.some((category) => allotmentOddsN(getAllotmentRatio(ipo, category).lottery) !== null);
}

/** What the company does, from the business model or else its market position. */
export function getAboutLine(analysis: IpoComprehensiveAnalysis): string | null {
  return analysis.fundamentals?.business_model?.trim() || analysis.fundamentals?.market_position?.trim() || null;
}

/**
 * The first sentence of the analysis summary that quotes no figure, as the page's one-line verdict, or null without one.
 * The figure tiles beside it are computed from the company's reports; the summary's own numbers can differ.
 * ponytail: splits at ". " before a capital, so "Ltd. Board" cuts early.
 */
export function getVerdict(analysis: IpoComprehensiveAnalysis): string | null {
  const summary = (analysis.fundamentals?.summary || "").replace(/\s+/g, " ").trim();
  // A single capital before the period is an initial ("M. K. Sons"), not a sentence end. "।" ends a Hindi sentence.
  const sentences = summary.split(/(?<=[.!?।])(?<!\b[A-Z]\.)\s+(?=[^\p{Ll}\p{Nd}])/u);
  return sentences.find((sentence) => sentence && !/\p{Nd}/u.test(sentence)) ?? null;
}

function firstNumber(value: string): number {
  const match = value.match(/(\d+(?:\.\d+)?)/);
  return match ? parseFloat(match[1]) : 0;
}

/** QIB, NII and retail quota in percent, from the reservation table, or else the analysis or the scraped IPO details, which fall back to the usual 50, 15 and 35. */
export function getQuotaSplit(analysis: IpoComprehensiveAnalysis, ipo: Ipo, retail: string) {
  const allocation = analysis.ipo_details?.allocation_details;
  const quota = ipo.issue?.quota_percent;
  return [
    { name: "QIB", value: quota?.qib ?? (allocation?.qib || firstNumber(ipo.ipo_details?.qib_quota || "50")), color: "var(--chart-1)" },
    { name: "NII", value: quota?.nii ?? (allocation?.nii || firstNumber(ipo.ipo_details?.nii_quota || "15")), color: "var(--chart-5)" },
    { name: retail, value: quota?.retail ?? (allocation?.retail || firstNumber(ipo.ipo_details?.retail_quota || "35")), color: "var(--chart-3)" },
  ];
}

/** The facts a Share tap sends, taken from what the page shows. */
export function getShareFacts(analysis: IpoComprehensiveAnalysis, ipo: Ipo): ShareFacts {
  const { opening, closing } = getIssueDates(analysis);
  const minInvestment = getMinInvestment(analysis, ipo);
  const priceBand = priceBandText(analysis, ipo);
  return {
    companyName: analysis.company_name,
    slug: analysis.slug || ipo.slug || "",
    priceBand: /\d/.test(priceBand) ? priceBand : null,
    issueSize: getIssueSize(analysis, ipo),
    minInvestment: minInvestment ? formatRupees(minInvestment) : null,
    subscribed: parseGainValue(ipo.total_sr),
    opening,
    closing,
    businessModel: analysis.fundamentals?.business_model || analysis.fundamentals?.summary || null,
  };
}

/** The entries with text in them. */
export const nonBlank = (items: string[] | undefined) => (items ?? []).filter((item) => item.trim() !== "");
