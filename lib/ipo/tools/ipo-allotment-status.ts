import type { Ipo } from '@/types/ipo';
import { CHECK_URLS, daysFromToday, parseIpoDate } from '@/lib/ipo/format';
import { dayOf } from '@/lib/ipo/planner/days';
import { isoOfDay } from '@/lib/ipo/tools/anchor-lock-in-expiry';

type Row = { _id?: string; ipo: Ipo; analysis?: { slug?: string } | null };
type Buckets = { closed: Row[]; past: Row[] };

/** Which day an IPO's allotment falls on, from today in India: today, still to come (or not announced), or passed. */
export type Group = 'today' | 'soon' | 'recent';
export const GROUPS: readonly Group[] = ['today', 'soon', 'recent'];

export type Exchange = keyof typeof CHECK_URLS;

/** Rows stay on the page this many days after listing. */
export const RECENT_DAYS = 14;

export type StatusRow = {
  /** Anchor for the row: the IPO's slug, else its id. */
  id: string;
  name: string;
  /** Analysis page slug, null when the IPO has no analysis yet. */
  slug: string | null;
  /** Days from today to the basis of allotment, null when not announced. */
  days: number | null;
  exchanges: Exchange[];
  ipo: Ipo;
};

/** Exchanges named in the listing field; both when it names neither, rather than guessing one. */
export function exchangesOf(listing: string | undefined): Exchange[] {
  const all = Object.keys(CHECK_URLS) as Exchange[];
  const named = all.filter((exchange) => listing?.toUpperCase().includes(exchange));
  return named.length > 0 ? named : all;
}

export const groupOf = (days: number | null): Group => (days === null || days > 0 ? 'soon' : days === 0 ? 'today' : 'recent');

/** Still worth showing: lists within RECENT_DAYS, else (no listing date) allotted or closed recently. */
function isRecent(ipo: Ipo, now: Date): boolean {
  const dates = ipo.ipo_dates;
  const listing = daysFromToday(dates?.ipo_listing_date, now);
  if (listing !== null) return listing >= -RECENT_DAYS;
  const allot = daysFromToday(dates?.basis_of_allotment, now);
  if (allot !== null) return allot >= -RECENT_DAYS - 3; // listing is T+3, allotment T+1
  const close = daysFromToday(dates?.ipo_close_date || ipo.closing_date, now);
  return close !== null && close >= -RECENT_DAYS;
}

/**
 * Closed and recently listed IPOs in three groups by allotment day. Soon is soonest first with undated rows last;
 * recent is most recently allotted first. Depends on today, so call it outside any cached read.
 */
export function allotmentGroups({ closed, past }: Buckets, now = new Date()): Record<Group, StatusRow[]> {
  const groups: Record<Group, StatusRow[]> = { today: [], soon: [], recent: [] };
  for (const row of [...closed, ...past]) {
    if (!isRecent(row.ipo, now)) continue;
    const days = daysFromToday(row.ipo.ipo_dates?.basis_of_allotment, now);
    groups[groupOf(days)].push({
      id: row.ipo.slug || String(row._id ?? ''),
      name: row.ipo.upcoming_ipo_2025 || row.ipo.ipo_name || '',
      slug: row.analysis ? row.analysis.slug || row.ipo.slug || null : null,
      days,
      exchanges: exchangesOf(row.ipo.ipo_details?.ipo_listing),
      ipo: row.ipo,
    });
  }
  const order = (a: number | null) => a ?? Infinity;
  groups.today.sort((a, b) => a.name.localeCompare(b.name));
  groups.soon.sort((a, b) => order(a.days) - order(b.days));
  groups.recent.sort((a, b) => b.days! - a.days!);
  return groups;
}

/** Names for the meta description and title: allotting today, tomorrow, else the next dated one. */
export function allotmentSummary(groups: Record<Group, StatusRow[]>) {
  const tomorrow = groups.soon.filter((row) => row.days === 1).map((row) => row.name);
  const next = tomorrow.length ? null : groups.soon.find((row) => row.days !== null) ?? null;
  return { today: groups.today.map((row) => row.name), tomorrow, next };
}

/** The first row with every date of the T+3 timeline, for the worked example. */
export const exampleRow = (groups: Record<Group, StatusRow[]>): StatusRow | null =>
  GROUPS.flatMap((group) => groups[group]).find(({ ipo }) => {
    const d = ipo.ipo_dates;
    return [d?.ipo_close_date || ipo.closing_date, d?.basis_of_allotment, d?.refunds, d?.ipo_listing_date].every((raw) => parseIpoDate(raw));
  }) ?? null;

/** "2026-12-10" for a <time dateTime>, null when the date doesn't parse. */
export function isoDay(raw: string | null | undefined): string | null {
  const day = dayOf(raw ?? undefined);
  return day === null ? null : isoOfDay(day);
}

/** "Thu, 10 Dec" in the reader's language tag, null when the date doesn't parse. */
export const weekdayDate = (raw: string | null | undefined, tag: string): string | null =>
  parseIpoDate(raw)?.toLocaleDateString(tag, { weekday: 'short', day: 'numeric', month: 'short' }) ?? null;
