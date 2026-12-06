import { BellPlus } from "lucide-react";
import { t } from "@/lib/i18n/server";
import { fill, LANG_TAG, localePath, type Locale } from "@/lib/i18n/locales";
import { SITE_URL } from "@/lib/seo/share";
import { cn } from "@/lib/utils";
import { daysFromToday, formatRupees, gainColor, issuePrice, lastListing, signedPercent } from "@/lib/ipo/format";
import { dayLabel, isoOfDay, localDateOf, type Expiry } from "@/lib/ipo/tools/anchor-lock-in-expiry";
import { googleCalendarUrl } from "@/lib/ipo/calendar/google";
import { reminderEvent } from "@/lib/ipo/calendar/events";
import { TOOL_PATH } from "@/components/layout/nav-links";
import { ProgressLink } from "@/components/progress/ProgressLink";

/** The latest price against the issue price, with its sign; or why there is none. */
function Price({ item }: { item: Expiry }) {
  const d = t().toolAnchorLockInExpiry.table;
  const { ipo } = item;
  const { price, gain } = lastListing(ipo);
  const issue = issuePrice(ipo);
  if (price === null) {
    const listed = !!ipo.listing_price || (daysFromToday(ipo.ipo_dates?.ipo_listing_date) ?? 1) <= 0;
    return <span className="text-muted-foreground">{listed ? d.noPrice : d.notListed}</span>;
  }
  return (
    <>
      <span className="font-mono tabular-nums text-foreground">{formatRupees(price)}</span>
      {gain !== null && <span className={cn("ml-2 font-mono tabular-nums", gainColor(gain))}>{signedPercent(gain)}</span>}
      {issue && <span className="block text-xs text-muted-foreground">{fill(d.issue, { price: formatRupees(issue) })}</span>}
    </>
  );
}

/** One lock-in end: the day (shown on the day's first row, `first`), the IPO, the lock, the sell day, the price and a reminder. */
function ExpiryRow({ item, first, today, tag, pageUrl }: { item: Expiry; first: boolean; today: number; tag: string; pageUrl: string }) {
  const { toolAnchorLockInExpiry: d } = t();
  const ended = item.endDay < today;
  const lock = d.lockShort[item.lock];
  const cell = "px-3 py-2.5 align-top";
  const event = reminderEvent(item.id, `anchor-${item.lock}`, {
    title: fill(d.calendar.title, { name: item.name, lock }),
    details: `${d.calendar.details}\n${pageUrl}`,
    date: localDateOf(item.tradeDay),
  });
  return (
    <tr id={first ? `day-${isoOfDay(item.endDay)}` : undefined} className={cn("scroll-mt-28", ended && "text-muted-foreground")}>
      <th scope="row" className={`${cell} whitespace-nowrap text-left font-medium`}>
        <span className={first ? undefined : "sr-only"}>
          <time dateTime={isoOfDay(item.endDay)} className="font-mono tabular-nums">{dayLabel(item.endDay, tag)}</time>
          {item.endDay === today && <span className="ml-2 rounded-full bg-brand-accent px-2 py-0.5 text-xs font-medium text-foreground">{d.chips.today}</span>}
          {ended && <span className="ml-2 text-xs font-normal">{d.table.ended}</span>}
        </span>
      </th>
      <td className={cell}>
        {item.slug ? (
          <ProgressLink href={`/analysis/${item.slug}`} className="font-medium underline decoration-dotted decoration-primary/50 underline-offset-4 hover:decoration-solid">
            {item.name}
          </ProgressLink>
        ) : <span className="font-medium">{item.name}</span>}
      </td>
      <td className={cell}>{d.lock[item.lock]}</td>
      <td className={`${cell} whitespace-nowrap`}>
        <time dateTime={isoOfDay(item.tradeDay)} className="font-mono tabular-nums">{dayLabel(item.tradeDay, tag)}</time>
      </td>
      <td className={`${cell} whitespace-nowrap`}><Price item={item} /></td>
      <td className="px-1 py-1 text-right align-middle">
        {item.tradeDay > today && (
          <a
            href={googleCalendarUrl(event)}
            target="_blank"
            rel="noopener noreferrer"
            title={d.table.add}
            aria-label={fill(d.table.addFor, { name: item.name, lock })}
            className="press inline-grid size-11 place-items-center rounded-full text-foreground hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <BellPlus aria-hidden className="size-4" strokeWidth={2} />
          </a>
        )}
      </td>
    </tr>
  );
}

/**
 * Every expiry in one table, by the day the lock-in ends. The day shows on its first row and anchors the chips;
 * ended rows are muted, today's day carries the marigold chip, and each future row has a Google Calendar reminder.
 */
export function ExpiryTable({ list, today, lang }: { list: Expiry[]; today: number; lang: Locale }) {
  const { toolAnchorLockInExpiry: d } = t();
  const tag = LANG_TAG[lang];
  const pageUrl = `${SITE_URL}${localePath(lang, TOOL_PATH.anchorLockInExpiry)}`;
  const head = "px-3 py-2 text-left text-xs font-medium text-muted-foreground";
  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card">
      <table className="w-full min-w-[720px] border-collapse text-sm">
        <caption className="sr-only">{d.table.caption}</caption>
        <thead className="bg-secondary">
          <tr>
            <th scope="col" className={head}>{d.table.ends}</th>
            <th scope="col" className={head}>{d.table.ipo}</th>
            <th scope="col" className={head}>{d.table.lock}</th>
            <th scope="col" className={head}>{d.table.sell}</th>
            <th scope="col" className={head}>{d.table.price}</th>
            <th scope="col" className={head}><span className="sr-only">{d.table.remind}</span></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {list.map((item, index) => (
            <ExpiryRow key={`${item.id}-${item.lock}`} item={item} first={index === 0 || list[index - 1].endDay !== item.endDay} today={today} tag={tag} pageUrl={pageUrl} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
