import type { Ipo } from '@/types/ipo';
import {
  ALLOTMENT_CATEGORIES, allotmentCategoriesOf, allotmentOddsN, formatAllotmentPercent, getAllotmentRatio, getIpoType, getMarketLotRows, parseGainValue,
  type AllotmentCategoryDef,
} from '@/lib/ipo/format';
import { fill } from '@/lib/i18n/locales';

export type CategoryKey = AllotmentCategoryDef['key'];
/** Open now, bidding closed but not listed, upcoming: the order the IPOs are offered in. */
export const STAGES = ['live', 'closed', 'upcoming'] as const;
export type Stage = (typeof STAGES)[number];

export const MAX_PANS = 10;
/** The what-if slider's range in times subscribed. */
export const WHAT_IF_MIN = 1;
export const WHAT_IF_MAX = 500;
/** The closing figure the what-if starts at when an IPO has no subscription yet. */
export const WHAT_IF_DEFAULT = 50;

/** The IPO fields the calculator reads, slimmed so the client island gets only these. */
export type ChanceIpo = Partial<Pick<Ipo, 'rii_sr' | 'nii_sr' | 'snii_sr' | 'bnii_sr' | 'shareholder_sr' | 'subscription_captured_at' | 'subscription_is_provisional' | 'ipo_market_lot'>> & {
  name: string;
  slug: string;
  stage: Stage;
  board: string;
  opens: string | null;
  closes: string | null;
  hasAnalysis: boolean;
};

type Row = { ipo: Ipo; analysis?: unknown };

/** A bucket row as the calculator sees it. */
const toChanceIpo = ({ ipo, analysis }: Row, stage: Stage): ChanceIpo => ({
  name: (ipo.upcoming_ipo_2025 || '').trim(),
  slug: ipo.slug || '',
  stage,
  board: getIpoType(ipo),
  opens: ipo.ipo_dates?.ipo_open_date || ipo.open_date || null,
  closes: ipo.ipo_dates?.ipo_close_date || ipo.closing_date || null,
  hasAnalysis: Boolean(analysis),
  rii_sr: ipo.rii_sr, nii_sr: ipo.nii_sr, snii_sr: ipo.snii_sr, bnii_sr: ipo.bnii_sr, shareholder_sr: ipo.shareholder_sr,
  subscription_captured_at: ipo.subscription_captured_at,
  subscription_is_provisional: ipo.subscription_is_provisional,
  ipo_market_lot: ipo.ipo_market_lot,
});

/** Every open, closed-but-not-listed and upcoming IPO, in STAGES order. Rows without a slug cannot deep-link. */
export const chanceIposOf = (buckets: Record<Stage, Row[]>): ChanceIpo[] =>
  STAGES.flatMap((stage) => buckets[stage].map((row) => toChanceIpo(row, stage))).filter((ipo) => ipo.slug && ipo.name);

const categoryOf = (key: CategoryKey) => ALLOTMENT_CATEGORIES.find((cat) => cat.key === key)!;

/** The categories to offer: the shareholder one only when the exchange reports a quota (all four with no IPO). */
export const categoriesFor = (ipo: ChanceIpo | null): CategoryKey[] => (ipo ? allotmentCategoriesOf(ipo) : ALLOTMENT_CATEGORIES).map((cat) => cat.key);

/** Chance in 0..1 from applicants per winning slot: certain up to 1, else 1 / N (SEBI ICDR draw of lots). */
export const chanceOf = (lottery: number | null): number | null =>
  lottery === null || !Number.isFinite(lottery) || lottery < 0 ? null : lottery <= 1 ? 1 : 1 / lottery;

/** P(at least one of n independent applications gets shares) = 1 - (1 - p)^n. */
export const atLeastOne = (p: number, n: number): number => 1 - (1 - p) ** n;

/** Two independent bids by one person (shareholder and retail): 1 - (1 - a)(1 - b). */
export const eitherOf = (a: number, b: number): number => 1 - (1 - a) * (1 - b);

/** A chance in 0..1 as "2.1%", the same text formatAllotmentPercent gives for the matching 1 in N. */
export const percentText = (p: number): string => formatAllotmentPercent(1 / p);

/** Every valid application gets shares. */
export const isCertain = (odds: Pick<Odds, 'p'>): boolean => odds.p !== null && odds.p >= 1;

export type Odds = ReturnType<typeof oddsFor>;

