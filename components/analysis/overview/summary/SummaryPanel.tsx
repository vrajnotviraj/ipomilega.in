import type { IpoComprehensiveAnalysis } from "@/types/ipo-comprehensive-analysis";
import type { Ipo } from "@/types/ipo";
import { ArrowUpRight } from "lucide-react";
import { boardLabel, getAllotmentCheckUrl, getIpoType, getIssueStage, type IssueStage } from "@/lib/ipo/format";
import { getBidCall } from "@/lib/ipo/listing-call/bid-call";
import { BELOW_ISSUE_RECORD, closedBelowIssue } from "@/lib/ipo/listing-call/after-listing";
import { applyQibAdjustment, describeQibAdjustment, getQibSignal, getRiskTextColor, scoreBand, scoreOf } from "@/lib/ipo/score";
import { shortName } from "@/lib/ipo/tools/shareholder-quota-eligibility";
import { RESEARCH_AUTHOR } from "@/lib/seo/json-ld";
import { formatBlogDate } from "@/lib/blog/format";
import { cn } from "@/lib/utils";
import { t } from "@/lib/i18n/server";
import { fill } from "@/lib/i18n/locales";
import { ProgressLink } from "@/components/progress/ProgressLink";
import { IpoLogo } from "@/components/ipo-shared/IpoLogo";
import { LiveLabel } from "@/components/ui/LiveLabel";
import { getAboutLine, getIssueDates, getIssueSize, getLotShares, formatMinInvestment, getVerdict, priceBandText } from "@/components/analysis/analysis-facts";
import { BidCallVerdict } from "@/components/analysis/overview/summary/BidCallVerdict";
import { EarlyReadPanel } from "@/components/analysis/overview/early-read/EarlyReadPanel";
import { getHeadlineFigures, type HeadlineFigure } from "@/components/analysis/overview/summary/headline-figures";
import { IssueTimeline } from "@/components/analysis/overview/summary/IssueTimeline";
import { AddToCalendar } from "@/components/analysis/overview/add-to-calendar/AddToCalendar";
import { Eyebrow } from "@/components/analysis/primitives";
import { Filled } from "@/components/tools/Filled";

/**
 * The top of the page: company, what it does and its status, the bid call beside the overall score and key facts,
 * the three numbers to check first, then the issue timeline.
 * A server component, so "today" comes from the ISR render.
 */
