import type { Step } from "@/components/ipo-shared/lifecycle/lifecycle";
import type { Board } from "@/lib/ipo/format";
import type { BidCall } from "@/lib/ipo/listing-call/bid-call";

export const STAGES = ["Open", "Upcoming", "Closed", "Listed"] as const;
export type Stage = (typeof STAGES)[number];

/** What the page shows about one IPO. Unknown figures are null. */
export type Row = {
  id: string;
  name: string;
  /** Slug of its analysis page, null without a scored analysis. */
  slug: string | null;
  logo?: string;
  /** "Mainboard" or "SME", or the feed's own word. */
  board: string;
  stage: Stage;
  /** Open, close, allotment and listing dates. */
  steps: Step[];
  /** The dates its stage waits for. */
  nextSteps: Step[];
  /** 0 without an analysis. */
  score: number;
  bidCall: BidCall | null;
  /** The percent set aside for QIBs when it is very small. */
  thinQib: number | null;
  priceBand: string | null;
  issueSize: string | null;
  issuePrice: number | null;
  /** Rupees for the smallest retail bid. */
  minBid: number | null;
  /** Times subscribed in all. */
  subscribed: number | null;
  /** The N in a retail "1 in N" chance. */
  retailOdds: string | null;
  /** The exchange's allotment check, once results are out. */
  allotmentUrl: string | null;
  /** Gain % on listing day, and at the latest close. */
  listingGain: number | null;
  heldGain: number | null;
};

/** When a listed IPO's gain is measured: on listing day, or at the last close. */
export type GainAt = "listingDay" | "tillToday";
export type ListedSort = "newest" | "gainHigh" | "gainLow";
/** A listed filter: a chip, or a bar of the gains chart by its position. */
export type Show = "above" | "up25" | "below" | "faded" | "subscribed" | `bar${number}`;

export type Filters = { stage: Stage; board: Board | "all"; query: string; gainAt: GainAt; show: Show | null; sort: ListedSort };
