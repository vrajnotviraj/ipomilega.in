import { Metadata } from "next";
import { toolMetadata } from "@/lib/seo/share";
import { collectionJsonLd, JsonLd } from "@/lib/seo/json-ld";
import { setLocale, t } from "@/lib/i18n/server";
import { fill, LANG_TAG, type Locale } from "@/lib/i18n/locales";
import { dayNumberInIndia, daysFromToday, formatIpoDate, formatRupees, signedPercent } from "@/lib/ipo/format";
import { dayLabel, lockInExpiries } from "@/lib/ipo/tools/anchor-lock-in-expiry";
import { gmpRowsOf, summaryOf } from "@/lib/ipo/tools/gmp-accuracy";
import { hubFigures, nextOpeningOf, openNowAsOf, openNowOf, quotaPreviewOf } from "@/lib/ipo/tools/hub";
import { getIpoBuckets } from "@/lib/queries/ipos";
import { getShareholderQuotaIpos } from "@/lib/queries/shareholder-quota";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { CalendarCheck, ListChecks, LockOpen, Calculator, Percent, Receipt, SearchCheck, Target, Wallet, type LucideIcon } from "lucide-react";
import { TOOL_LINKS, type ToolKey } from "@/components/layout/nav-links";
import { ProgressLink } from "@/components/progress/ProgressLink";
import { OpenNow } from "@/components/tools/hub/OpenNow";
import { Preview } from "@/components/tools/hub/Preview";
import { ToolCard } from "@/components/tools/hub/ToolCard";
import { Filled } from "@/components/tools/Filled";
import { UpdatedAt } from "@/components/ui/UpdatedAt";
import { cn } from "@/lib/utils";

export const revalidate = 300;

const path = "/tools";

type Params = { params: Promise<{ lang: string }> };
type Figures = Awaited<ReturnType<typeof load>>["figures"];
type Template = { template: string; values: Record<string, string | number> };
type Words = ReturnType<typeof t>["tools"]["figures"];

type Group = (typeof TOOL_LINKS)[number]["group"];

const ICON: Record<ToolKey, LucideIcon> = {
  shareholderQuotaEligibility: CalendarCheck,
  quotaList: ListChecks,
  planner: Wallet,
  lotCalculator: Calculator,
  allotmentChances: Percent,
  allotmentStatus: SearchCheck,
  profitCalculator: Receipt,
  gmpAccuracy: Target,
  anchorLockInExpiry: LockOpen,
};

// Before you apply is a 6-column grid from lg: the quota checker wide with the list beside it, then two halves.
const SPAN: Partial<Record<ToolKey, string>> = {
  shareholderQuotaEligibility: "sm:col-span-2 lg:col-span-4",
  quotaList: "lg:col-span-2",
  planner: "lg:col-span-3",
  lotCalculator: "sm:col-span-2 lg:col-span-3",
  allotmentChances: "sm:col-span-2 lg:col-span-1",
};

const GROUP_GRID: Record<Group, string> = {
  before: "sm:grid-cols-2 lg:grid-cols-6",
  during: "sm:grid-cols-2 lg:grid-cols-1",
  after: "sm:grid-cols-2",
};

const SOURCES = ["exchanges", "rhp", "sebi", "gmp"] as const;

const H2 = "font-display text-2xl font-bold tracking-[-0.02em] text-balance text-foreground sm:text-[28px]";

const counted = (forms: { one: string; other: string }, count: number) => (count === 1 ? forms.one : forms.other);

const date = (raw: string) => formatIpoDate(raw) ?? raw;

function quotaFigure(f: Figures, w: Words): Template | null {
  const { count, nextBuyDate } = f.quota;
  if (count === 0) return null;
  if (nextBuyDate) return { template: counted(w.quotaNext, count), values: { count, date: date(nextBuyDate) } };
  return { template: counted(w.quotaCount, count), values: { count } };
}

/** A counted figure, or null at zero. */
const countFigure = (forms: { one: string; other: string }, count: number): Template | null =>
  count ? { template: counted(forms, count), values: { count } } : null;

function statusFigure(f: Figures, w: Words): Template | null {
  if (f.allotmentsToday) return countFigure(w.statusToday, f.allotmentsToday);
  if (!f.nextAllotment) return null;
  return { template: w.statusNext, values: { name: f.nextAllotment.name, date: date(f.nextAllotment.date) } };
}