export function SummaryPanel({ analysis, ipo }: { analysis: IpoComprehensiveAnalysis; ipo: Ipo }) {
  const issueDates = getIssueDates(analysis);
  const { opening, closing } = issueDates;
  const allotmentUrl = getAllotmentCheckUrl(ipo);
  const bidCall = getBidCall(ipo);
  const d = t();
  const figures = getHeadlineFigures(analysis, ipo, d);

  return (
    <div className="rounded-[18px] border border-border bg-card p-5 sm:p-8">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between lg:gap-10">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <IpoLogo src={ipo.image_url} name={analysis.company_name} size="lg" />
            <BoardChip board={getIpoType(ipo)} />
            <StageChip stage={getIssueStage(opening, closing)} />
          </div>
          <h1 className="type-hero mt-4 text-balance break-words text-[44px] sm:text-[60px]">{shortName(analysis.company_name)} IPO</h1>
          <AboutLine name={shortName(analysis.company_name)} text={getAboutLine(analysis)} />
          <Byline published={analysis.created_at} updated={analysis.updated_at} />
        </div>
        {allotmentUrl && <AllotmentCheckLink href={allotmentUrl} />}
      </div>

      <div className={cn("mt-8 grid gap-4 sm:gap-6", bidCall && "lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]")}>
        {bidCall && <BidCallVerdict result={bidCall} ipo={ipo} />}
        {bidCall && <EarlyReadPanel ipo={ipo} call={bidCall.call} />}
        {/* As tall as the call beside it, with the facts at its foot; without a call the two sit side by side. */}
        <div className={cn("grid min-w-0 content-between gap-6 rounded-xl border border-border p-5 sm:p-6", !bidCall && "lg:grid-cols-2 lg:items-center lg:[&>dl]:border-t-0 lg:[&>dl]:pt-0")}>
          <ScoreVerdict baseScore={scoreOf({ analysis })} qibSignal={getQibSignal(ipo)} verdict={getVerdict(analysis)} />
          <KeyFacts analysis={analysis} ipo={ipo} alreadyShown={figures.map((figure) => figure.label)} />
        </div>
      </div>

      <HeadlineFigures figures={figures} />

      {/* The call is gone once an IPO lists, so this record sits under the listing figures. */}
      {/sme/i.test(getIpoType(ipo)) && closedBelowIssue(ipo) && (
        <p className="mt-6 max-w-[65ch] text-pretty text-sm text-muted-foreground">
          <Filled template={d.analysis.bidCall.belowIssue} values={BELOW_ISSUE_RECORD} />
        </p>
      )}

      {/* Phones show the calendar button under the dates; from sm it sits in the header row. */}
      <div className="mt-4 grid gap-4 rounded-xl bg-secondary p-4 sm:mt-6 sm:grid-cols-[1fr_auto] sm:items-center sm:p-6">
        <Eyebrow>{d.analysis.summary.issueTimeline}</Eyebrow>
        <AddToCalendar company={analysis.company_name} dates={issueDates} className="order-last mt-1 sm:order-none sm:mt-0" />
        <div className="sm:col-span-2">
          <IssueTimeline {...issueDates} />
        </div>
      </div>
    </div>
  );
}

/** Who wrote the analysis and when, matching the Article markup. The update date shows only when it falls on another day. */
function Byline({ published, updated }: { published?: Date | string; updated?: Date | string }) {
  const publishedOn = published ? formatBlogDate(String(published)) : null;
  const updatedOn = updated ? formatBlogDate(String(updated)) : null;
  const d = t().analysis.summary;
  return (
    <p className="mt-3 text-sm text-muted-foreground">
      {d.by}{" "}
      <ProgressLink href="/about" className="underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground">
        {RESEARCH_AUTHOR}
      </ProgressLink>
      {publishedOn && (
        <>
          {" · "}{d.published} <time dateTime={String(published)} className="font-mono tabular-nums">{publishedOn}</time>
        </>
      )}
      {updatedOn && updatedOn !== publishedOn && (
        <>
          {" · "}{d.updated} <time dateTime={String(updated)} className="font-mono tabular-nums">{updatedOn}</time>
        </>
      )}
    </p>
  );
}

/** What the company does, under the name, in full, with its label as an h2. */
function AboutLine({ name, text }: { name: string; text: string | null }) {
  if (!text) return null;
  return (
    <div className="mt-3 max-w-[65ch] text-pretty text-base text-muted-foreground">
      <h2 className="inline font-sans text-base font-medium text-foreground">{fill(t().analysis.summary.whatTheyDo, { name })}</h2>
      <p className="inline">{text}</p>
    </div>
  );
}

/**
 * The exchange's allotment checker in a new tab, as an outlined pill.
 * ponytail: plain anchor because ArrowLink has no target prop; switch to ArrowLink once it passes target and rel.
 */
function AllotmentCheckLink({ href }: { href: string }) {
  const { common, analysis } = t();
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-border bg-card px-5 py-2.5 text-sm font-medium transition-[transform,background-color] hover:bg-secondary active:scale-[0.98]"
    >
      {common.checkAllotment}
      <ArrowUpRight className="size-4" strokeWidth={2} aria-hidden="true" />
      <span className="sr-only">{analysis.summary.opensInNewTab}</span>
    </a>
  );
}

