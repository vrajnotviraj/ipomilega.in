import { CalendarPlus, Download } from "lucide-react";
import { locale, t } from "@/lib/i18n/server";
import { fill, localePath } from "@/lib/i18n/locales";
import { parseIpoDate } from "@/lib/ipo/format";
import { reminderEvent } from "@/lib/ipo/calendar/events";
import { googleCalendarUrl } from "@/lib/ipo/calendar/google";
import { toIcs } from "@/lib/ipo/calendar/ics";
import { shortName, type Entry } from "@/lib/ipo/tools/shareholder-quota-eligibility";
import { SITE_URL } from "@/lib/seo/share";
import { TOOL_PATH } from "@/components/layout/nav-links";

const LINK = "press inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-4 text-sm font-medium text-foreground hover:bg-secondary";

/** The last day to buy as a reminder: a Google Calendar link and an .ics file, both plain links. Nothing is set until tapped. */
export function CalendarLinks({ entry, parent }: { entry: Entry; parent: string }) {
  const d = t().toolShareholderQuotaEligibility;
  const day = parseIpoDate(entry.lastBuyDate);
  if (!day) return null;
  const event = reminderEvent(entry.slug || entry.id, "quota-last-buy", {
    title: fill(d.calendar.title, { parent, ipo: shortName(entry.name) }),
    details: `${d.calendar.details}\n${SITE_URL}${localePath(locale(), TOOL_PATH.shareholderQuotaEligibility)}`,
    date: day,
    // 9 AM to 3 PM IST, before the 3:30 PM close.
    hours: [9, 15],
  });
  return (
    <div className="flex flex-wrap gap-2">
      <a href={googleCalendarUrl(event)} target="_blank" rel="noopener noreferrer nofollow" className={LINK}>
        <CalendarPlus aria-hidden className="size-4" strokeWidth={2} />
        {d.actions.google}
      </a>
      <a href={`data:text/calendar;charset=utf-8,${encodeURIComponent(toIcs([event]))}`} download={`${entry.slug || "ipo"}-last-day-to-buy.ics`} className={LINK}>
        <Download aria-hidden className="size-4" strokeWidth={2} />
        {d.actions.ics}
      </a>
    </div>
  );
}
