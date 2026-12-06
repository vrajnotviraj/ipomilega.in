import type { Ipo } from '@/types/ipo';
import { BOARDS, dayNumberInIndia, formatIpoDate, signedPercent, estimatedListing, getIpoType, isoTimestamp, issuePrice, lastListing, parseGainValue, parseIpoDate, type Board } from '@/lib/ipo/format';

/** One listed IPO's last recorded GMP against its listing. The engine keeps only the latest GMP, so it can be dated after listing (`late`). */
export type GmpRow = {
  slug: string | null;
  name: string;
  board: Board | null;
  issue: number;
  listingPrice: number;
  /** GMP-implied gain on the issue price, the figure the site showed; null when no GMP was recorded. */
  gmpPct: number | null;
  listPct: number;
  /** Listing gain minus GMP gain, in percentage points: negative when GMP promised more than the listing gave. */
  miss: number | null;
  sincePct: number | null;
  subscription: number | null;
  score: number;
  listedOn: string | null;
  gmpAt: string | null;
  /** The GMP capture is dated on or after listing day (India time). */
  late: boolean;
  hasAnalysis: boolean;
};

type Item = { ipo: Ipo; analysis?: unknown };

const round2 = (value: number) => Math.round(value * 100) / 100;

/** What a missing figure shows as. */
export const NONE = '-';
/** "19.8", or NONE. */
export const oneDecimal = (value: number | null) => (value === null ? NONE : String(Math.round(value * 10) / 10));
/** "+19.8%", or NONE. */
export const gainText = (value: number | null) => (value === null ? NONE : signedPercent(Math.round(value * 10) / 10));
/** "4 Dec 2026", or NONE. */
export const dateText = (raw: string | null) => (raw ? formatIpoDate(raw, true) ?? raw : NONE);
const pctOn = (issue: number, price: number) => round2(((price - issue) / issue) * 100);
const isBoard = (type: string): type is Board => (BOARDS as readonly string[]).includes(type);

/** The row for one IPO, or null when it has no issue or listing price. */
export function gmpRowOf({ ipo, analysis }: Item, score = 0): GmpRow | null {
  const issue = issuePrice(ipo);
  const listingPrice = parseGainValue(ipo.listing_price);
  if (!issue || !listingPrice) return null;

  const est = estimatedListing(ipo);
  const gmpPct = est.gain ?? (est.price ? pctOn(issue, est.price) : null);
  const listPct = pctOn(issue, listingPrice);
  const listedOn = ipo.ipo_dates?.ipo_listing_date || null;
  const listed = parseIpoDate(listedOn);
  const captured = isoTimestamp(ipo.gmp_updated_at);
  const subscription = parseGainValue(ipo.total_sr);
  const type = getIpoType(ipo);
  return {
    slug: ipo.slug || null,
    name: ipo.upcoming_ipo_2025 || ipo.ipo_name || '',
    board: isBoard(type) ? type : null,
    issue,
    listingPrice,
    gmpPct,
    listPct,
    miss: gmpPct === null ? null : round2(listPct - gmpPct),
    sincePct: lastListing(ipo).gain,
    subscription: subscription || null,
    score,
    listedOn,
    gmpAt: ipo.gmp_updated_at || null,
    late: Boolean(gmpPct !== null && listed && captured && dayNumberInIndia(new Date(captured)) >= dayNumberInIndia(listed)),
    hasAnalysis: Boolean(analysis),
  };
}

/** Every listed IPO with an issue and listing price, in the order given (latest listing first from getIpoBuckets().past). */
export const gmpRowsOf = (past: Item[], scoreOf: (item: Item) => number = () => 0): GmpRow[] =>
  past.map((item) => gmpRowOf(item, scoreOf(item))).filter((row): row is GmpRow => row !== null);

/** GMP "pointed right" when it showed a gain and the IPO listed above issue, or showed none (or a loss) and it listed at or below. */
export const pointedRight = (row: GmpRow) => row.gmpPct !== null && (row.gmpPct > 0 ? row.listPct > 0 : row.listPct <= 0);

