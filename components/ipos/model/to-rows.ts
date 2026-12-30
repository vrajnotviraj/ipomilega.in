import {
  ALLOTMENT_CATEGORIES, allotmentOddsN, getAllotmentCheckUrl, getAllotmentRatio, getIpoType, getMarketLotRows, getPriceBand, ipoIssueSize, issuePrice, lastListing,
  parseGainValue, parseListingGain,
} from "@/lib/ipo/format";
import { thinQibPercent } from "@/lib/ipo/company/thin-qib";
import { getBidCall } from "@/lib/ipo/listing-call/bid-call";
import { scoreOf } from "@/lib/ipo/score";
import { afterCloseSteps, ipoLifecycleSteps } from "@/components/ipo-shared/lifecycle/lifecycle";
import type { HomePageIpoProps } from "@/types/ipo-with-analysis";
import type { Row, Stage } from "@/components/ipos/model/types";

type Ipo = HomePageIpoProps["ipo"];
type Buckets = Record<"live" | "upcoming" | "closed" | "past", HomePageIpoProps[]>;

/** All four buckets as rows. Runs on the server, so "today" is the same there and in the browser. */
export const toRows = ({ live, upcoming, closed, past }: Buckets): Row[] => [
  ...live.map((item) => toRow(item, "Open")),
  ...upcoming.map((item) => toRow(item, "Upcoming")),
  ...closed.map((item) => toRow(item, "Closed")),
  ...past.map((item) => toRow(item, "Listed")),
];

/** One IPO with only the figures the page shows. */
export function toRow(item: HomePageIpoProps, stage: Stage): Row {
  const { ipo } = item;
  const steps = ipoLifecycleSteps(item);
  const score = scoreOf(item);
  const priceBand = getPriceBand(ipo);
  return {
    id: item._id,
    name: (ipo.upcoming_ipo_2025 ?? "").replace(/\s+IPO$/i, ""),
    slug: (score > 0 && ipo.slug) || null,
    logo: ipo.image_url,
    board: getIpoType(ipo),
    stage,
    steps,
    nextSteps: { Open: steps.slice(1, 2), Upcoming: steps.slice(0, 1), Closed: afterCloseSteps(ipo), Listed: [] }[stage],
    score,
    bidCall: getBidCall(ipo)?.call ?? null,
    thinQib: thinQibPercent(ipo),
    priceBand: priceBand && `₹${priceBand}`,
    issueSize: issueSizeOf(ipo),
    issuePrice: issuePrice(ipo),
    minBid: parseGainValue(getMarketLotRows(ipo.ipo_market_lot, "retail").min?.amount),
    subscribed: parseGainValue(ipo.total_sr),
    retailOdds: allotmentOddsN(getAllotmentRatio(ipo, ALLOTMENT_CATEGORIES[0]).lottery),
    allotmentUrl: getAllotmentCheckUrl(ipo),
    listingGain: parseListingGain(ipo.listing_gain),
    heldGain: lastListing(ipo).gain,
  };
}

/** "₹55 Cr." for an amount ("Approx 55 Crores" included), or the feed's own words for a share count. */
function issueSizeOf(ipo: Ipo): string | null {
  const size = ipoIssueSize(ipo)?.replace(/^Approx\s+([\d,.]+)\s+Crores$/i, "$1 Cr.");
  if (!size) return null;
  return /^[\d.]/.test(size) && !/share/i.test(size) ? `₹${size}` : size;
}
