import 'server-only';
import { cache } from 'react';
import { ObjectId, type Document } from 'mongodb';
import { cached } from '@/lib/db/cache';
import { getDb, toPlain } from '@/lib/db/mongo';
import { Ipo, IpoIssue } from '@/types/ipo';
import { IpoComprehensiveAnalysis } from '@/types/ipo-comprehensive-analysis';
import { HomePageIpoProps } from '@/types/ipo-with-analysis';
import { stripCitations } from '@/lib/queries/citations';
import { textWithoutGmp } from '@/lib/without-gmp/documents';
import { entityModifiedAt } from '@/lib/seo/entity-modified';
import { daysFromToday, getIpoType, getPriceBand, hasListed, ipoIssueSize, isPastFivePmIst, parseIpoDate, subscriptionByDay, withPlausibleOffer, type SubscriptionDay } from '@/lib/ipo/format';
import { readProspectus } from '@/lib/ipo/company/prospectus-facts';
import { localize, type Locale } from '@/lib/i18n/locales';
import { getTranslation } from '@/lib/queries/translations';

// The IPO fields the site may read: an allowlist, so where the engine scraped each fact from (raw captures, source
// names, source links, scrape times) never leaves the database, and a field the engine adds stays private until listed here.
const PUBLIC_IPO_FIELDS = [
  'upcoming_ipo_2025', 'slug', 'open_date', 'closing_date', 'ipo_type', 'ipo_size', 'price_band', 'image_url',
  'about', 'promoters', 'financial_report', 'ipo_dates', 'ipo_market_lot', 'ipo_name', 'ipo_price',
  'ipo_details.ipo_open_date', 'ipo_details.ipo_close_date', 'ipo_details.face_value', 'ipo_details.ipo_price_band',
  'ipo_details.issue_size', 'ipo_details.issue_type', 'ipo_details.ipo_listing', 'ipo_details.fresh_issue',
  'ipo_details.offer_for_sale', 'ipo_details.lot_size',
  'listing_price', 'listing_close', 'listing_gain', 'last_price',
  'total_sr', 'qib_sr', 'nii_sr', 'snii_sr', 'bnii_sr', 'rii_sr', 'shareholder_sr', 'subscription_date_range', 'subscription_status',
  'subscription_captured_at', 'subscription_is_provisional', 'retail_allotment_probability',
  'issue', 'ipo_valuation',
  'early_read_inputs.board', 'early_read_inputs.anchor_state', 'early_read_inputs.lm_n', 'early_read_inputs.lm_wins',
  'early_read_inputs.market_cap_cr', 'early_read_inputs.float_pct',
  'prospectus_facts.pages', 'prospectus_facts.answers.name', 'prospectus_facts.answers.answer', 'prospectus_facts.answers.page',
] as const;
// Card and list views skip the long-form fields; the analysis page and the API get them all.
const CARD_SKIPS: readonly string[] = ['about', 'promoters', 'financial_report', 'issue', 'ipo_valuation'];
const projectionOf = (fields: readonly string[]) => Object.fromEntries(fields.map((field) => [field, 1]));
// Older IPOs have their price band only in gmp_price_band; withPriceBand reads it and drops it.
export const PUBLIC_IPO_PROJECTION = projectionOf([...PUBLIC_IPO_FIELDS, 'gmp_price_band']);
const IPO_CARD_PROJECTION = projectionOf([...PUBLIC_IPO_FIELDS.filter((field) => !CARD_SKIPS.includes(field)), 'gmp_price_band']);

/** The IPO with `price_band` filled from the first stored field that has it, as "93-99". */
function withPriceBand({ gmp_price_band, ...ipo }: Document): Document {
  return { ...ipo, price_band: getPriceBand(ipo) ?? getPriceBand({ price_band: gmp_price_band }) ?? ipo.price_band };
}

/** The IPO's `issue` block as plain values, without each fact's source and capture time or an offer for sale that cannot be right. */
const publicIssue = (ipo: Document): IpoIssue => {
  const facts = Object.entries<{ value?: unknown } | undefined>(ipo.issue ?? {});
  return withPlausibleOffer(Object.fromEntries(facts.map(([key, fact]) => [key, fact?.value])) as IpoIssue, ipoIssueSize(ipo as unknown as Ipo));
};

