import { Metadata } from "next";
import { CalendarClock } from "lucide-react";
import { alternatesFor, openGraphBase, titleFor } from "@/lib/seo/share";
import { collectionJsonLd, JsonLd } from "@/lib/seo/json-ld";
import { setLocale, t } from "@/lib/i18n/server";
import { fill, LANG_TAG, localePath, plural, type Locale } from "@/lib/i18n/locales";
import { daysFromToday, formatIpoDate } from "@/lib/ipo/format";
import { shortName } from "@/lib/ipo/tools/shareholder-quota-eligibility";
import { getShareholderQuotaIpos, type BuyBeforeIpo, type QuotaIpo } from "@/lib/queries/shareholder-quota";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { EmptyState } from "@/components/ui/EmptyState";
import { listSummary } from "@/components/shareholder-quota/summary";
import { Hero } from "@/components/shareholder-quota/hero/Hero";
import { StageChips } from "@/components/shareholder-quota/stages/StageChips";
import { QuotaTable } from "@/components/shareholder-quota/stages/QuotaTable";
import { StageGroups, type Group } from "@/components/shareholder-quota/stages/StageGroups";
import { HowToApply } from "@/components/shareholder-quota/guide/HowToApply";
import { Faq } from "@/components/shareholder-quota/guide/Faq";

export const revalidate = 300;

const path = "/ipos/shareholder-quota";

type Params = { params: Promise<{ lang: string }> };

const pageTitle = () => fill(t().quota.meta.title, { year: new Date().getFullYear() });

/** The IPOs on the list, then the rule in one line: the page text and the JSON-LD. */
const listDescription = (ipos: QuotaIpo[], lang: Locale) => `${listSummary(ipos, t(), lang)} ${t().quota.hero.lede}`;

/** The snippet: the nearest last date to buy when one is set, else the count, three names and how many more there are. */
function metaDescription(ipos: QuotaIpo[], buyBefore: BuyBeforeIpo[], lang: Locale) {
  const d = t().quota.meta;
  if (ipos.length === 0) return t().quota.summary.none;
  const next = buyBefore.find((ipo) => ipo.lastBuyDate && !ipo.lastBuyClosed);
  if (next) {
    return fill(plural(d.descriptionDated, ipos.length), {
      parent: shortName(next.parents[0] ?? ""), ipo: shortName(next.name), date: formatIpoDate(next.lastBuyDate, true) ?? "",
    });
  }
  const firstThree = ipos.slice(0, 3).map((ipo) => shortName(ipo.name));
  const more = ipos.length > 3 ? [fill(d.more, { count: ipos.length - 3 })] : [];
  const names = new Intl.ListFormat(LANG_TAG[lang], { type: "conjunction" }).format([...firstThree, ...more]);
  return fill(plural(d.descriptionList, ipos.length), { year: new Date().getFullYear(), names });
}

/** The newest dated step on the list, e.g. "Latest change: Mahanadi Coalfields DRHP filed on 3 Dec". Only DRHP dates and rumour announcements are stored. */
function latestChange(ipos: QuotaIpo[], rumoured: QuotaIpo[]) {
  const d = t().quota;
  const steps = [
    ...ipos.map((ipo) => ({ ipo, stage: d.stages.filed, date: ipo.drhpDate })),
    ...rumoured.map((ipo) => ({ ipo, stage: d.stages.announced, date: ipo.announcedOn })),
  ].filter((step) => step.date && (daysFromToday(step.date) ?? 1) <= 0);
  const newest = steps.sort((a, b) => b.date!.localeCompare(a.date!))[0];
  return newest ? fill(d.latestChange, { ipo: shortName(newest.ipo.name), stage: newest.stage, date: formatIpoDate(newest.date) ?? "" }) : null;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const lang = setLocale((await params).lang);
  const { ipos, buyBefore } = await getShareholderQuotaIpos();
  const title = pageTitle();
  const description = metaDescription(ipos, buyBefore, lang);
  return {
    title: titleFor(title),
    description,
    alternates: alternatesFor(lang, path),
    openGraph: { ...openGraphBase(lang), title, description, url: localePath(lang, path) },
  };
}

/** /ipos/shareholder-quota: the title and the two-pools panel, the IPOs grouped by stage, how to apply, then the questions. */
export default async function ShareholderQuotaPage({ params }: Params) {
  const lang = setLocale((await params).lang);
  const { common: c, quota: d } = t();
  const { ipos, buyBefore, approved, filed, rumoured, closed, listed, checkedAt } = await getShareholderQuotaIpos();
  const stages: Group[] = [
    { id: "buy", ipos: buyBefore }, { id: "approved", ipos: approved }, { id: "filed", ipos: filed },
    { id: "rumoured", ipos: rumoured }, { id: "closed", ipos: closed }, { id: "listed", ipos: listed },
  ];
  const shown = stages.filter((stage) => stage.ipos.length > 0);
  const listJsonLd = collectionJsonLd({
    lang,
    path,
    name: pageTitle(),
    description: listDescription(ipos, lang),
    items: ipos.map((ipo) => ({ name: `${ipo.name} IPO`, href: ipo.slug ? `/analysis/${ipo.slug}` : path })),
  });

  return (
    <div className="app-container pt-24 sm:pt-28">
      <JsonLd data={{ ...listJsonLd, ...(checkedAt && { dateModified: checkedAt }) }} />
      <Breadcrumbs crumbs={[{ name: c.nav.home, href: "/" }, { name: c.nav.ipos, href: "/ipos" }, { name: c.nav.quota, href: path }]} />

      <div className="mt-5">
        <Hero checkedAt={checkedAt} latestChange={latestChange(ipos, rumoured)}>
          {shown.length > 0 && <StageChips groups={shown} />}
        </Hero>
      </div>
      {/* Full width under the hero band: inside the title column it would stretch the ink panel beside it. */}
      {shown.length > 0 && <div className="mt-8"><QuotaTable groups={shown} /></div>}

      <div className="mt-10">
        {shown.length > 0 ? <StageGroups groups={shown} /> : <EmptyState icon={CalendarClock} title={d.sections.nothingYet} hint={d.sections.empty} />}
      </div>
      <p className="mt-8 max-w-[75ch] text-xs text-pretty text-muted-foreground">{d.disclaimer}</p>

      <div className="mt-14 grid gap-y-14 border-t border-border pt-12">
        <HowToApply />
        <Faq />
      </div>
    </div>
  );
}
