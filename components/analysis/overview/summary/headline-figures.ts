import type { IpoComprehensiveAnalysis } from "@/types/ipo-comprehensive-analysis";
import type { Ipo } from "@/types/ipo";
import type { Dictionary } from "@/messages";
import { fill, plural } from "@/lib/i18n/locales";
import {
  ALLOTMENT_CATEGORIES,
  daysFromToday,
  allotmentOddsN,
  formatAllotmentPercent,
  formatShortDate,
  gainColor,
  getAllotmentProbability,
  getAllotmentRatio,
  getIpoType,
  getProbabilityColor,
  isSubscriptionMoving,
  signedPercent,
  parseGainValue,
} from "@/lib/ipo/format";
import { getQibColor, getQibSignal } from "@/lib/ipo/score";
import { formatMinInvestment, getIssueDates, getIssueSize, getLotShares } from "@/components/analysis/analysis-facts";

export interface HeadlineFigure {
  label: string;
  value: string;
  caption: string;
  color: string;
}

/**
 * The three numbers to check first. Before bids: the opening date, the cost of one lot and the issue size.
 * Once bids come in: total subscription, retail odds and QIB subscription, or the issue size when no QIB figure exists.
 * The listing gain replaces the third once listed.
 */
export function getHeadlineFigures(analysis: IpoComprehensiveAnalysis, ipo: Ipo, d: Dictionary): HeadlineFigure[] {
  const listing = getListingFigure(ipo, d);
  const total = parseGainValue(ipo.total_sr);
  if (total === null) return [getOpensFigure(analysis, d), getMinInvestmentFigure(analysis, ipo, d), listing ?? getIssueSizeFigure(analysis, ipo, d)];
  return [getSubscriptionFigure(total, ipo, d), getRetailOddsFigure(ipo, d), listing ?? getQibFigure(ipo, d) ?? getIssueSizeFigure(analysis, ipo, d)];
}

function getSubscriptionFigure(total: number, ipo: Ipo, d: Dictionary): HeadlineFigure {
  const words = d.analysis.summary.figures;
  return {
    label: d.common.subscribed,
    value: `${total}x`,
    caption: isSubscriptionMoving(ipo) ? words.totalSoFar : words.total,
    color: "text-foreground",
  };
}

function getRetailOddsFigure(ipo: Ipo, d: Dictionary): HeadlineFigure {
  const words = d.analysis.summary.figures;
  const { lottery } = getAllotmentRatio(ipo, ALLOTMENT_CATEGORIES[0]);
  const n = allotmentOddsN(lottery);
  return {
    label: words.retailOdds,
    value: n === null ? d.common.na : formatAllotmentPercent(lottery),
    caption: n === null ? words.noRetailFigure : fill(d.common.oneIn, { n }),
    color: getProbabilityColor(getAllotmentProbability(lottery)),
  };
}

/** Times the institutions' part is subscribed, or null without a figure. An SME's 0 means it has no such part. */
function getQibFigure(ipo: Ipo, d: Dictionary): HeadlineFigure | null {
  const qib = parseGainValue(ipo.qib_sr);
  if (qib === null || (qib === 0 && /sme/i.test(getIpoType(ipo)))) return null;
  return {
    label: "QIB",
    value: `${qib}x`,
    caption: d.analysis.summary.figures.institutions,
    color: getQibColor(getQibSignal(ipo)),
  };
}

/** The listing-day gain and price, or null before the IPO lists. */
function getListingFigure(ipo: Ipo, d: Dictionary): HeadlineFigure | null {
  const gain = parseGainValue(String(ipo.listing_gain ?? ""));
  if (!ipo.listing_price || gain === null) return null;
  return {
    label: d.analysis.summary.figures.listingGain,
    value: signedPercent(Math.round(gain * 100) / 100),
    caption: fill(d.analysis.summary.figures.listedAt, { price: ipo.listing_price }),
    color: gainColor(gain),
  };
}

/** The opening date, with how many days away it is (computed in the ISR render). */
function getOpensFigure(analysis: IpoComprehensiveAnalysis, d: Dictionary): HeadlineFigure {
  const { opening, closing } = getIssueDates(analysis);
  const date = formatShortDate(opening);
  return {
    label: d.analysis.summary.figures.opens,
    value: date === "TBA" ? d.common.tba : date,
    caption: opensCaption(opening, closing, d),
    color: opening ? "text-foreground" : "text-muted-foreground",
  };
}

function opensCaption(opening: string, closing: string, d: Dictionary): string {
  const days = daysFromToday(opening);
  if (days === 1) return d.common.tomorrow;
  if (days !== null && days > 1) return plural(d.common.inDays, days);
  if (closing) return fill(d.analysis.summary.figures.closes, { date: formatShortDate(closing) });
  return d.common.datesTba;
}

/** The cost of one lot at the top of the band. */
function getMinInvestmentFigure(analysis: IpoComprehensiveAnalysis, ipo: Ipo, d: Dictionary): HeadlineFigure {
  const lotShares = getLotShares(analysis);
  return {
    label: d.analysis.summary.minInvestment,
    value: formatMinInvestment(analysis, ipo, d.common.na),
    caption: lotShares ? fill(d.analysis.summary.shares, { count: lotShares }) : d.analysis.summary.figures.oneLot,
    color: "text-foreground",
  };
}

/** The issue size, captioned with whether it is new shares, existing ones or both. */
function getIssueSizeFigure(analysis: IpoComprehensiveAnalysis, ipo: Ipo, d: Dictionary): HeadlineFigure {
  return {
    label: d.common.issueSize,
    value: getIssueSize(analysis, ipo) ?? d.common.na,
    caption: issueKind(ipo, d),
    color: "text-foreground",
  };
}

function issueKind({ issue }: Ipo, d: Dictionary): string {
  if (issue?.fresh_issue_cr && issue.offer_for_sale_cr) return d.analysis.summary.figures.freshAndOfs;
  if (issue?.offer_for_sale_cr) return d.analysis.money.offerForSale;
  return issue?.fresh_issue_cr ? d.analysis.freshIssue : "";
}
