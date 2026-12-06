import { t } from "@/lib/i18n/server";
import { fill } from "@/lib/i18n/locales";
import { formatIpoDate } from "@/lib/ipo/format";
import { shortName, type Entry } from "@/lib/ipo/tools/shareholder-quota-eligibility";

export const dateOf = (raw: string | null) => formatIpoDate(raw) ?? "";

/** Bidding still ahead or open. */
export const isActive = (entry: Entry) => entry.status !== "closed" && entry.status !== "listed";

/** The verdict for one IPO as plain sentences, date first. */
export function verdict(entry: Entry, parent: string) {
  const v = t().toolShareholderQuotaEligibility.verdict;
  const ipo = shortName(entry.name);
  const values = { parent, ipo, date: dateOf(entry.lastBuyDate), close: dateOf(entry.closeDate), record: dateOf(entry.recordDate) };
  switch (entry.status) {
    case "buy":
      return fill(entry.recordDate ? v.buyRecord : v.buy, values);
    case "tooLate":
      return fill(v.tooLate, values);
    case "noDate":
      return fill(entry.stage === "announced" ? v.rumour : v.noDate, values);
    case "closed":
    case "listed": {
      const over = entry.status === "closed" ? fill(v.closed, values) : fill(v.listed, { ...values, date: dateOf(entry.listingDate) });
      return entry.lastBuyDate ? `${over} ${fill(v.lastWas, values)}` : over;
    }
  }
}

/** The quota page's stage words, or closed and listed for IPOs past bidding. */
export function stageLabel(entry: Entry) {
  const q = t().quota;
  if (entry.status === "closed") return q.sections.closed.title;
  if (entry.status === "listed") return q.sections.listed.title;
  return q.stages[entry.stage];
}