/** An IPO read with PUBLIC_IPO_PROJECTION, as readers and the API get it. */
export const publicIpo = (ipo: Document): Document => withPriceBand({ ...ipo, issue: publicIssue(ipo) });

/** A card's IPO with only the number of points to look at, so the cached card list does not hold every prospectus answer. */
const withProspectusPoints = ({ prospectus_facts, ...ipo }: Document): Document => ({ ...ipo, prospectus_points: readProspectus(prospectus_facts)?.counts.look });

/** The analysis with every year's profit under `profit_after_tax`; some store it as `pat`. */
const withProfitAfterTax = (analysis: Document): Document => ({
  ...analysis,
  financialReport: analysis.financialReport?.map((row: Document) => ({ ...row, profit_after_tax: row.profit_after_tax ?? row.pat })),
});

// Cards show the overall score (scoreOf), so they need each section's score from the analysis document.
const ANALYSIS_CARD_PROJECTION = {
  ipo_table_id: 1,
  slug: 1,
  company_name: 1,
  'fundamentals.score': 1,
  'risk_meter.score': 1,
  'performance.score': 1,
  'flexibility.score': 1,
  'time.score': 1,
} as const;

type RawIpo = Ipo & { _id: { toString(): string } };

const openDateOf = (ipo: RawIpo) => ipo.ipo_dates?.ipo_open_date || ipo.open_date || '';
const closeDateOf = (ipo: RawIpo) => ipo.ipo_dates?.ipo_close_date || ipo.closing_date || '';
const timeOf = (date: string) => parseIpoDate(date)?.getTime() ?? 0;

/** Splits IPOs into upcoming, live, closed (not listed yet) and past (listed), each sorted. IPOs without both dates are left out. */
function bucketIpos(ipoList: RawIpo[]) {
  const upcoming: RawIpo[] = [];
  const live: RawIpo[] = [];
  const past: RawIpo[] = [];

  for (const ipo of ipoList) {
    const toOpen = daysFromToday(openDateOf(ipo));
    const closed = isPastFivePmIst(closeDateOf(ipo));
    if (toOpen === null || closed === null) continue;

    if (toOpen > 0) upcoming.push(ipo);
    else if (!closed) live.push(ipo);
    else past.push(ipo);
  }

  upcoming.sort((a, b) => timeOf(openDateOf(a)) - timeOf(openDateOf(b))); // opening soonest first
  live.sort((a, b) => timeOf(closeDateOf(a)) - timeOf(closeDateOf(b))); // closing soonest first
  past.sort((a, b) => timeOf(closeDateOf(b)) - timeOf(closeDateOf(a))); // most recently closed first

  return { upcoming, live, closed: past.filter((ipo) => !hasListed(ipo)), past: past.filter(hasListed) };
}

/** Raw card documents. Only these are cached, since bucketing depends on today's date. */
const readCardIpoDocs = cached(async () => {
  const db = await getDb();
  const [ipos, analyses] = await Promise.all([
    db.collection('ipos').find({}, { projection: IPO_CARD_PROJECTION }).toArray(),
    db.collection('ipo_comprehensive_analysis').find({}, { projection: ANALYSIS_CARD_PROJECTION }).toArray(),
  ]);
  return toPlain({ ipos: ipos.map((ipo) => withProspectusPoints(withPriceBand(ipo))), analyses });
}, 'ipo-card-docs');

/** Buckets the card documents and attaches each IPO's analysis. */
async function loadIpoBuckets() {
  const { ipos, analyses } = await readCardIpoDocs();

  const analysisByIpoId = new Map<string, IpoComprehensiveAnalysis>();
  for (const analysis of analyses as unknown as IpoComprehensiveAnalysis[]) {
    if (analysis.ipo_table_id) analysisByIpoId.set(analysis.ipo_table_id, analysis);
  }

  const buckets = bucketIpos(ipos as unknown as RawIpo[]);

  const decorate = (list: RawIpo[]): HomePageIpoProps[] =>
    list.map((ipo) => {
      const id = ipo._id.toString();
      return { _id: id, ipo, analysis: analysisByIpoId.get(id) ?? null } as HomePageIpoProps;
    });

  return {
    upcoming: decorate(buckets.upcoming),
    live: decorate(buckets.live),
    closed: decorate(buckets.closed),
    past: decorate(buckets.past),
  };
}

