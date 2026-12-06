import { Metadata } from "next";
import { CalendarClock } from "lucide-react";
import { toolMetadata } from "@/lib/seo/share";
import { collectionJsonLd, JsonLd } from "@/lib/seo/json-ld";
import { setLocale, t } from "@/lib/i18n/server";
import { DEFAULT_AMOUNT, defaultIndex, lotIpos } from "@/lib/ipo/tools/ipo-lot-calculator";
import { getIpoBuckets } from "@/lib/queries/ipos";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { TOOL_PATH } from "@/components/layout/nav-links";
import { EmptyState } from "@/components/ui/EmptyState";
import { Disclaimer } from "@/components/ui/Disclaimer";
import { OtherTools } from "@/components/tools/OtherTools";
import { ToolFaq } from "@/components/tools/ToolFaq";
import { ToolHeader } from "@/components/tools/ToolHeader";
import { HowItsCounted } from "@/components/tools/ipo-lot-calculator/HowItsCounted";
import { LotCalculator } from "@/components/tools/ipo-lot-calculator/LotCalculator";
import { LotTable } from "@/components/tools/ipo-lot-calculator/LotTable";

export const revalidate = 300;

const path = TOOL_PATH.lotCalculator;

type Params = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const lang = setLocale((await params).lang);
  const { title, description } = t().toolLotCalculator.meta;
  return toolMetadata(lang, path, title, description);
}

/** /tools/ipo-lot-calculator: the calculator filled in with today's soonest-closing IPO, every IPO's lot table, the formula and the questions. */
export default async function LotCalculatorPage({ params }: Params) {
  const lang = setLocale((await params).lang);
  const { common: c, tools, toolLotCalculator: d } = t();
  const ipos = lotIpos(await getIpoBuckets());
  const initial = defaultIndex(ipos, DEFAULT_AMOUNT);
  const updatedAt = new Date().toISOString();
  const toolJsonLd = collectionJsonLd({
    lang,
    path,
    name: d.table.title,
    description: d.meta.description,
    items: ipos.map((ipo) => ({ name: `${ipo.name} IPO`, href: ipo.analysis && ipo.slug ? `/analysis/${ipo.slug}` : path })),
  });

  return (
    <div className="app-container pt-24 sm:pt-28">
      {ipos.length > 0 && <JsonLd data={{ ...toolJsonLd, dateModified: updatedAt }} />}
      <Breadcrumbs crumbs={[{ name: c.nav.home, href: "/" }, { name: c.nav.tools, href: "/tools" }, { name: tools.cards.lotCalculator.name, href: path }]} />
      <ToolHeader title={d.hero.title} lede={d.hero.lede} updatedLabel={d.updated} updatedAt={updatedAt} />

      <div className="mt-8">
        {ipos.length > 0 ? (
          <LotCalculator ipos={ipos} initial={initial} />
        ) : (
          <EmptyState icon={CalendarClock} title={d.noData.title} hint={d.noData.hint} />
        )}
      </div>

      {ipos.length > 0 && (
        <div className="mt-14 grid gap-y-14 border-t border-border pt-12">
          <LotTable ipos={ipos} />
          <HowItsCounted example={ipos[initial]} />
        </div>
      )}
      <ToolFaq id="lot-faq-title" title={d.faq.title} items={d.faq.items} className="mt-14" />
      <OtherTools id="lot-more-title" title={d.more} current={path} />
      <Disclaimer className="mt-10 max-w-[75ch] text-pretty" />
    </div>
  );
}