function anchorFigure(f: Figures, w: Words, lang: Locale): Template | null {
  const anchor = f.anchorNext;
  if (!anchor) return null;
  return { template: w.anchorNext, values: { name: anchor.name, lock: t().toolAnchorLockInExpiry.lockShort[anchor.lock], date: dayLabel(anchor.endDay, LANG_TAG[lang]) } };
}

/** Today's figure for each card as a template and its values, or null when the data has nothing to say. */
function cardFigures(f: Figures, lang: Locale): Record<ToolKey, Template | null> {
  const w = t().tools.figures;
  return {
    shareholderQuotaEligibility: quotaFigure(f, w),
    quotaList: countFigure(w.quotaList, f.quotaList),
    planner: countFigure(w.planner, f.planner),
    lotCalculator: f.lots ? { template: w.lots, values: { name: f.lots.name, amount: formatRupees(f.lots.amount) } } : null,
    allotmentChances: f.chances ? { template: w.chances, values: f.chances } : null,
    allotmentStatus: statusFigure(f, w),
    profitCalculator: f.listing ? { template: w.profit, values: { name: f.listing.name, gain: signedPercent(f.listing.gain) } } : null,
    gmpAccuracy: f.gmp.hitRate === null ? null : { template: w.gmpAccuracy, values: { rate: f.gmp.hitRate, count: f.gmp.withGmp } },
    anchorLockInExpiry: anchorFigure(f, w, lang),
  };
}

/** A preview row's last day to buy: the marigold chip when it is today (first row only, one marigold per tile), else the date. */
function lastBuy(raw: string | null, first: boolean) {
  const { common: c, tools: d } = t();
  if (!raw) return <span className="text-muted-foreground">{d.preview.noDate}</span>;
  if (first && daysFromToday(raw) === 0) return <span className="rounded-full bg-brand-accent px-2.5 py-0.5 text-xs font-medium text-foreground">{c.today}</span>;
  return <span className="font-mono tabular-nums">{date(raw)}</span>;
}

/** Real rows for the tiles whose answer is a list: the quota checker (parent, IPO, last day to buy) and chances (retail odds per open IPO). */
function tilePreviews(quotaRows: ReturnType<typeof quotaPreviewOf>, open: ReturnType<typeof openNowOf>): Partial<Record<ToolKey, React.ReactNode>> {
  const { common: c, tools: d } = t();
  const p = d.preview;
  const odds = open.filter((ipo) => ipo.retail !== null).slice(0, 3);
  return {
    shareholderQuotaEligibility: quotaRows.length ? (
      <Preview
        head={[p.hold, p.lastBuy]}
        rows={quotaRows.map((row, index) => ({
          key: row.id,
          main: row.parent ?? row.name,
          sub: row.parent ? fill(p.forIpo, { name: row.name }) : undefined,
          value: lastBuy(row.lastBuyDate, index === 0),
        }))}
      />
    ) : undefined,
    allotmentChances: odds.length ? (
      <Preview
        head={[p.openIpo, p.retailOdds]}
        rows={odds.map((ipo) => ({
          key: ipo.slug,
          main: ipo.name,
          value: ipo.everyoneGetsALot ? p.everyone : <span className="font-mono tabular-nums">{fill(c.oneIn, { n: ipo.oddsN ?? "" })}</span>,
        }))}
      />
    ) : undefined,
  };
}

async function load() {
  const [buckets, quota] = await Promise.all([getIpoBuckets(), getShareholderQuotaIpos()]);
  const today = dayNumberInIndia(new Date());
  return {
    buckets,
    quotaRows: quotaPreviewOf(quota),
    figures: {
      ...hubFigures(buckets, quota),
      gmp: summaryOf(gmpRowsOf(buckets.past)),
      anchorNext: lockInExpiries(buckets).find((item) => item.endDay >= today) ?? null,
    },
  };
}

/** The quota figure when there is one, then what the tools do. */
function pageDescription(figures: Figures, lang: Locale) {
  const quota = cardFigures(figures, lang).shareholderQuotaEligibility;
  const d = t().tools.meta.description;
  return quota ? `${fill(quota.template, quota.values)} ${d}` : d;
}