/** IPO buckets for public pages. `analysis` holds only ANALYSIS_CARD_PROJECTION fields; consumers read just the section scores, via scoreOf. */
export const getIpoBuckets = cache(loadIpoBuckets);

const NEIGHBOURS = 6;

/** Slug and name of the analysed IPOs that opened closest before and after this one, newest first. */
export async function getNeighbourIpos(slug: string): Promise<{ slug: string; name: string }[]> {
  const { upcoming, live, closed, past } = await getIpoBuckets();
  const ipos = [...upcoming, ...live, ...closed, ...past]
    .filter(({ ipo, analysis }) => analysis && ipo.slug && ipo.upcoming_ipo_2025)
    .map(({ ipo }) => ({ slug: ipo.slug!, name: ipo.upcoming_ipo_2025!.replace(/\s+IPO$/i, ''), opened: timeOf(openDateOf(ipo as RawIpo)) }))
    .sort((a, b) => b.opened - a.opened);
  const position = ipos.findIndex((ipo) => ipo.slug === slug);
  const start = Math.max(0, Math.min(position - NEIGHBOURS / 2, ipos.length - NEIGHBOURS - 1));
  return ipos.slice(start, start + NEIGHBOURS + 1).filter((ipo) => ipo.slug !== slug).slice(0, NEIGHBOURS);
}

type AnalysisPage = { ipos_analysis: IpoComprehensiveAnalysis; ipo: Ipo };

/** Analysis + its parent IPO for /analysis/[slug], with the analysis text in `lang` where translated. */
export const getAnalysisBySlug = cache(cached(
  async (slug: string, lang: Locale): Promise<AnalysisPage | null> => {
    const db = await getDb();

    const ipo = await db.collection('ipos').findOne({ slug }, { projection: PUBLIC_IPO_PROJECTION });
    if (!ipo) return null;

    const analysis = await db
      .collection('ipo_comprehensive_analysis')
      .findOne({ ipo_table_id: ipo._id.toString() }, { projection: { gmp_price_gain: 0 } });
    if (!analysis) return null;

    analysis.updated_at = entityModifiedAt(analysis.updated_at ?? analysis.created_at, ipo as unknown as Ipo);
    const plain = toPlain({ analysis: withProfitAfterTax(analysis), ipo: publicIpo(ipo) });
    const [translation, ipoTranslation] = await Promise.all([
      getTranslation('analysis', String(plain.analysis._id), lang),
      getTranslation('ipo', String(plain.ipo._id), lang),
    ]);
    return {
      ipos_analysis: textWithoutGmp(stripCitations(localize(plain.analysis, translation))),
      ipo: localize(plain.ipo, ipoTranslation),
    } as unknown as AnalysisPage;
  },
  'analysis-by-slug'
));

/** The IPO's name for a slug, or null when no IPO has it. Tells "analysis pending" apart from "no such IPO". */
export const getIpoNameBySlug = cache(cached(async (slug: string): Promise<string | null> => {
  const db = await getDb();
  const ipo = await db.collection('ipos').findOne({ slug }, { projection: { upcoming_ipo_2025: 1 } });
  return ipo ? ipo.upcoming_ipo_2025 || '' : null;
}, 'ipo-name-by-slug'));

/** The slug a duplicate IPO was merged into (the engine's merge-duplicate-ipos script archives it with merged_into), or null. */
export const getMergedIpoSlug = cache(cached(async (slug: string): Promise<string | null> => {
  const db = await getDb();
  const doc = await db.collection('ipos_archived').findOne({ slug, merged_into: { $type: 'string' } }, { projection: { merged_into: 1 } });
  return doc ? doc.merged_into : null;
}, 'merged-ipo-slug'));

type AnalysisSlug = { _id: string; slug: string; ipo_table_id: string; updated_at?: string };

