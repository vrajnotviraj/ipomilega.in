'use client';

import { ArrowRight, Clock, FileText } from 'lucide-react';
import { AllotmentOddsTiles } from '@/components/ipo-shared/AllotmentOddsTiles';
import { EarlyReadTags } from '@/components/ipo-shared/listing-call/EarlyReadTags';
import { ProspectusPoints } from '@/components/ipo-shared/ProspectusPoints';
import { ProgressLink } from '@/components/progress/ProgressLink';
import { cn } from '@/lib/utils';
import { formatTimes, ipoIssueSize, parseGainValue } from '@/lib/ipo/format';
import { getQibColor, getQibSignal, scoreOf } from '@/lib/ipo/score';
import { useT } from '@/lib/i18n/client';
import { CardHeader, IpoCardProps, Stat } from './CardParts';

/** Card for an IPO open for bidding. Shows demand and odds once bids are in, else issue size and a link to the analysis. */
export function LiveIpoCard({ ipo, analysis }: IpoCardProps) {
  const hasBids = parseGainValue(ipo?.qib_sr) !== null || parseGainValue(ipo?.total_sr) !== null;
  const hasAnalysis = scoreOf({ analysis }) > 0;

  return (
    <article className="card-lift flex h-full flex-col gap-4 rounded-xl border border-border bg-card p-5">
      <CardHeader ipo={ipo} analysis={analysis} />
      <EarlyReadTags ipo={ipo} />
      <ProspectusPoints ipo={ipo} hasAnalysis={hasAnalysis} />
      {hasBids ? <BidStats ipo={ipo} /> : <PreBidStats ipo={ipo} hasAnalysis={hasAnalysis} />}
    </article>
  );
}

/** QIB and total subscription, the odds per category, then issue size. */
function BidStats({ ipo }: { ipo: IpoCardProps['ipo'] }) {
  const { common: c, home } = useT();
  const d = home.liveCard;
  const qibSignal = getQibSignal(ipo);
  const qibHint = qibSignal ? d.qibHint : d.qibEarlyHint;

  return (
    <>
      <div data-tour="demand" className="grid grid-cols-2 gap-2">
        <Stat label="QIB" value={formatTimes(parseGainValue(ipo?.qib_sr))} valueClass={getQibColor(qibSignal)} title={qibHint} />
        <Stat label={c.subscribed} value={formatTimes(parseGainValue(ipo?.total_sr))} className="text-right" />
      </div>

      <AllotmentOddsTiles ipo={ipo} companyName={ipo?.upcoming_ipo_2025 || c.company} format="percent" variant="compact" heading={d.allotmentOdds} />

      <div className="mt-auto flex items-baseline justify-between gap-3 border-t border-border pt-4">
        <span className="text-xs text-muted-foreground">{c.issueSize}</span>
        <span className="text-right font-mono text-sm font-medium tabular-nums text-foreground">{ipoIssueSize(ipo) ?? c.sizeTba}</span>
      </div>
    </>
  );
}

/** Issue size, a note that odds come later, then the analysis link. */
function PreBidStats({ ipo, hasAnalysis }: { ipo: IpoCardProps['ipo']; hasAnalysis: boolean }) {
  const { common: c, home } = useT();
  const d = home.liveCard;
  return (
    <>
      <Stat label={c.issueSize} value={ipoIssueSize(ipo) ?? c.sizeTba} />

      <p className="text-xs text-muted-foreground">{d.oddsLater}</p>

      <div className="mt-auto border-t border-border pt-4">
        {hasAnalysis && ipo?.slug ? <AnalysisLink slug={ipo.slug} /> : <AnalysisComingSoon />}
      </div>
    </>
  );
}

const PILL = 'flex w-full items-center justify-center gap-1.5 rounded-full py-2';

function AnalysisLink({ slug }: { slug: string }) {
  const d = useT().home.liveCard;
  return (
    <ProgressLink
      href={`/analysis/${slug}`}
      className={cn(PILL, 'group press border border-primary/25 text-sm font-medium text-foreground hover:border-primary/40 hover:bg-secondary')}
    >
      <FileText className="size-4 text-primary/70" strokeWidth={2} aria-hidden />
      {d.readAnalysis}
      <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" strokeWidth={2} aria-hidden />
    </ProgressLink>
  );
}

function AnalysisComingSoon() {
  const d = useT().home.liveCard;
  return (
    <div className={cn(PILL, 'border border-dashed border-border text-xs text-muted-foreground')}>
      <Clock className="size-3.5" strokeWidth={2} aria-hidden />
      {d.analysisSoon}
    </div>
  );
}
