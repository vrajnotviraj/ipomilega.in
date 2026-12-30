import type { IpoComprehensiveAnalysis } from "@/types/ipo-comprehensive-analysis";
import type { Ipo } from "@/types/ipo";
import { ArrowUpRight } from "lucide-react";
import { boardLabel, getAllotmentCheckUrl, getIpoType, getIssueStage, type IssueStage } from "@/lib/ipo/format";
import { shortName } from "@/lib/ipo/tools/shareholder-quota-eligibility";
import { RESEARCH_AUTHOR } from "@/lib/seo/json-ld";
import { formatBlogDate } from "@/lib/blog/format";
import { cn } from "@/lib/utils";
import { t } from "@/lib/i18n/server";
import { fill } from "@/lib/i18n/locales";
import { ProgressLink } from "@/components/progress/ProgressLink";
import { ThinQibFlag } from "@/components/ipo-shared/ThinQibFlag";
import { thinQibPercent } from "@/lib/ipo/company/thin-qib";
import { IpoLogo } from "@/components/ipo-shared/IpoLogo";
import { LiveLabel } from "@/components/ui/LiveLabel";
import { getAboutLine, getIssueDates } from "@/components/analysis/analysis-facts";

/** The logo, board and stage, the page title, what the company does and who wrote the analysis, beside the allotment check link. */
export function CompanyHeader({ analysis, ipo }: { analysis: IpoComprehensiveAnalysis; ipo: Ipo }) {
  const { opening, closing } = getIssueDates(analysis);
  const allotmentUrl = getAllotmentCheckUrl(ipo);
  const name = shortName(analysis.company_name);

  return (
    <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between lg:gap-10">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-3">
          <IpoLogo src={ipo.image_url} name={analysis.company_name} size="lg" />
          <BoardChip board={getIpoType(ipo)} />
          <StageChip stage={getIssueStage(opening, closing)} />
          <ThinQibFlag percent={thinQibPercent(ipo)} />
        </div>
        <h1 className="type-hero mt-4 text-balance break-words text-[44px] sm:text-[60px]">{name} IPO</h1>
        <AboutLine name={name} text={getAboutLine(analysis)} />
        <Byline published={analysis.created_at} updated={analysis.updated_at} />
      </div>
      {allotmentUrl && <AllotmentCheckLink href={allotmentUrl} />}
    </div>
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
