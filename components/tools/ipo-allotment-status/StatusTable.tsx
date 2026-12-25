import { ArrowUpRight, BellPlus, Share2 } from "lucide-react";
import { t } from "@/lib/i18n/server";
import { fill, LANG_TAG, localePath, type Locale } from "@/lib/i18n/locales";
import { SITE_URL } from "@/lib/seo/share";
import { cn } from "@/lib/utils";
import { CHECK_URLS, parseIpoDate } from "@/lib/ipo/format";
import { isoDay, weekdayDate, type Group, type StatusRow } from "@/lib/ipo/tools/ipo-allotment-status";
import { reminderEvent } from "@/lib/ipo/calendar/events";
import { googleCalendarUrl } from "@/lib/ipo/calendar/google";
import { afterCloseSteps } from "@/components/ipo-shared/lifecycle/lifecycle";
import { LifecycleTrack } from "@/components/ipo-shared/lifecycle/LifecycleTrack";
import { ProgressLink } from "@/components/progress/ProgressLink";
import { TOOL_PATH } from "@/components/layout/nav-links";
import { TOOL_H2 } from "@/components/tools/styles";

/** A date as "Thu, 10 Dec" in a <time>, or the "not announced" words. */
function Day({ raw, lang }: { raw: string | undefined; lang: Locale }) {
  const iso = isoDay(raw);
  if (!iso) return <span className="text-muted-foreground">{t().common.tba}</span>;
  return <time dateTime={iso} className="font-mono tabular-nums">{weekdayDate(raw, LANG_TAG[lang])}</time>;
}

/** A group's h2 with its count, then the hint that says what the group means. */
export function GroupHeading({ group, count }: { group: Group; count: number }) {
  const d = t().toolAllotmentStatus.groups[group];
  return (
    <>
      <h2 id={`group-${group}`} className={TOOL_H2}>
        {d.title} <span className="font-mono text-base font-medium tabular-nums text-muted-foreground">{count}</span>
      </h2>
      <p className="mt-1 max-w-[65ch] text-sm text-pretty text-muted-foreground">{d.hint}</p>
    </>
  );
}

/** The table header, hidden visually below lg, where each card shows the track instead of the date columns. */
export function StatusHead() {
  const c = t().toolAllotmentStatus.cols;
  return (
    <thead className="max-lg:sr-only">
      <tr className="text-xs text-muted-foreground">
        {[c.ipo, c.allotment, c.refund, c.listing, c.check].map((label) => (
          <th key={label} scope="col" className="pb-2 pr-4 font-medium">{label}</th>
        ))}
      </tr>
    </thead>
  );
}

/** Where the allotment stands: today, out, not announced, tomorrow, or in N days. */
function stateLabel(group: Group, days: number | null) {
  const d = t().toolAllotmentStatus.state;
  if (group === "today") return d.today;
  if (group === "recent") return d.out;
  if (days === null) return d.tba;
  if (days === 1) return d.tomorrow;
  return fill(d.inDays, { count: days });
}

/**
 * One IPO: name (with its date track on phones), the allotment day and state, refund, demat and listing days (from lg),
 * then the exchange checks once allotment is due (a calendar reminder before), the next step, and a WhatsApp share.
 */
