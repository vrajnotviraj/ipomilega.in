import { Metadata } from "next";
import { CalendarClock, ShieldCheck } from "lucide-react";
import { toolMetadata } from "@/lib/seo/share";
import { collectionJsonLd, JsonLd } from "@/lib/seo/json-ld";
import { setLocale, t } from "@/lib/i18n/server";
import { fill, type Locale } from "@/lib/i18n/locales";
import { formatIpoDate } from "@/lib/ipo/format";
import { allotmentGroups, allotmentSummary, exampleRow, GROUPS, type Group, type StatusRow } from "@/lib/ipo/tools/ipo-allotment-status";
import { getIpoBuckets } from "@/lib/queries/ipos";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { TOOL_PATH } from "@/components/layout/nav-links";
import { ProgressLink } from "@/components/progress/ProgressLink";
import { Disclaimer } from "@/components/ui/Disclaimer";
import { EmptyState } from "@/components/ui/EmptyState";
import { OtherTools } from "@/components/tools/OtherTools";
import { ToolFaq } from "@/components/tools/ToolFaq";
import { ToolHeader } from "@/components/tools/ToolHeader";
import { HowItWorks } from "@/components/tools/ipo-allotment-status/HowItWorks";
import { StatusSearch } from "@/components/tools/ipo-allotment-status/StatusSearch";
import { GroupHeading, StatusHead, StatusTableRow } from "@/components/tools/ipo-allotment-status/StatusTable";

export const revalidate = 300;

const path = TOOL_PATH.allotmentStatus;

type Params = { params: Promise<{ lang: string }> };
type Groups = Record<Group, StatusRow[]>;

/** Grouped by today's date in India, so computed per render outside the cached read. */
const load = async () => allotmentGroups(await getIpoBuckets());

/** With allotments today the title names them and the day; otherwise the plain title. */
function pageTitle(groups: Groups) {
  const d = t().toolAllotmentStatus.meta;
  const today = groups.today;
  if (today.length === 0) return d.title;
  return fill(d.titleToday, {
    date: formatIpoDate(today[0].ipo.ipo_dates?.basis_of_allotment) ?? "",
    names: today.slice(0, 3).map((row) => row.name).join(", "),
  });
}

/** "Allotment today: X. Tomorrow: Y, Z." from the data, then what the page does. */
function pageDescription(groups: Groups) {
  const d = t().toolAllotmentStatus.meta;
  const { today, tomorrow, next } = allotmentSummary(groups);
  const nextDate = next && formatIpoDate(next.ipo.ipo_dates?.basis_of_allotment);
  return [
    today.length > 0 && fill(d.summaryToday, { names: today.join(", ") }),
    tomorrow.length > 0 && fill(d.summaryTomorrow, { names: tomorrow.join(", ") }),
    next && nextDate && fill(d.summaryNext, { name: next.name, date: nextDate }),
    d.description,
  ].filter(Boolean).join(" ");
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const lang = setLocale((await params).lang);
  const groups = await load();
  return toolMetadata(lang, path, pageTitle(groups), pageDescription(groups));
}

const toolJsonLd = (lang: Locale, groups: Groups) =>
  collectionJsonLd({
    lang,
    path,
    name: pageTitle(groups),
    description: pageDescription(groups),
    items: GROUPS.flatMap((group) => groups[group]).map((row) => ({ name: `${row.name} IPO`, href: row.slug ? `/analysis/${row.slug}` : `${path}#${row.id}` })),
  });

/** /tools/ipo-allotment-status: closed and just-listed IPOs by allotment day, with the exchange checks, then how it works and the questions. */
export default async function AllotmentStatusPage({ params }: Params) {
  const lang = setLocale((await params).lang);
  const { common: c, tools, toolAllotmentStatus: d } = t();
  const groups = await load();
  const updatedAt = new Date().toISOString();
  const shown = GROUPS.filter((group) => groups[group].length > 0);

  return (
    <div className="app-container pt-24 sm:pt-28">
      <JsonLd data={{ ...toolJsonLd(lang, groups), dateModified: updatedAt }} />
      <Breadcrumbs crumbs={[{ name: c.nav.home, href: "/" }, { name: c.nav.tools, href: "/tools" }, { name: tools.cards.allotmentStatus.name, href: path }]} />
      <ToolHeader title={d.hero.title} lede={d.hero.lede} updatedLabel={d.updated} updatedAt={updatedAt}>
        <p className="mt-4 flex max-w-[60ch] items-start gap-2 text-sm text-pretty text-foreground">
          <ShieldCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-score-good" strokeWidth={2} />
          {d.trust}
        </p>
      </ToolHeader>

      <div className="mt-8">
        {shown.length === 0 ? (
          <>
            <EmptyState icon={CalendarClock} title={d.empty.title} hint={d.empty.hint} />
            <ProgressLink href="/ipos" className="underline-grow mt-3 inline-block text-sm font-medium text-primary">{c.nav.ipos}</ProgressLink>
          </>
        ) : (
          <StatusSearch
            head={<StatusHead />}
            groups={shown.map((group) => ({
              id: group,
              heading: <GroupHeading group={group} count={groups[group].length} />,
              rows: groups[group].map((row) => ({ name: row.name, row: <StatusTableRow key={row.id} row={row} group={group} lang={lang} /> })),
            }))}
          />
        )}
      </div>

      <HowItWorks example={exampleRow(groups)} lang={lang} />
      <ToolFaq id="faq-title" title={d.faq.title} items={d.faq.items} />
      <OtherTools id="more-title" title={d.more} current={path} />
      <Disclaimer className="mt-8 max-w-[75ch] text-pretty" />
    </div>
  );
}
