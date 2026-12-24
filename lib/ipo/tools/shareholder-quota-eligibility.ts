import type { BuyBeforeIpo, ParentQuote, QuotaIpo } from '@/lib/ipo/quota';

/**
 * Where an IPO stands for someone holding its parent: `buy` the last day to buy is ahead (or today before 3:30 PM),
 * `tooLate` it passed while bidding is still open, `noDate` no RHP yet, `closed` bidding shut, `listed` it listed.
 */
export type QuotaStatus = 'buy' | 'tooLate' | 'noDate' | 'closed' | 'listed';
export type Entry = QuotaIpo & { status: QuotaStatus };
export type ParentGroup = { slug: string; name: string; quote: ParentQuote | null; entries: Entry[] };

type Lists = { buyBefore: BuyBeforeIpo[]; approved: QuotaIpo[]; filed: QuotaIpo[]; rumoured: QuotaIpo[]; closed: QuotaIpo[]; listed: QuotaIpo[] };

const STATUS_ORDER: QuotaStatus[] = ['buy', 'tooLate', 'noDate', 'closed', 'listed'];
const STAGE_ORDER = ['dates', 'approved', 'filed', 'announced']; // QUOTA_STAGES, kept here so this file has no runtime imports

/** A company name for headings, "Jsw Steel Ltd." -> "JSW Steel": the legal suffix and a trailing "IPO" dropped, and a short word with no vowel (a scraped acronym) in capitals. */
export const shortName = (name: string) =>
  name
    .trim()
    .replace(/([\s,]+(ltd\.?|limited|ipo))+$/i, '')
    .replace(/\b[a-z]{2,4}\b/gi, (word) => (/[aeiouy]/i.test(word) ? word : word.toUpperCase()));

/** "Coal India Ltd." -> "coal-india", the anchor and the ?parent= value. */
export const parentSlug = (name: string) =>
  shortName(name)
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/**
 * Every parent on the quota lists with its IPOs, an IPO with two parents under both. Parents with a last day to buy still
 * ahead come first, soonest first; then those with IPOs still to come, strongest stage first; parents whose IPOs are all over go last.
 */
export function parentGroups(lists: Lists): ParentGroup[] {
  const entries: Entry[] = [
    ...lists.buyBefore.map((ipo) => ({ ...ipo, status: (ipo.lastBuyDate ? (ipo.lastBuyClosed ? 'tooLate' : 'buy') : 'noDate') as QuotaStatus })),
    ...[...lists.approved, ...lists.filed, ...lists.rumoured].map((ipo) => ({ ...ipo, status: 'noDate' as const })),
    ...lists.closed.map((ipo) => ({ ...ipo, status: 'closed' as const })),
    ...lists.listed.map((ipo) => ({ ...ipo, status: 'listed' as const })),
  ];
  const groups = new Map<string, ParentGroup>();
  for (const entry of entries) {
    for (const parent of entry.parents) {
      const slug = parentSlug(parent);
      if (!slug) continue;
      const group = groups.get(slug) ?? { slug, name: shortName(parent), quote: null, entries: [] };
      if (!group.entries.some((e) => e.id === entry.id)) group.entries.push(entry);
      const quote = entry.parentQuotes.find((q) => q.name === parent);
      if (quote && (!group.quote || quote.asOf > group.quote.asOf)) group.quote = quote;
      groups.set(slug, group);
    }
  }
  const rank = (e: Entry) => STATUS_ORDER.indexOf(e.status);
  const byDeadline = (a: Entry, b: Entry) =>
    rank(a) - rank(b) || (a.lastBuyDate ?? '9').localeCompare(b.lastBuyDate ?? '9') || STAGE_ORDER.indexOf(a.stage) - STAGE_ORDER.indexOf(b.stage);
  const list = [...groups.values()];
  for (const group of list) group.entries.sort(byDeadline);
  return list.sort((a, b) => byDeadline(a.entries[0], b.entries[0]) || a.name.localeCompare(b.name));
}

/** The parent's soonest last day to buy that is still ahead, or null. */
export const nextDeadline = (group: ParentGroup) => group.entries.find((e) => e.status === 'buy')?.lastBuyDate ?? null;

export type Holding = 'yes' | 'no' | 'unsure';
export type Answer = 'qualify' | 'qualifyIf' | 'keepHolding' | 'boughtLate' | 'buyBy' | 'buyAnytime' | 'tooLate' | 'check' | 'checkNoDate' | 'over';

/**
 * The answer to "Do you hold the parent?" for one IPO. `boughtOn` is "YYYY-MM-DD" or null. A trade on the last day counts:
 * the market shuts at 3:30 PM, the same cut-off, and it settles T+1 on the record date.
 */
export function answerFor(entry: Pick<Entry, 'status' | 'lastBuyDate'>, holding: Holding, boughtOn: string | null): Answer {
  const { status, lastBuyDate } = entry;
  if (status === 'closed' || status === 'listed') return 'over';
  if (status === 'noDate') return holding === 'yes' ? 'keepHolding' : holding === 'no' ? 'buyAnytime' : 'checkNoDate';
  if (holding === 'unsure') return 'check';
  if (holding === 'no') return status === 'buy' ? 'buyBy' : 'tooLate';
  if (!boughtOn || !lastBuyDate) return 'qualifyIf';
  return boughtOn <= lastBuyDate ? 'qualify' : 'boughtLate';
}

/** IPO slug to its parent's slug, for ?ipo= links. An IPO with two parents goes to the first group listing it. */
export const parentByIpoSlug = (groups: ParentGroup[]): Record<string, string> =>
  // Reversed so the first group's entry is written last and wins.
  Object.fromEntries(groups.flatMap((group) => group.entries.filter((entry) => entry.slug).map((entry) => [entry.slug, group.slug] as const)).reverse());

/** Asking when they bought only changes the answer when an open IPO has a last day to buy; with no record date yet a holder qualifies either way. */
export const buyDateMatters = (entries: Pick<Entry, 'status' | 'lastBuyDate'>[]) =>
  entries.some((entry) => (entry.status === 'buy' || entry.status === 'tooLate') && entry.lastBuyDate !== null);

/** "YYYY-MM-DD" moved by `days` calendar days (UTC, so no time zone can shift it). */
export function addDays(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

/** "YYYY-MM-DD" moved by whole months, the day kept where the target month has it, else its last day. */
export function addMonths(iso: string, months: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  const last = new Date(Date.UTC(y, m - 1 + months + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m - 1 + months, Math.min(d, last))).toISOString().slice(0, 10);
}

/** The month holding `iso` as weeks Monday to Sunday: each day "YYYY-MM-DD", null for the cells before the 1st and after the last. */
export function monthWeeks(iso: string): (string | null)[][] {
  const [y, m] = iso.split('-').map(Number);
  const first = `${y}-${String(m).padStart(2, '0')}-01`;
  const lead = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  const length = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const cells = [...Array(lead).fill(null), ...Array.from({ length }, (_, i) => addDays(first, i))];
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));
}
