import type { IpoComprehensiveAnalysis } from "@/types/ipo-comprehensive-analysis";
import type { Ipo } from "@/types/ipo";
import { gainColor, getUseOfProceeds, parseEstListingPercent, parseGainValue, signedListing } from "@/lib/ipo/format";
import { cn } from "@/lib/utils";
import { t } from "@/lib/i18n/server";
import { AllotmentOddsTiles } from "@/components/ipo-shared/AllotmentOddsTiles";
import { GmpTrendChart } from "@/components/analysis/overview/gmp-trend/GmpTrendChart";
import { getGmp, getQuotaSplit, hasAllotmentOdds, nonBlank } from "@/components/analysis/analysis-facts";
import { Eyebrow } from "@/components/analysis/primitives";
import { ScoreBreakdown } from "@/components/analysis/overview/ScoreBreakdown";
import { StrengthsAndConcerns } from "@/components/analysis/overview/StrengthsAndConcerns";
import { SubscriptionByCategory } from "@/components/analysis/overview/SubscriptionByCategory";
import { SummaryPanel } from "@/components/analysis/overview/SummaryPanel";
import { WhereTheMoneyGoes } from "@/components/analysis/overview/WhereTheMoneyGoes";
import { WhoGetsShares } from "@/components/analysis/overview/WhoGetsShares";
import { ToolLinks } from "@/components/analysis/overview/ToolLinks";
import { ShareholderQuotaCard } from "@/components/analysis/overview/ShareholderQuotaCard";
import { GmpLead, ListingSection, SIGNAL_HEADING, SubscriptionDayWise, SubscriptionLead } from "@/components/analysis/overview/SignalSections";
import { fill } from "@/lib/i18n/locales";

/** The top of the page: summary and dates, the listing once listed, subscription and odds beside GMP, where the money goes, the score breakdown, strengths and concerns, and who gets shares. */
export function OverviewSection({ analysis, ipo }: { analysis: IpoComprehensiveAnalysis; ipo: Ipo }) {
  const applicationRows = analysis.investorSplit?.filter((row) => row.application.toLowerCase() !== "application") ?? [];
  const proceeds = getUseOfProceeds(ipo);
  const d = t().analysis;

  return (
    <section id="overview" className="space-y-6 sm:space-y-8">
      <SummaryPanel analysis={analysis} ipo={ipo} />
      {/* Keeps the heading order h1, h2, h3 for the block titles below. */}
      <h2 className="sr-only">{d.sections.overview}</h2>

      <ListingSection ipo={ipo} name={analysis.company_name} />
      <OddsAndGmp analysis={analysis} ipo={ipo} />
      <ToolLinks analysis={analysis} ipo={ipo} />
      <ShareholderQuotaCard name={analysis.company_name} ipo={ipo} />
      {proceeds && <WhereTheMoneyGoes proceeds={proceeds} />}

      <div className="reveal pt-4">
        <ScoreBreakdown analysis={analysis} />
      </div>

      <div className="reveal pt-4">
        <StrengthsAndConcerns
          strengths={nonBlank(analysis.performance?.key_achievements)}
          concerns={nonBlank(analysis.risk_meter?.key_risks)}
        />
      </div>

      <div className="reveal pt-4">
        <WhoGetsShares slices={getQuotaSplit(analysis, ipo, d.categories.retail)} applicationRows={applicationRows} />
      </div>
    </section>
  );
}

/**
 * The subscription section (odds, category bars, day-wise table) beside the GMP section (today's GMP, estimated listing, trend).
 * Before bids come in there is no subscription section, so GMP takes the full width.
 */
function OddsAndGmp({ analysis, ipo }: { analysis: IpoComprehensiveAnalysis; ipo: Ipo }) {
  const d = t().analysis;
  const name = analysis.company_name;
  const gmp = (
    <section id="gmp" aria-labelledby="gmp-title" className="flex flex-col gap-4">
      <h2 id="gmp-title" className={SIGNAL_HEADING}>{fill(d.signals.gmpTitle, { name })}</h2>
      <GmpLead analysis={analysis} ipo={ipo} />
      <EstimatedListing value={getGmp(analysis, ipo).estimatedListing} />
      {/* Fetches its own series in the browser, so the ISR cache does not freeze it. */}
      <div className="flex flex-1 flex-col">
        <GmpTrendChart ipoId={ipo._id} companyName={name} todayGmp={parseGainValue(ipo.gmp_ipo_gmp)} todayAsOf={ipo.gmp_updated_at} />
      </div>
    </section>
  );

  const hasOdds = hasAllotmentOdds(ipo);
  if (!hasOdds && parseGainValue(ipo.total_sr) === null) return <div className="pt-4">{gmp}</div>;

  return (
    <div className="grid grid-cols-1 gap-6 pt-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-8">
      <section id="subscription" aria-labelledby="subscription-title" className="space-y-4">
        <h2 id="subscription-title" className={SIGNAL_HEADING}>{fill(d.signals.subscriptionTitle, { name })}</h2>
        <SubscriptionLead ipo={ipo} name={name} />
        {hasOdds && (
          <AllotmentOddsTiles ipo={ipo} companyName={name} format="ratio" variant="card" heading={fill(d.odds.heading, { name })} caption={d.odds.caption} />
        )}
        <SubscriptionByCategory ipo={ipo} />
        <SubscriptionDayWise ipoId={ipo._id} name={name} />
      </section>
      {gmp}
    </div>
  );
}

/** The GMP-implied listing price, or a note that there is no grey market quote to go on. */
function EstimatedListing({ value }: { value: string | null }) {
  const d = t().analysis.estimatedListing;
  if (!value) {
    return (
      <div className="rounded-xl bg-secondary px-4 py-3 sm:px-5">
        <Eyebrow className="mb-2">{d.title}</Eyebrow>
        <p className="text-sm text-muted-foreground">{d.noGmp}</p>
      </div>
    );
  }

  const percent = parseEstListingPercent(value);
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 rounded-xl bg-secondary px-4 py-3 sm:px-5">
      <Eyebrow>{d.fromGmp}</Eyebrow>
      <p className={cn("font-mono text-xl font-medium tabular-nums sm:text-2xl", gainColor(percent))}>
        {signedListing(value)}
      </p>
    </div>
  );
}
