import { Metadata } from "next";
import { Calculator } from "lucide-react";
import { toolMetadata } from "@/lib/seo/share";
import { collectionJsonLd, JsonLd } from "@/lib/seo/json-ld";
import { setLocale, t } from "@/lib/i18n/server";
import { fill } from "@/lib/i18n/locales";
import { newestTimestamp } from "@/lib/ipo/format";
import { profitRowsOf } from "@/lib/ipo/tools/ipo-profit-calculator";
import { getIpoBuckets } from "@/lib/queries/ipos";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { TOOL_PATH } from "@/components/layout/nav-links";
import { Disclaimer } from "@/components/ui/Disclaimer";
import { EmptyState } from "@/components/ui/EmptyState";
import { OtherTools } from "@/components/tools/OtherTools";
import { ToolFaq } from "@/components/tools/ToolFaq";
import { ToolHeader } from "@/components/tools/ToolHeader";
import { TOOL_H2 } from "@/components/tools/styles";
import { Example } from "@/components/tools/ipo-profit-calculator/Example";
import { ProfitCalculator } from "@/components/tools/ipo-profit-calculator/ProfitCalculator";
import { ProfitTable } from "@/components/tools/ipo-profit-calculator/ProfitTable";
import { RatesTables } from "@/components/tools/ipo-profit-calculator/RatesTables";

export const revalidate = 300;

const path = TOOL_PATH.profitCalculator;

type Params = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const lang = setLocale((await params).lang);
  const { title, description } = t().toolProfitCalculator.meta;
  return toolMetadata(lang, path, title, description);
}

/** /tools/ipo-profit-calculator: the calculator on today's IPOs, a worked example, the IPO table, the rates, then the questions. */
export default async function ProfitCalculatorPage({ params }: Params) {
  const lang = setLocale((await params).lang);
  const { common: c, tools, toolProfitCalculator: d } = t();
  const rows = profitRowsOf(await getIpoBuckets());
  const updatedAt = newestTimestamp(rows.map((row) => row.gmpAt));
  const analysed = rows.filter((row) => row.hasAnalysis && row.slug).slice(0, 4);
  const toolJsonLd = collectionJsonLd({
    lang,
    path,
    name: d.table.title,
    description: d.table.caption,
    items: rows.map((row) => ({ name: `${row.name} IPO`, href: row.hasAnalysis && row.slug ? `/analysis/${row.slug}` : path })),
  });

  return (
    <div className="app-container pt-24 sm:pt-28">
      {rows.length > 0 && <JsonLd data={{ ...toolJsonLd, ...(updatedAt && { dateModified: updatedAt }) }} />}
      <Breadcrumbs crumbs={[{ name: c.nav.home, href: "/" }, { name: c.nav.tools, href: "/tools" }, { name: tools.cards.profitCalculator.name, href: path }]} />
      <ToolHeader title={d.hero.title} lede={d.hero.lede} updatedLabel={d.updated} updatedAt={updatedAt} />

      <div className="mt-10">
        <ProfitCalculator rows={rows} />
      </div>

      <Example row={rows.find((row) => row.source === "listing")} />

      <section aria-labelledby="pc-table" className="mt-14">
        <h2 id="pc-table" className={TOOL_H2}>{d.table.title}</h2>
        {rows.length === 0 ? <EmptyState icon={Calculator} title={d.table.emptyTitle} hint={d.table.emptyHint} /> : <ProfitTable rows={rows} />}
      </section>

      <RatesTables />
      <ToolFaq id="pc-faq" title={d.faq.title} items={d.faq.items} className="mt-14 border-t border-border pt-12" />
      <OtherTools
        id="pc-links"
        title={d.links.title}
        current={path}
        extra={analysed.map((row) => ({ href: `/analysis/${row.slug}`, label: fill(d.links.analysis, { name: row.name }) }))}
        className="mt-12"
      />

      <p className="mt-10 max-w-[75ch] text-xs text-pretty text-muted-foreground">{d.note}</p>
      <Disclaimer className="mt-2 max-w-[75ch] text-pretty" />
    </div>
  );
}