/** The overall score with the same QIB nudge the home cards apply, and a note when the nudge moved it. */
function ScoreVerdict({ baseScore, qibSignal, verdict }: { baseScore: number; qibSignal: ReturnType<typeof getQibSignal>; verdict: string | null }) {
  const d = t();
  const score = applyQibAdjustment(baseScore, qibSignal);
  const qibNote = describeQibAdjustment(baseScore, qibSignal, d.common.score);
  return (
    <div>
      <Eyebrow>{d.analysis.summary.ourScore}</Eyebrow>
      <div className="mt-2 flex items-baseline gap-2">
        <span className={cn("font-display text-7xl font-bold leading-none tracking-[-0.035em] tabular-nums", getRiskTextColor(score))}>
          {score.toFixed(1)}
        </span>
        <span className="font-mono text-lg tabular-nums text-muted-foreground">/10</span>
        <span className={cn("ml-1 text-sm font-medium", getRiskTextColor(score))}>{d.common.scoreWord[scoreBand(score)]}</span>
      </div>
      {qibNote && <p className="mt-2 text-xs text-muted-foreground">{qibNote}</p>}
      {verdict && <p className="mt-4 max-w-[48ch] text-pretty text-base text-muted-foreground">{verdict}</p>}
    </div>
  );
}

/** Three large mono figures on surface tiles. On phones the first takes a full row so every figure fits. */
function HeadlineFigures({ figures }: { figures: HeadlineFigure[] }) {
  return (
    <dl className="mt-4 grid grid-cols-2 gap-3 sm:mt-6 sm:grid-cols-3 sm:gap-6">
      {figures.map(({ label, value, caption, color }) => (
        <div key={label} className="min-w-0 rounded-lg bg-secondary p-4 first:col-span-2 sm:px-6 sm:first:col-span-1">
          <dt>
            <Eyebrow className="truncate">{label}</Eyebrow>
          </dt>
          <dd className={cn("mt-1.5 truncate font-mono text-2xl font-medium tabular-nums sm:text-3xl", color)}>{value}</dd>
          <dd className="mt-1 text-pretty font-mono text-xs tabular-nums text-muted-foreground">{caption}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Price band, lot, cost of one lot and issue size, without the ones the headline figures already show. */
function KeyFacts({ analysis, ipo, alreadyShown }: { analysis: IpoComprehensiveAnalysis; ipo: Ipo; alreadyShown: string[] }) {
  const { common, analysis: words } = t();
  const lotShares = getLotShares(analysis);
  const priceBand = priceBandText(analysis, ipo);
  const placeholders: Record<string, string> = { "N/A": common.na, "Price TBA": common.priceTba };
  const facts = [
    { label: common.priceBand, value: placeholders[priceBand] ?? priceBand },
    { label: words.lotSize, value: lotShares ? fill(words.summary.shares, { count: lotShares }) : common.na },
    { label: words.summary.minInvestment, value: formatMinInvestment(analysis, ipo, common.na) },
    { label: common.issueSize, value: getIssueSize(analysis, ipo) ?? common.na },
  ].filter((fact) => !alreadyShown.includes(fact.label));

  return (
    <dl className="grid grid-cols-2 gap-4 border-t border-border pt-5 sm:gap-x-6">
      {facts.map(({ label, value }) => (
        <div key={label} className="min-w-0">
          <dt>
            <Eyebrow>{label}</Eyebrow>
          </dt>
          <dd className="mt-1 break-words font-mono text-base font-medium tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function BoardChip({ board }: { board: string }) {
  return (
    <span className="rounded-full border border-border px-2.5 py-0.5 text-xs font-medium uppercase tracking-[0.04em]">{boardLabel(t().common.board, board)}</span>
  );
}

function StageChip({ stage }: { stage: IssueStage | null }) {
  if (stage === null) return null;
  if (stage === "live") return <LiveLabel className="px-1" />;

  const isPast = stage === "past";
  const d = t().common.status;
  return (
    <span className={cn("rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium uppercase tracking-[0.04em]", isPast && "text-muted-foreground")}>
      {isPast ? d.closed : d.upcoming}
    </span>
  );
}