export function StatusTableRow({ row, group, lang }: { row: StatusRow; group: Group; lang: Locale }) {
  const { toolAllotmentStatus: d, analysis } = t();
  const dates = row.ipo.ipo_dates;
  const due = group !== "soon";
  const state = stateLabel(group, row.days);
  const pageUrl = `${SITE_URL}${localePath(lang, TOOL_PATH.allotmentStatus)}`;
  const allotDate = parseIpoDate(dates?.basis_of_allotment);
  const reminder = row.days !== null && row.days > 0 && allotDate
    ? reminderEvent(row.id, "allotment", {
        title: `${row.name} ${analysis.calendar.steps.allotment}`,
        details: `${analysis.calendar.notes.allotment}\n${pageUrl}`,
        date: allotDate,
      })
    : null;
  const share = `https://wa.me/?text=${encodeURIComponent(fill(d.check.shareText, { name: row.name, url: `${pageUrl}#${row.id}` }))}`;
  const sameDay = isoDay(dates?.refunds) === isoDay(dates?.credit_to_demat_account);
  const refundDate = weekdayDate(dates?.refunds, LANG_TAG[lang]);

  return (
    <tr
      id={row.id}
      className={cn(
        "scroll-mt-28 align-top max-lg:grid max-lg:gap-3 max-lg:rounded-xl max-lg:border max-lg:bg-card max-lg:p-4 lg:border-t lg:border-border",
        group === "today" ? "max-lg:border-2 max-lg:border-primary lg:bg-card" : "max-lg:border-border"
      )}
    >
      <td className="lg:py-4 lg:pr-4">
        <div className="font-display text-base font-bold tracking-[-0.01em] text-foreground">
          {row.slug ? (
            <ProgressLink href={`/analysis/${row.slug}`} className="underline decoration-dotted decoration-primary/50 underline-offset-4 hover:decoration-solid">
              {row.name}
            </ProgressLink>
          ) : row.name}
        </div>
        {/* Phones get the track; from lg the date columns say the same, so it would repeat them. */}
        <LifecycleTrack steps={afterCloseSteps(row.ipo)} showCaption={false} className="mt-3 max-w-60 lg:hidden" />
      </td>
      <td className="lg:py-4 lg:pr-4">
        <span className="max-lg:hidden"><Day raw={dates?.basis_of_allotment} lang={lang} /></span>
        <span className={cn("block w-fit text-xs lg:mt-1", group === "today" ? "rounded-full bg-brand-accent px-2 py-0.5 font-medium text-foreground" : "text-muted-foreground")}>
          {state}
        </span>
      </td>
      <td className="max-lg:hidden lg:py-4 lg:pr-4">
        <Day raw={dates?.refunds} lang={lang} />
        {!sameDay && <> <span className="text-muted-foreground">/</span> <Day raw={dates?.credit_to_demat_account} lang={lang} /></>}
      </td>
      <td className="max-lg:hidden lg:py-4 lg:pr-4">
        <Day raw={dates?.ipo_listing_date} lang={lang} />
      </td>
      <td className="lg:py-4">
        <div className="flex flex-wrap gap-2">
          {due && row.exchanges.map((exchange, index) => (
            <a
              key={exchange}
              href={CHECK_URLS[exchange]}
              target="_blank"
              rel="noopener noreferrer"
              title={d.check.hint}
              className={cn(
                "group inline-flex min-h-11 items-center gap-1 rounded-full px-4 text-sm font-medium whitespace-nowrap press focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                index === 0 ? "bg-primary text-primary-foreground hover:bg-primary/90" : "border border-border text-foreground hover:bg-secondary",
                index === 0 && group === "today" && "glint"
              )}
            >
              {fill(d.check.on, { exchange })}
              <span className="sr-only">, {d.check.hint}</span>
              <ArrowUpRight aria-hidden className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={2} />
            </a>
          ))}
          {reminder && (
            <a
              href={googleCalendarUrl(reminder)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-4 text-sm font-medium text-foreground hover:bg-secondary press"
            >
              <BellPlus aria-hidden className="size-4" strokeWidth={2} />
              {d.check.remind}
            </a>
          )}
        </div>
        {due && (
          <ul className="mt-3 space-y-1 text-xs text-muted-foreground">
            <li>
              <ProgressLink href={TOOL_PATH.profitCalculator} className="underline-grow font-medium text-primary">{d.next.gotShares}</ProgressLink>
            </li>
            {refundDate && <li>{fill(d.next.notAllotted, { date: refundDate })}</li>}
          </ul>
        )}
        <a href={share} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground">
          <Share2 aria-hidden className="size-3.5" strokeWidth={2} />
          {d.check.share}
        </a>
      </td>
    </tr>
  );
}
