import type { Ipo } from '@/types/ipo';
import { dayNumberInIndia, getIpoType } from '@/lib/ipo/format';
import { addWorkingDays, dateOf, dayOf } from '@/lib/ipo/planner/days';

type Row = { _id?: string; ipo: Ipo; analysis?: { slug?: string } | null };

/** SEBI ICDR: half the anchor shares are locked for 30 days from allotment, the other half for 90. */
const LOCKS = [30, 90] as const;
type Lock = (typeof LOCKS)[number];

/** Expiries that ended this many days ago stay on the page, for people searching a date that just passed. */
const PAST_DAYS = 7;

export type Expiry = {
  /** Anchor for the row: the IPO's slug, else its id. */
  id: string;
  name: string;
  /** Analysis page slug, null when the IPO has no analysis yet. */
  slug: string | null;
  lock: Lock;
  allotDay: number;
  /** The last day of the lock-in: allotment + 30 or 90 calendar days. */
  endDay: number;
  /** The first weekday after the lock-in, when the shares can be sold. */
  tradeDay: number;
  ipo: Ipo;
};

/**
 * Both lock-in ends for an allotment date, as day numbers, or null when the date doesn't parse.
 * shortcut: tradeDay skips weekends, not exchange holidays; the page says the exchange notice is final.
 */
export function lockInDays(allotment: string | undefined) {
  const allotDay = dayOf(allotment);
  if (allotDay === null) return null;
  return LOCKS.map((lock) => {
    const endDay = allotDay + lock;
    return { lock, allotDay, endDay, tradeDay: addWorkingDays(endDay, 1) };
  });
}

/**
 * Mainboard anchor lock-in expiries from the closed and listed IPOs, soonest first, from PAST_DAYS ago onward.
 * IPOs with no parsable allotment date are left out. Depends on today, so call it outside any cached read.
 */
export function lockInExpiries({ closed, past }: { closed: Row[]; past: Row[] }, now = new Date()): Expiry[] {
  const today = dayNumberInIndia(now);
  const seen = new Set<string>();
  const list: Expiry[] = [];
  for (const row of [...closed, ...past]) {
    const id = row.ipo.slug || String(row._id ?? '');
    if (seen.has(id) || getIpoType(row.ipo) !== 'Mainboard') continue;
    seen.add(id);
    for (const days of lockInDays(row.ipo.ipo_dates?.basis_of_allotment) ?? []) {
      if (days.endDay < today - PAST_DAYS) continue;
      list.push({
        id,
        name: row.ipo.upcoming_ipo_2025 || row.ipo.ipo_name || '',
        slug: row.analysis ? row.analysis.slug || row.ipo.slug || null : null,
        ...days,
        ipo: row.ipo,
      });
    }
  }
  return list.sort((a, b) => a.endDay - b.endDay || a.lock - b.lock || a.name.localeCompare(b.name));
}

/** Expiries grouped by lock-in end day, in the order given. */
export function byEndDay(list: Expiry[]): { day: number; items: Expiry[] }[] {
  const groups: { day: number; items: Expiry[] }[] = [];
  for (const item of list) {
    const last = groups.at(-1);
    if (last?.day === item.endDay) last.items.push(item);
    else groups.push({ day: item.endDay, items: [item] });
  }
  return groups;
}

/** "2026-12-14" for a <time dateTime>. */
export const isoOfDay = (day: number) => dateOf(day).toISOString().slice(0, 10);

/** "Mon, 14 Dec" (with the year if asked) in the reader's language tag. */
export const dayLabel = (day: number, tag: string, withYear = false) =>
  dateOf(day).toLocaleDateString(tag, { weekday: 'short', day: 'numeric', month: 'short', year: withYear ? 'numeric' : undefined, timeZone: 'UTC' });

/** The day as a local-midnight Date, the form the calendar export reads. */
export const localDateOf = (day: number) => {
  const date = dateOf(day);
  return new Date(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
};