export function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return round2(sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2);
}

export type Summary = {
  listed: number;
  withGmp: number;
  /** Listed IPOs with no GMP or issue price on record, left out of every GMP figure. */
  leftOut: number;
  hits: number;
  hitRate: number | null;
  /** Median of the absolute miss, in percentage points. */
  medianMiss: number | null;
  /** IPOs whose GMP gain was higher than the listing gain. */
  over: number;
  medianGain: number | null;
  below: number;
  belowWithGain: number;
  late: number;
  from: string | null;
  to: string | null;
};

/** `listedTotal` counts listed IPOs that never became a row (no issue price), so they show up as left out. */
export function summaryOf(rows: GmpRow[], listedTotal = rows.length): Summary {
  const withGmp = rows.filter((row) => row.gmpPct !== null);
  const hits = withGmp.filter(pointedRight).length;
  const below = rows.filter((row) => row.listPct < 0);
  const dated = rows.map((row) => ({ raw: row.listedOn, time: parseIpoDate(row.listedOn)?.getTime() })).filter((d) => d.time !== undefined);
  dated.sort((a, b) => a.time! - b.time!);
  return {
    listed: rows.length,
    withGmp: withGmp.length,
    leftOut: Math.max(listedTotal, rows.length) - withGmp.length,
    hits,
    hitRate: withGmp.length ? Math.round((hits / withGmp.length) * 100) : null,
    medianMiss: median(withGmp.map((row) => Math.abs(row.miss!))),
    over: withGmp.filter((row) => row.miss! < 0).length,
    medianGain: median(rows.map((row) => row.listPct)),
    below: below.length,
    belowWithGain: below.filter((row) => row.gmpPct !== null && row.gmpPct > 0).length,
    late: withGmp.filter((row) => row.late).length,
    from: dated[0]?.raw ?? null,
    to: dated.at(-1)?.raw ?? null,
  };
}

/** Subscription bands as [label key, lowest x, below x]. */
const SUBSCRIPTION_BANDS = [
  ['under10', 0, 10],
  ['to50', 10, 50],
  ['to100', 50, 100],
  ['over100', 100, Infinity],
] as const;

/** Per subscription band: IPOs, median listing gain and how many listed below issue. Rows with no subscription sit in no band. */
export const bySubscription = (rows: GmpRow[]) =>
  SUBSCRIPTION_BANDS.map(([key, low, high]) => {
    const band = rows.filter((row) => row.subscription !== null && row.subscription >= low && row.subscription < high);
    return { key, count: band.length, medianGain: median(band.map((row) => row.listPct)), below: band.filter((row) => row.listPct < 0).length };
  });

export const SORTS = ['latest', 'gain', 'miss', 'since'] as const;
export type Sort = (typeof SORTS)[number];

/** Rows for the table: latest keeps the input order; gain and since are highest first; miss is the biggest miss either way first. Unknowns sink. */
export function sortRows(rows: GmpRow[], sort: Sort): GmpRow[] {
  if (sort === 'latest') return rows;
  const key = (row: GmpRow) => (sort === 'gain' ? row.listPct : sort === 'miss' ? (row.miss === null ? null : Math.abs(row.miss)) : row.sincePct);
  return [...rows].sort((a, b) => (key(b) ?? -Infinity) - (key(a) ?? -Infinity));
}

/** Rows on one board whose name contains the query, case ignored. */
export const filterRows = (rows: GmpRow[], board: Board | 'all', query: string) => {
  const q = query.trim().toLowerCase();
  return rows.filter((row) => (board === 'all' || row.board === board) && (!q || row.name.toLowerCase().includes(q)));
};

/** The summary for each board, Mainboard first. */
export const summaryByBoard = (rows: GmpRow[]) => BOARDS.map((board) => ({ board, s: summaryOf(rows.filter((row) => row.board === board)) }));

/** The row with the highest listing gain, or null. */
export const biggestListingGain = (rows: GmpRow[]) => rows.reduce<GmpRow | null>((best, row) => (!best || row.listPct > best.listPct ? row : best), null);
