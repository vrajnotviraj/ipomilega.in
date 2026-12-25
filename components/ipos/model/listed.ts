import { APPLY_FROM } from "@/lib/ipo/listing-call/bid-call";
import { stepOf } from "@/components/ipos/model/query";
import type { Filters, GainAt, ListedSort, Row, Show } from "@/components/ipos/model/types";

export const gainOf = (row: Row, at: GainAt) => (at === "listingDay" ? row.listingGain : row.heldGain);

/** Gain % where one bar of the gains chart ends and the next starts. */
export const BAR_EDGES = [-25, -10, 0, 10, 25, 50];

/** Position of the bar a gain falls in. */
const barOf = (gain: number) => BAR_EDGES.filter((edge) => gain > edge).length;

/** Number of IPOs in each bar. */
export function barCounts(rows: Row[], at: GainAt): number[] {
  const bars = rows.map((row) => gainOf(row, at)).filter((gain) => gain !== null).map(barOf);
  return Array.from({ length: BAR_EDGES.length + 1 }, (_, bar) => bars.filter((b) => b === bar).length);
}

/** How many IPOs are above their issue price, out of those with a known gain. */
export function winsOf(rows: Row[], at: GainAt) {
  const gains = rows.map((row) => gainOf(row, at)).filter((gain) => gain !== null);
  return { up: gains.filter((gain) => gain > 0).length, total: gains.length };
}

/** Listed IPOs split at the subscription from which our call is Apply. */
export function splitByDemand(rows: Row[]) {
  return {
    strong: rows.filter((row) => row.subscribed !== null && row.subscribed >= APPLY_FROM),
    thin: rows.filter((row) => row.subscribed !== null && row.subscribed < APPLY_FROM),
  };
}

const CHIPS: Record<Exclude<Show, `bar${number}`>, (row: Row, at: GainAt) => boolean> = {
  above: (row, at) => (gainOf(row, at) ?? 0) > 0,
  up25: (row, at) => (gainOf(row, at) ?? 0) >= 25,
  below: (row, at) => (gainOf(row, at) ?? 0) < 0,
  faded: (row) => (row.listingGain ?? 0) > 0 && (row.heldGain ?? 0) < 0,
  subscribed: (row) => (row.subscribed ?? 0) >= APPLY_FROM,
};
export const CHIP_KEYS = Object.keys(CHIPS) as (keyof typeof CHIPS)[];

const isChip = (show: Show): show is keyof typeof CHIPS => show in CHIPS;
export const isShow = (value: string | null): value is Show => value !== null && (value in CHIPS || /^bar[0-6]$/.test(value));

/** True when the row passes the chosen chip or bar. */
export function matchesShow(row: Row, show: Show | null, at: GainAt): boolean {
  if (show === null) return true;
  if (isChip(show)) return CHIPS[show](row, at);
  const gain = gainOf(row, at);
  return gain !== null && show === `bar${barOf(gain)}`;
}

/** What each order sorts by, smallest first. */
const SORT_VALUE: Record<ListedSort, (row: Row, at: GainAt) => number> = {
  newest: (row) => -(stepOf(row, "List")?.days ?? -Infinity),
  gainHigh: (row, at) => -(gainOf(row, at) ?? -Infinity),
  gainLow: (row, at) => gainOf(row, at) ?? Infinity,
};
export const LISTED_SORTS = Object.keys(SORT_VALUE) as ListedSort[];

/** Listed IPOs matching the chip or bar, in the chosen order. IPOs without a value come last. */
export function listedRows(rows: Row[], { show, gainAt, sort }: Filters): Row[] {
  const value = (row: Row) => SORT_VALUE[sort](row, gainAt);
  return rows.filter((row) => matchesShow(row, show, gainAt)).sort((a, b) => (value(a) === value(b) ? 0 : value(a) - value(b)));
}
