import "server-only";
import type { Step } from "@/components/ipo-shared/lifecycle/lifecycle";
import { SOON_DAYS, stepOf, type HomeIpo } from "@/components/home/model/home-board";
import { DAY_MS } from "@/lib/ipo/format";
import { fill, LANG_TAG } from "@/lib/i18n/locales";
import { locale, t } from "@/lib/i18n/server";

const weekdayOf = (days: number) =>
  new Date(Date.now() + days * DAY_MS).toLocaleDateString(LANG_TAG[locale()], { weekday: "long", timeZone: "Asia/Kolkata" });

/** "today", "tomorrow", "Monday" within the next few days, else "28 Dec". */
export function dayOf({ days, date }: Step): string {
  const { home, ipo } = t();
  if (days === 0) return ipo.lifecycle.when.today;
  if (days === 1) return ipo.lifecycle.when.tomorrow;
  if (days !== null && days > 0 && days <= SOON_DAYS) return fill(home.day.weekday, { day: weekdayOf(days) });
  return fill(home.day.date, { date });
}

/** "tomorrow" or "Monday, 28 Dec". */
export const longDayOf = (step: Step): string =>
  step.days === 1 ? dayOf(step) : fill(t().home.day.long, { day: weekdayOf(step.days ?? 0), date: step.date });

/** What happens at a step and when: "Closes Monday", "Allotment today". */
export function stepText(ipo: HomeIpo, name: "Open" | "Close" | "Allot" | "List"): string {
  const { common, ipo: words } = t();
  const step = stepOf(ipo, name);
  if (step.days === null) return common.datesTba;
  const { next } = { Open: words.lifecycle.open, Close: words.lifecycle.close, Allot: words.lifecycle.allot, List: words.lifecycle.list }[name];
  return fill(next, { when: dayOf(step) });
}

/** "₹435 Cr", or "Size TBA". */
export const sizeText = ({ sizeCr }: HomeIpo): string => (sizeCr ? `₹${Math.round(sizeCr).toLocaleString("en-IN")} Cr` : t().common.sizeTba);

/** "1 in 19", "Everyone" when every applicant gets shares, or null without a figure. */
export function oddsText(n: string | null): string | null {
  const { common, home } = t();
  if (n === null) return null;
  return n === "1" ? home.ipo.everyone : fill(common.oneIn, { n });
}