const toolJsonLd = (lang: Locale, description: string) =>
  collectionJsonLd({
    lang,
    path,
    name: t().tools.meta.title,
    description,
    items: TOOL_LINKS.map((tool) => ({ name: t().tools.cards[tool.key].name, href: tool.href })),
  });

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const lang = setLocale((await params).lang);
  const { figures } = await load();
  return toolMetadata(lang, path, t().tools.meta.title, pageDescription(figures, lang));
}

/** /tools: the hub. Open IPOs with the answers on the card, then every tool grouped by the moment the investor is in, each with today's figure. */
export default async function ToolsPage({ params }: Params) {
  const lang = setLocale((await params).lang);
  const { common: c, tools: d } = t();
  const { buckets, figures, quotaRows } = await load();
  const live = cardFigures(figures, lang);
  const open = openNowOf(buckets.live);
  const previews = tilePreviews(quotaRows, open);

  const group = (key: Group, className?: string) => (
    <section key={key} aria-labelledby={`tools-${key}`} className={cn("flex flex-col", className)}>
      <h2 id={`tools-${key}`} className={H2}>{d.groups[key]}</h2>
      <div className={cn("mt-5 grid flex-1 gap-4", GROUP_GRID[key])}>
        {TOOL_LINKS.filter((tool) => tool.group === key).map((tool) => {
          const figure = live[tool.key];
          const card = d.cards[tool.key];
          return (
            <ToolCard
              key={tool.key}
              href={tool.href}
              icon={ICON[tool.key]}
              name={card.name}
              question={card.question}
              pitch={card.pitch}
              figure={figure && <Filled {...figure} />}
              preview={previews[tool.key]}
              featured={tool.key === "shareholderQuotaEligibility"}
              className={SPAN[tool.key]}
            />
          );
        })}
      </div>
    </section>
  );

  return (
    <div className="app-container pt-24 sm:pt-28">
      <JsonLd data={{ ...toolJsonLd(lang, pageDescription(figures, lang)), ...(figures.updatedAt && { dateModified: figures.updatedAt }) }} />
      <Breadcrumbs crumbs={[{ name: c.nav.home, href: "/" }, { name: c.nav.tools, href: path }]} />

      <header className="mt-6">
        <h1 className="type-hero text-[44px] text-balance text-foreground sm:text-[60px]">{d.hero.title}</h1>
        <p className="mt-5 max-w-[60ch] text-lg text-pretty text-muted-foreground">{d.hero.lede}</p>
      </header>

      <div className="mt-10">
        <OpenNow ipos={open} asOf={openNowAsOf(buckets.live)} next={nextOpeningOf(buckets.upcoming)} />
      </div>

      {group("before", "mt-12")}
      {/* From lg the one bidding tool stands beside the four after-closing tools, so no tile stretches across a row alone. */}
      <div className="mt-12 grid gap-12 lg:grid-cols-3 lg:gap-4">
        {group("during")}
        {group("after", "lg:col-span-2")}
      </div>

      <section aria-labelledby="tools-method" className="mt-14 grid gap-8 border-t border-border pt-12 lg:grid-cols-[minmax(0,65ch)_1fr] lg:gap-16">
        <div>
          <h2 id="tools-method" className={H2}>{d.method.title}</h2>
          <p className="mt-4 text-pretty text-foreground">{d.method.body}</p>
          <ProgressLink href="/about" className="underline-grow mt-3 inline-block text-sm font-medium text-primary">{d.method.about}</ProgressLink>
        </div>
        <aside aria-labelledby="tools-sources" className="rounded-[18px] bg-secondary p-5 lg:self-start">
          <h3 id="tools-sources" className="font-display text-lg font-bold tracking-[-0.015em] text-foreground">{d.method.sources.title}</h3>
          <dl className="mt-3">
            {SOURCES.map((key) => (
              <div key={key} className="border-t border-primary/15 py-3 first:border-t-0 first:pt-1">
                <dt className="text-sm font-medium text-foreground">{d.method.sources[key].name}</dt>
                <dd className="mt-0.5 text-sm text-pretty text-muted-foreground">{d.method.sources[key].use}</dd>
              </div>
            ))}
          </dl>
          <UpdatedAt raw={figures.updatedAt} label={d.updated} className="mt-1 border-t border-primary/15 pt-3 text-sm" />
        </aside>
      </section>
      <p className="mt-8 max-w-[75ch] text-xs text-pretty text-muted-foreground">{d.disclaimer}</p>
    </div>
  );
}