/** "1 in N", or the full-allotment line when the book is at or under 1x (never "1 in 1"), or N/A. */
export const oddsText = (odds: Pick<Odds, 'n' | 'p'>, words: { oneIn: string; allIn: string; na: string }): string =>
  odds.p === null || odds.n === null ? words.na : isCertain(odds) ? words.allIn : fill(words.oneIn, { n: odds.n });

/** One category's odds for `pans` family applications; `whatIf` replaces the category's subscription with a closing figure. */
export function oddsFor(ipo: ChanceIpo | null, key: CategoryKey, pans: number, whatIf: number | null = null) {
  const cat = categoryOf(key);
  const source = whatIf !== null ? { ...ipo, [cat.ratioField]: String(whatIf) } : ipo;
  const { subscription, lottery, usesCombinedNii } = getAllotmentRatio(source, cat);
  const p = chanceOf(lottery);
  const amount = parseGainValue(getMarketLotRows(ipo?.ipo_market_lot, cat.matchKeyword).min?.amount) || null;
  // A holder of the parent can also bid in retail; retail keeps its live figure.
  const retail = key === 'shareholder' ? chanceOf(getAllotmentRatio(ipo, categoryOf('retail')).lottery) : null;
  return {
    subscription,
    n: allotmentOddsN(lottery),
    p,
    family: p === null ? null : atLeastOne(p, pans),
    expected: p === null ? null : p * pans,
    amount,
    blocked: amount === null ? null : amount * pans,
    withRetail: p !== null && retail !== null ? eitherOf(p, retail) : null,
    usesCombinedNii: whatIf === null && usesCombinedNii,
  };
}

/** The pre-picked IPO: the open one closing soonest that has figures, else the first open, else a closed one with figures. */
export function defaultIpo(ipos: ChanceIpo[]): ChanceIpo | null {
  const hasRetail = (ipo: ChanceIpo) => parseGainValue(ipo.rii_sr) !== null;
  const live = ipos.filter((ipo) => ipo.stage === 'live');
  return live.find(hasRetail) ?? live[0] ?? ipos.find((ipo) => ipo.stage === 'closed' && hasRetail(ipo)) ?? null;
}

/** The open IPO with the longest retail draw, for the worked example. An undersubscribed book (1 in 1) says nothing. */
export function mostSubscribed(ipos: ChanceIpo[]): (ChanceIpo & { retail: number }) | null {
  const ranked = ipos
    .filter((ipo) => ipo.stage === 'live')
    .map((ipo) => ({ ...ipo, retail: parseGainValue(ipo.rii_sr) ?? 0 }))
    .filter((ipo) => ipo.retail > 1)
    .sort((a, b) => b.retail - a.retail);
  return ranked[0] ?? null;
}

export type Query = { slug: string | null; category: CategoryKey; pans: number; whatIf: number | null };

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** A figure as a whole-number position on the what-if slider. */
export const clampWhatIf = (value: number) => clamp(Math.round(value), WHAT_IF_MIN, WHAT_IF_MAX);

/** Reads ?ipo=, ?cat=, ?pans= and ?x= (the what-if figure). Unknown values fall back to the defaults. */
export function parseQuery(params: URLSearchParams, ipos: ChanceIpo[], fallback: ChanceIpo | null): Query {
  const ipo = ipos.find((item) => item.slug === params.get('ipo')) ?? (params.get('ipo') === '' ? null : fallback);
  const cat = params.get('cat') as CategoryKey;
  const pans = Math.round(Number(params.get('pans')));
  const x = Number(params.get('x'));
  return {
    slug: ipo?.slug ?? null,
    category: categoriesFor(ipo).includes(cat) ? cat : 'retail',
    pans: Number.isFinite(pans) && pans >= 1 ? clamp(pans, 1, MAX_PANS) : 1,
    whatIf: params.get('x') && Number.isFinite(x) && x > 0 ? clamp(Math.round(x * 10) / 10, WHAT_IF_MIN, WHAT_IF_MAX) : null,
  };
}

/**
 * The query string for a state, defaults left out. The IPO is always named so a shared link survives a new default;
 * `ipo=` (empty) means "no IPO" when the page has a default one.
 */
export function queryOf(q: Query, hasDefault: boolean): string {
  const params = new URLSearchParams();
  if (q.slug || hasDefault) params.set('ipo', q.slug ?? '');
  if (q.category !== 'retail') params.set('cat', q.category);
  if (q.pans > 1) params.set('pans', String(q.pans));
  if (q.whatIf !== null) params.set('x', String(q.whatIf));
  return params.toString();
}
