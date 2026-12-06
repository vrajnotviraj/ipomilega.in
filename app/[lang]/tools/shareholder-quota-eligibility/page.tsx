import { Metadata } from "next";
import { CalendarClock } from "lucide-react";
import { toolMetadata } from "@/lib/seo/share";
import { collectionJsonLd, JsonLd } from "@/lib/seo/json-ld";
import { setLocale, t } from "@/lib/i18n/server";
import { fill } from "@/lib/i18n/locales";
import { ALLOTMENT_CATEGORIES, getAllotmentRatio } from "@/lib/ipo/format";
import { chanceOf, eitherOf } from "@/lib/ipo/tools/ipo-allotment-chances";
import { parentByIpoSlug, parentGroups } from "@/lib/ipo/tools/shareholder-quota-eligibility";
import { getIpoBuckets } from "@/lib/queries/ipos";
import { getShareholderQuotaIpos } from "@/lib/queries/shareholder-quota";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { TOOL_PATH } from "@/components/layout/nav-links";
import { Disclaimer } from "@/components/ui/Disclaimer";
import { EmptyState } from "@/components/ui/EmptyState";
import { OtherTools } from "@/components/tools/OtherTools";
import { ToolFaq } from "@/components/tools/ToolFaq";
import { ToolHeader } from "@/components/tools/ToolHeader";
import { DeadlineTable } from "@/components/tools/shareholder-quota-eligibility/DeadlineTable";
import type { Odds } from "@/components/tools/shareholder-quota-eligibility/IpoVerdict";
import { ParentChips } from "@/components/tools/shareholder-quota-eligibility/ParentChips";
import { ParentFocus } from "@/components/tools/shareholder-quota-eligibility/ParentFocus";
import { ParentSection } from "@/components/tools/shareholder-quota-eligibility/ParentSection";
import { RuleSteps } from "@/components/tools/shareholder-quota-eligibility/RuleSteps";

export const revalidate = 300;

const path = TOOL_PATH.shareholderQuotaEligibility;

type Params = { params: Promise<{ lang: string }> };

const RETAIL = ALLOTMENT_CATEGORIES.find((cat) => cat.key === "retail")!;
const SHAREHOLDER = ALLOTMENT_CATEGORIES.find((cat) => cat.key === "shareholder")!;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const lang = setLocale((await params).lang);
  const { title, description } = t().toolShareholderQuotaEligibility.meta;
  return toolMetadata(lang, path, title, description);
}

/** Shareholder and retail odds for each open IPO the exchange reports a shareholder subscription for, by slug. */
async function openOdds(): Promise<Record<string, Odds>> {
  const { live } = await getIpoBuckets();
  return Object.fromEntries(
    live.flatMap((row) => {
      const sh = chanceOf(getAllotmentRatio(row.ipo, SHAREHOLDER).lottery);
      if (!row.ipo.slug || sh === null) return [];
      const rt = chanceOf(getAllotmentRatio(row.ipo, RETAIL).lottery);
      return [[row.ipo.slug, { shareholder: sh, retail: rt, both: rt !== null ? eitherOf(sh, rt) : null }]];
    })
  );
}

/**
 * /tools/shareholder-quota-eligibility: every parent to hold for a quota IPO, soonest last day to buy first. All of it is
 * server-rendered; ?parent= and ?ipo= only scroll to a section in the browser, so the canonical stays the bare URL.
 */
export default async function ShareholderQuotaEligibilityPage({ params }: Params) {
  const lang = setLocale((await params).lang);
  const { common: c, tools, toolShareholderQuotaEligibility: d } = t();
  const [quota, odds] = await Promise.all([getShareholderQuotaIpos(), openOdds()]);
  const groups = parentGroups(quota);
  const toolJsonLd = collectionJsonLd({
    lang,
    path,
    name: d.hero.title,
    description: d.meta.description,
    items: groups.map((group) => ({ name: fill(d.section.heading, { parent: group.name, ipos: group.entries.map((e) => e.name).join(", ") }), href: `${path}#${group.slug}` })),
  });

  return (
    <div className="app-container pt-24 sm:pt-28">
      <JsonLd data={{ ...toolJsonLd, ...(quota.checkedAt && { dateModified: quota.checkedAt }) }} />
      <ParentFocus ipoParents={parentByIpoSlug(groups)} />
      <Breadcrumbs crumbs={[{ name: c.nav.home, href: "/" }, { name: c.nav.tools, href: "/tools" }, { name: tools.cards.shareholderQuotaEligibility.name, href: path }]} />
      <ToolHeader title={d.hero.title} lede={d.hero.lede} updatedLabel={d.updated} updatedAt={quota.checkedAt} />

      {groups.length === 0 ? (
        <div className="mt-8">
          <EmptyState icon={CalendarClock} title={d.empty.title} hint={d.empty.hint} />
        </div>
      ) : (
        <>
          <ParentChips groups={groups} />
          <div className="mt-6">
            <DeadlineTable groups={groups} />
          </div>
          <div className="mt-8 grid gap-4">
            {groups.map((group) => (
              <ParentSection key={group.slug} group={group} odds={odds} />
            ))}
          </div>
        </>
      )}

      <RuleSteps />
      <ToolFaq id="faq-title" title={d.faq.title} items={d.faq.items} />
      <OtherTools id="links-title" title={d.links.title} current={path} extra={[{ href: "/tools", label: d.links.tools }]} />

      <p className="mt-10 max-w-[75ch] text-xs text-pretty text-muted-foreground">{d.disclaimer}</p>
      <Disclaimer className="mt-2 max-w-[75ch] text-pretty" />
    </div>
  );
}
