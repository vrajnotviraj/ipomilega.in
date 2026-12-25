import { isSme } from "@/lib/ipo/format";
import type { IpoComprehensiveAnalysis } from "@/types/ipo-comprehensive-analysis";
import type { Ipo } from "@/types/ipo";
import { getBidCall } from "@/lib/ipo/listing-call/bid-call";
import { BELOW_ISSUE_RECORD, closedBelowIssue } from "@/lib/ipo/listing-call/after-listing";
import { cn } from "@/lib/utils";
import { t } from "@/lib/i18n/server";
import { getIssueDates } from "@/components/analysis/analysis-facts";
import { BidCallVerdict } from "@/components/analysis/overview/summary/BidCallVerdict";
import { CompanyHeader } from "@/components/analysis/overview/summary/CompanyHeader";
import { EarlyReadPanel } from "@/components/analysis/overview/early-read/EarlyReadPanel";
import { getHeadlineFigures, type HeadlineFigure } from "@/components/analysis/overview/summary/headline-figures";
import { IssueTimeline } from "@/components/analysis/overview/summary/IssueTimeline";
import { KeyFacts, ScoreVerdict } from "@/components/analysis/overview/summary/ScoreAndKeyFacts";
import { AddToCalendar } from "@/components/analysis/overview/add-to-calendar/AddToCalendar";
import { Eyebrow, PANEL } from "@/components/analysis/primitives";
import { Filled } from "@/components/tools/Filled";

/**
 * The top of the page: company, what it does and its status, the bid call beside the overall score and key facts,
 * the three numbers to check first, then the issue timeline.
 * A server component, so "today" comes from the ISR render.
 */
export function SummaryPanel({ analysis, ipo }: { analysis: IpoComprehensiveAnalysis; ipo: Ipo }) {
  const issueDates = getIssueDates(analysis);
  const bidCall = getBidCall(ipo);
  const d = t();
  const figures = getHeadlineFigures(analysis, ipo);

  return (
    <div className={PANEL}>
      <CompanyHeader analysis={analysis} ipo={ipo} />

      <div className={cn("mt-8 grid gap-4 sm:gap-6", bidCall && "lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]")}>
        {bidCall && <BidCallVerdict result={bidCall} ipo={ipo} />}
        {bidCall && <EarlyReadPanel ipo={ipo} call={bidCall.call} />}
        {/* As tall as the call beside it, with the facts at its foot; without a call the two sit side by side. */}
        <div className={cn("grid min-w-0 content-between gap-6 rounded-xl border border-border p-5 sm:p-6", !bidCall && "lg:grid-cols-2 lg:items-center lg:[&>dl]:border-t-0 lg:[&>dl]:pt-0")}>
          <ScoreVerdict analysis={analysis} ipo={ipo} />
          <KeyFacts analysis={analysis} ipo={ipo} alreadyShown={figures.map((figure) => figure.label)} />
        </div>
      </div>

      <HeadlineFigures figures={figures} />

      {/* The call is gone once an IPO lists, so this record sits under the listing figures. */}
      {isSme(ipo) && closedBelowIssue(ipo) && (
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