/** Every analysis id, IPO id and slug with when its page last changed, for the sitemap and the blogs that moved onto analysis pages. */
export const getAnalysisSlugs = cache(cached(async (): Promise<AnalysisSlug[]> => {
  const db = await getDb();
  const [docs, ipos] = await Promise.all([
    db
      .collection('ipo_comprehensive_analysis')
      .find({ slug: { $nin: [null, ''] } }, { projection: { slug: 1, ipo_table_id: 1, updated_at: 1, created_at: 1 } })
      .toArray(),
    db.collection('ipos').find({}, { projection: { subscription_captured_at: 1, listing_price: 1, 'ipo_dates.ipo_listing_date': 1 } }).toArray(),
  ]);
  const ipoById = new Map(ipos.map((ipo) => [String(ipo._id), ipo as unknown as Ipo]));
  return toPlain(
    docs.map(({ created_at, ...doc }) => ({ ...doc, updated_at: entityModifiedAt(doc.updated_at ?? created_at, ipoById.get(doc.ipo_table_id)) }))
  ) as unknown as AnalysisSlug[];
}, 'analysis-slugs-by-ipo'));

/** The IPO's subscription by IST day, last reading each day, from the engine's snapshots: figures and times only, never the source. */
export const getSubscriptionDays = cache(cached(async (ipoId: string): Promise<SubscriptionDay[]> => {
  if (!ObjectId.isValid(ipoId)) return [];
  const db = await getDb();
  const rows = await db
    .collection('subscription_snapshots')
    .find({ ipo_id: new ObjectId(ipoId) }, { projection: { _id: 0, observed_at: 1, captured_at: 1, categories: 1, is_provisional: 1 } })
    .sort({ observed_at: 1 })
    // A bidding window is 3 to 5 days; this caps a runaway series.
    .limit(500)
    .toArray();
  return subscriptionByDay(toPlain(rows) as unknown as Parameters<typeof subscriptionByDay>[0]);
}, 'subscription-days'));

/** IPO id to analysis slug, for every IPO with an analysis page. */
export const getAnalysisSlugByIpo = async (): Promise<Record<string, string>> =>
  Object.fromEntries((await getAnalysisSlugs()).filter((row) => row.ipo_table_id).map((row) => [row.ipo_table_id, row.slug]));

/** An IPO's name, its entity-page slug (null until the IPO has an analysis page) and the facts its summary card shows. */
export type IpoLink = { name: string; slug: string | null; logo: string | null; board: string | null; issueSize: string | null; priceBand: string | null; opens: string | null; closes: string | null };

export const getIpoLink = cache(cached(async (ipoId: string): Promise<IpoLink | null> => {
  const db = await getDb();
  const [analysis, ipo] = await Promise.all([
    db.collection('ipo_comprehensive_analysis').findOne({ ipo_table_id: ipoId }, { projection: { company_name: 1, slug: 1 } }),
    ObjectId.isValid(ipoId)
      ? db.collection('ipos').findOne(
          { _id: new ObjectId(ipoId) },
          { projection: { upcoming_ipo_2025: 1, slug: 1, image_url: 1, ipo_type: 1, subscription_date_range: 1, 'ipo_details.ipo_listing': 1, 'ipo_details.issue_size': 1, ipo_size: 1, price_band: 1, 'ipo_details.ipo_price_band': 1, gmp_price_band: 1, ipo_dates: 1, open_date: 1, closing_date: 1 } }
        )
      : null,
  ]);
  const name = (analysis?.slug && analysis.company_name) || ipo?.upcoming_ipo_2025;
  if (!name) return null;
  // Only an IPO with an analysis has an entity page. One whose slug has not been synced yet still lives at the IPO's own slug.
  const slug = analysis ? ((analysis.slug as string) || ipo?.slug || null) : null;
  return {
    name: name as string,
    slug,
    logo: ipo?.image_url || null,
    board: ipo ? getIpoType(ipo as unknown as Ipo) : null,
    issueSize: ipoIssueSize(ipo as unknown as Ipo),
    priceBand: ipo && getPriceBand(withPriceBand(ipo)),
    opens: ipo && openDateOf(ipo as unknown as RawIpo),
    closes: ipo && closeDateOf(ipo as unknown as RawIpo),
  };
}, 'ipo-link'));
