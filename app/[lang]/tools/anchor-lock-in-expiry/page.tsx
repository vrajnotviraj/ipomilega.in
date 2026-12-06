import { Metadata } from "next";
import { CalendarClock } from "lucide-react";
import { toolMetadata } from "@/lib/seo/share";
import { collectionJsonLd, JsonLd } from "@/lib/seo/json-ld";
import { setLocale, t } from "@/lib/i18n/server";
import { fill, LANG_TAG, type Locale } from "@/lib/i18n/locales";
import { dayNumberInIndia } from "@/lib/ipo/format";
import { byEndDay, dayLabel, isoOfDay, lockInDays, lockInExpiries, type Expiry } from "@/lib/ipo/tools/anchor-lock-in-expiry";
import { getIpoBuckets } from "@/lib/queries/ipos";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { TOOL_PATH } from "@/components/layout/nav-links";
import { ProgressLink } from "@/components/progress/ProgressLink";
import { Disclaimer } from "@/components/ui/Disclaimer";
import { EmptyState } from "@/components/ui/EmptyState";
import { OtherTools } from "@/components/tools/OtherTools";
import { ToolFaq } from "@/components/tools/ToolFaq";
import { ToolHeader } from "@/components/tools/ToolHeader";
import { Explainer, FigureCard } from "@/components/tools/Explainer";
import { DayChips } from "@/components/tools/anchor-lock-in-expiry/DayChips";
import { ExpiryTable } from "@/components/tools/anchor-lock-in-expiry/ExpiryTable";

export const revalidate = 300;

const path = TOOL_PATH.anchorLockInExpiry;

type Params = { params: Promise<{ lang: string }> };

/** Expiries depend on today's date in India, so they are worked out per render outside the cached read. */
const load = async () => lockInExpiries(await getIpoBuckets());

const upcomingOf = (list: Expiry[], today: number) => list.filter((item) => item.endDay >= today);

/** The title names this month in the reader's language: "December 2026". */
function pageTitle(lang: Locale) {
  const month = new Date().toLocaleDateString(LANG_TAG[lang], { month: "long", year: "numeric", timeZone: "Asia/Kolkata" });
  return fill(t().toolAnchorLockInExpiry.meta.title, { month });
}

/** "Next: X, 30-day lock-in ends Mon 14 Dec." from the data, then what the page does. */
function pageDescription(list: Expiry[], lang: Locale) {
  const d = t().toolAnchorLockInExpiry;
  const next = upcomingOf(list, dayNumberInIndia(new Date()))[0];
  return [
    next && fill(d.meta.next, { name: next.name, lock: d.lockShort[next.lock], date: dayLabel(next.endDay, LANG_TAG[lang]) }),
    d.meta.description,
  ].filter(Boolean).join(" ");
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const lang = setLocale((await params).lang);
  const list = await load();
  return toolMetadata(lang, path, pageTitle(lang), pageDescription(list, lang));
}

/** /tools/anchor-lock-in-expiry: every mainboard IPO's 30-day and 90-day anchor lock-in end, soonest first, from a week ago onward. */
export default async function AnchorLockInExpiryPage({ params }: Params) {
  const lang = setLocale((await params).lang);
  const { common: c, tools, ipo: ipoWords, toolAnchorLockInExpiry: d } = t();
  const list = await load();
  const today = dayNumberInIndia(new Date());
  const tag = LANG_TAG[lang];
  const updatedAt = new Date().toISOString();
  const upcoming = upcomingOf(list, today);
  const next = upcoming[0];
  // Both halves of the next IPO's lock-in, for the worked example.
  const example = next && lockInDays(next.ipo.ipo_dates?.basis_of_allotment);
  const day = (n: number) => dayLabel(n, tag, true);
  const toolJsonLd = collectionJsonLd({
    lang,
    path,
    name: pageTitle(lang),
    description: pageDescription(list, lang),
    items: upcoming.map((item) => ({
      name: `${fill(d.calendar.title, { name: item.name, lock: d.lockShort[item.lock] })} ${day(item.endDay)}`,
      href: item.slug ? `/analysis/${item.slug}` : `${path}#day-${isoOfDay(item.endDay)}`,
    })),
  });

  return (
    <div className="app-container pt-24 sm:pt-28">
      <JsonLd data={{ ...toolJsonLd, dateModified: updatedAt }} />
      <Breadcrumbs crumbs={[{ name: c.nav.home, href: "/" }, { name: c.nav.tools, href: "/tools" }, { name: tools.cards.anchorLockInExpiry.name, href: path }]} />
      <ToolHeader title={d.hero.title} lede={d.hero.lede} updatedLabel={d.updated} updatedAt={updatedAt} />

      {list.length === 0 ? (
        <div className="mt-8">
          <EmptyState icon={CalendarClock} title={d.empty.title} hint={d.empty.hint} />
          <ProgressLink href="/ipos" className="underline-grow mt-3 inline-block text-sm font-medium text-primary">{d.links.ipos}</ProgressLink>
        </div>
      ) : (
        <>
          <DayChips days={byEndDay(upcoming).slice(0, 8)} today={today} tag={tag} />
          <p className="mt-4 max-w-[65ch] text-sm text-pretty text-muted-foreground">{d.guard}</p>
          <div className="mt-4">
            <ExpiryTable list={list} today={today} lang={lang} />
          </div>
        </>
      )}

      <Explainer
        id="rule-title"
        title={d.rule.title}
        className="mt-12 border-t border-border pt-10"
        aside={example && (
          <FigureCard
            label={d.rule.title}
            title={next.name}
            rows={[
              { label: ipoWords.lifecycle.allot.name, value: day(example[0].allotDay) },
              ...example.map((half) => ({
                label: d.lock[half.lock],
                value: <>{day(half.endDay)}<span className="block font-sans text-xs font-normal text-muted-foreground">{d.table.sell} <span className="font-mono tabular-nums">{day(half.tradeDay)}</span></span></>,
              })),
            ]}
          />
        )}
      >
        <div className="mt-3 grid gap-2 text-pretty text-foreground">
          {d.rule.lines.map((line) => <p key={line}>{line}</p>)}
          {example && (
            <p className="text-muted-foreground">
              {fill(d.rule.example, {
                name: next.name,
                allot: day(example[0].allotDay),
                end30: day(example[0].endDay),
                sell30: day(example[0].tradeDay),
                end90: day(example[1].endDay),
                sell90: day(example[1].tradeDay),
              })}
            </p>
          )}
          <p className="text-sm text-muted-foreground">{d.rule.source}</p>
        </div>
      </Explainer>

      <ToolFaq id="faq-title" title={d.faq.title} items={d.faq.items} />
      <OtherTools id="links-title" title={d.links.title} current={path} extra={[{ href: "/ipos", label: d.links.ipos }, { href: "/tools", label: d.links.tools }]} />
      <Disclaimer className="mt-10 max-w-[75ch] text-pretty" />
    </div>
  );
}
