import type { IpoComprehensiveAnalysis } from "@/types/ipo-comprehensive-analysis";
import type { Ipo } from "@/types/ipo";
import { getUseOfProceeds } from "@/lib/ipo/format";
import { t } from "@/lib/i18n/server";
import { getQuotaSplit, nonBlank } from "@/components/analysis/analysis-facts";
import { ProspectusPanel } from "@/components/analysis/overview/prospectus/ProspectusPanel";
import { ScoreBreakdown } from "@/components/analysis/overview/company/ScoreBreakdown";
import { StrengthsAndConcerns } from "@/components/analysis/overview/company/StrengthsAndConcerns";
import { SubscriptionSection } from "@/components/analysis/overview/subscription/SubscriptionSection";
import { SummaryPanel } from "@/components/analysis/overview/summary/SummaryPanel";
import { TrapChecks } from "@/components/analysis/overview/company/TrapChecks";
import { WhereTheMoneyGoes } from "@/components/analysis/overview/company/WhereTheMoneyGoes";
import { WhoGetsShares } from "@/components/analysis/overview/shares/WhoGetsShares";
import { ToolLinks } from "@/components/analysis/overview/ToolLinks";
import { ShareholderQuotaCard } from "@/components/analysis/overview/shares/ShareholderQuotaCard";
import { ListingSection } from "@/components/analysis/overview/ListingSection";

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
