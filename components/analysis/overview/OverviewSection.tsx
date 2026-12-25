import type { IpoComprehensiveAnalysis } from "@/types/ipo-comprehensive-analysis";
import type { Ipo } from "@/types/ipo";
import { getUseOfProceeds, parseGainValue } from "@/lib/ipo/format";
import { t } from "@/lib/i18n/server";
import { AllotmentOddsTiles } from "@/components/ipo-shared/AllotmentOddsTiles";
import { getQuotaSplit, hasAllotmentOdds, nonBlank } from "@/components/analysis/analysis-facts";
import { ProspectusPanel } from "@/components/analysis/overview/prospectus/ProspectusPanel";
import { ScoreBreakdown } from "@/components/analysis/overview/company/ScoreBreakdown";
import { StrengthsAndConcerns } from "@/components/analysis/overview/company/StrengthsAndConcerns";
import { SubscriptionByCategory } from "@/components/analysis/overview/shares/SubscriptionByCategory";
import { SummaryPanel } from "@/components/analysis/overview/summary/SummaryPanel";
import { TrapChecks } from "@/components/analysis/overview/company/TrapChecks";
import { WhereTheMoneyGoes } from "@/components/analysis/overview/company/WhereTheMoneyGoes";
import { WhoGetsShares } from "@/components/analysis/overview/shares/WhoGetsShares";
import { ToolLinks } from "@/components/analysis/overview/ToolLinks";
import { ShareholderQuotaCard } from "@/components/analysis/overview/shares/ShareholderQuotaCard";
import { ListingSection, SIGNAL_HEADING, SubscriptionDayWise, SubscriptionLead } from "@/components/analysis/overview/SignalSections";
import { fill } from "@/lib/i18n/locales";

/** The top of the page: summary and dates, the listing once listed, subscription and odds, where the money goes, the checks on the company, what the prospectus says, the score breakdown, strengths and concerns, and who gets shares. */
export function OverviewSection({ analysis, ipo }: { analysis: IpoComprehensiveAnalysis; ipo: Ipo }) {
  const applicationRows = analysis.investorSplit?.filter((row) => row.application.toLowerCase() !== "application") ?? [];
  const proceeds = getUseOfProceeds(ipo);
  const d = t().analysis;

  return (
    <section id="overview" className="space-y-6 sm:space-y-8">
      <SummaryPanel analysis={analysis} ipo={ipo} />

      <ListingSection ipo={ipo} name={analysis.company_name} />
      <SubscriptionSection ipo={ipo} name={analysis.company_name} />
      <ToolLinks analysis={analysis} ipo={ipo} />
      <ShareholderQuotaCard name={analysis.company_name} ipo={ipo} />
      {proceeds && <WhereTheMoneyGoes proceeds={proceeds} />}
      <TrapChecks analysis={analysis} ipo={ipo} />
      <ProspectusPanel facts={ipo.prospectus_facts} />

      {/* Owns the h3 titles of the blocks below. */}
      <h2 className="sr-only">{d.sections.overview}</h2>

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

/** Total subscription, allotment odds, then the category bars beside the day-wise table. Nothing before bids come in. */
function SubscriptionSection({ ipo, name }: { ipo: Ipo; name: string }) {
  const d = t().analysis;
  const hasOdds = hasAllotmentOdds(ipo);
  if (!hasOdds && parseGainValue(ipo.total_sr) === null) return null;

  return (
    <section id="subscription" aria-labelledby="subscription-title" className="space-y-4 pt-4">
      <h2 id="subscription-title" className={SIGNAL_HEADING}>{fill(d.signals.subscriptionTitle, { name })}</h2>
      <SubscriptionLead ipo={ipo} name={name} />
      {hasOdds && (
        <AllotmentOddsTiles ipo={ipo} companyName={name} format="ratio" variant="card" heading={fill(d.odds.heading, { name })} caption={d.odds.caption} />
      )}
      {/* One column each for whichever of the two has data. */}
      <div className="grid grid-cols-1 items-start gap-4 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none">
        <SubscriptionByCategory ipo={ipo} />
        <SubscriptionDayWise ipo={ipo} name={name} />
      </div>
    </section>
  );
}
