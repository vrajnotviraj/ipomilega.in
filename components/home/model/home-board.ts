import type { HomePageIpoProps } from "@/types/ipo-with-analysis";
import type { Step, StepName } from "@/components/ipo-shared/lifecycle/lifecycle";
import type { Row, Stage } from "@/components/ipos/model/types";
import { toRow } from "@/components/ipos/model/to-rows";
import { ALLOTMENT_CATEGORIES, allotmentOddsN, getAllotmentRatio, ipoIssueSize, parseGainValue, type Board } from "@/lib/ipo/format";
import { trimmedLogoUrl } from "@/lib/ipo/logo/bucket";

type Buckets = Record<"live" | "upcoming" | "closed" | "past", HomePageIpoProps[]>;

/** An /ipos row with the figures only the home cards show. */
export type HomeIpo = Row & {
  sizeCr: number | null;
  /** The N in "1 in N" per investor category. */
  odds: Record<"retail" | "shni" | "bhni", string | null>;
};

/** How many days ahead an IPO counts as opening soon. Below 7, so "Monday" never means a week from today. */
export const SOON_DAYS = 5;

const LIST_LENGTH = 5;

/** One board's IPOs for the home page, each stage in the order it is shown. */
export function homeBoardOf({ live, upcoming, closed, past }: Buckets, board: Board) {
  const onBoard = (items: HomePageIpoProps[], stage: Stage) => items.map((item) => toHomeIpo(item, stage)).filter((ipo) => ipo.board === board);
  const ahead = sortBy(onBoard(upcoming, "Upcoming"), [daysTo("Open"), ...byDemand]);
  const waiting = sortBy(onBoard(closed, "Closed"), [allotmentIsOut, daysTo("List"), ...byDemand]);
  return {
    board,
    open: sortBy(onBoard(live, "Open"), [daysTo("Close"), ...byDemand]),
    soon: ahead.filter((ipo) => daysTo("Open")(ipo) <= SOON_DAYS),
    later: ahead.filter((ipo) => daysTo("Open")(ipo) > SOON_DAYS),
    closed: waiting.slice(0, LIST_LENGTH),
    listed: sortBy(onBoard(past, "Listed"), [daysSinceListing, ...byDemand]).slice(0, LIST_LENGTH),
    nextEvents: nextEventsOf(waiting),
  };
}

export type HomeBoard = ReturnType<typeof homeBoardOf>;

function toHomeIpo(item: HomePageIpoProps, stage: Stage): HomeIpo {
  const oddsOf = (key: string) => allotmentOddsN(getAllotmentRatio(item.ipo, ALLOTMENT_CATEGORIES.find((category) => category.key === key)!).lottery);
  return {
    ...toRow(item, stage),
    logo: trimmedLogoUrl(item.ipo.image_url),
    sizeCr: parseGainValue(ipoIssueSize(item.ipo)?.match(/([\d,.]+)\s*cr/i)?.[1]),
    odds: { retail: oddsOf("retail"), shni: oddsOf("shni"), bhni: oddsOf("bhni") },
  };
}

export const stepOf = (ipo: HomeIpo, name: StepName): Step => ipo.steps.find((step) => step.name === name)!;

/** The date the IPOs share for a step, or null when they differ. */
export function sharedStep(ipos: HomeIpo[], name: StepName): Step | null {
  const [first, ...rest] = ipos.map((ipo) => stepOf(ipo, name));
  return rest.every((step) => step.days === first.days) ? first : null;
}

/** The soonest day after today with an allotment or a listing, and how many of each. */
function nextEventsOf(closed: HomeIpo[]) {
  const steps = closed.flatMap((ipo) => [stepOf(ipo, "Allot"), stepOf(ipo, "List")]).filter((step) => (step.days ?? 0) > 0);
  if (steps.length === 0) return null;
  const next = steps.reduce((soonest, step) => (step.days! < soonest.days! ? step : soonest));
  const countOf = (name: StepName) => steps.filter((step) => step.name === name && step.days === next.days).length;
  return { step: next, allotments: countOf("Allot"), listings: countOf("List") };
}

// Sort keys: the smaller value comes first, and an unknown date last.
type SortKey = (ipo: HomeIpo) => number;
const daysTo = (name: StepName): SortKey => (ipo) => stepOf(ipo, name).days ?? Infinity;
const daysSinceListing: SortKey = (ipo) => -(stepOf(ipo, "List").days ?? -Infinity);
const allotmentIsOut: SortKey = (ipo) => (daysTo("Allot")(ipo) > 0 ? 0 : 1);
/** Most subscribed first, then the biggest issue. */
const byDemand: SortKey[] = [(ipo) => -(ipo.subscribed ?? 0), (ipo) => -(ipo.sizeCr ?? 0)];

/** Sorts by the first key, and by each next key on a tie. */
const sortBy = (ipos: HomeIpo[], keys: SortKey[]) =>
  ipos.sort((a, b) => {
    const key = keys.find((key) => key(a) !== key(b));
    return key ? (key(a) < key(b) ? -1 : 1) : 0;
  });
