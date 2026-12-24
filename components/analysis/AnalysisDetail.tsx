import type { IpoComprehensiveAnalysis } from "@/types/ipo-comprehensive-analysis";
import type { Blog, Ipo } from "@/types/ipo";
import { t } from "@/lib/i18n/server";
import { fill } from "@/lib/i18n/locales";
import { getSectionTabs, getShareFacts } from "./analysis-facts";
import { FinancialsSection } from "@/components/analysis/sections/financials/FinancialsSection";
import { FlexibilitySection } from "@/components/analysis/sections/FlexibilitySection";
import { OverviewSection } from "@/components/analysis/overview/OverviewSection";
import { PerformanceSection } from "@/components/analysis/sections/PerformanceSection";
import { RiskSection } from "@/components/analysis/sections/RiskSection";
import { GmpQuestions } from "@/components/analysis/questions/GmpQuestions";
import { StickyHeader } from "@/components/analysis/header/StickyHeader";
import { TimingSection } from "@/components/analysis/sections/TimingSection";
import { Disclaimer } from "@/components/ui/Disclaimer";
import { shortName } from "@/lib/ipo/tools/shareholder-quota-eligibility";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { IpoArticleLinks } from "@/components/blog/IpoArticleLinks";

type Props = { analysis: IpoComprehensiveAnalysis; ipo: Ipo; articles: Blog[]; otherIpos: { slug: string; name: string }[] };

/** One IPO's full analysis: the sticky header and tabs, the breadcrumb, each scored section in order, the GMP questions, the IPO's articles, then links to other IPOs. */
export function AnalysisDetail({ analysis, ipo, articles, otherIpos }: Props) {
  const d = t();
  const name = `${shortName(analysis.company_name)} IPO`;
  return (
    <div className="min-h-screen pt-16">
      <StickyHeader
        companyName={analysis.company_name}
        logoUrl={ipo.image_url}
        tabs={getSectionTabs(analysis, d.analysis.sections)}
        shareFacts={getShareFacts(analysis, ipo)}
      />

      <div className="app-container pt-6">
        <Breadcrumbs crumbs={[{ name: d.common.nav.home, href: "/" }, { name: d.common.nav.ipos, href: "/ipos" }, { name, href: `/analysis/${ipo.slug}` }]} />
      </div>

      <div className="app-container space-y-16 pt-6 pb-10 sm:space-y-24 sm:pb-14">
        <OverviewSection analysis={analysis} ipo={ipo} />
        {analysis.time && <TimingSection analysis={analysis} />}
        {analysis.fundamentals && <FinancialsSection analysis={analysis} ipo={ipo} />}
        {analysis.risk_meter && <RiskSection risk={analysis.risk_meter} />}
        {analysis.performance && <PerformanceSection performance={analysis.performance} />}
        {analysis.flexibility && <FlexibilitySection flexibility={analysis.flexibility} />}
        <GmpQuestions analysis={analysis} ipo={ipo} />
        <div className="grid items-start gap-4 lg:grid-cols-2">
          <IpoArticleLinks title={fill(d.analysis.latestOn, { name })} blogs={articles} />
          <IpoArticleLinks title={d.analysis.otherIpos} blogs={[]} leads={otherIpos.map((other) => ({ href: `/analysis/${other.slug}`, label: `${other.name} IPO` }))} />
        </div>

        <Disclaimer className="border-t border-border pt-6 text-pretty" />
      </div>
    </div>
  );
}
