import { ArrowRight } from "lucide-react";
import type { IpoComprehensiveAnalysis } from "@/types/ipo-comprehensive-analysis";
import type { Ipo } from "@/types/ipo";
import { ProgressLink } from "@/components/progress/ProgressLink";
import { getIssueDates } from "@/components/analysis/analysis-facts";
import { TOOL_PATH } from "@/components/layout/nav-links";
import { locale, t } from "@/lib/i18n/server";
import { fill, LANG_TAG } from "@/lib/i18n/locales";
import { dayNumberInIndia, daysFromToday, getIpoType, getIssueStage } from "@/lib/ipo/format";
import { dayLabel, isoOfDay, lockInDays } from "@/lib/ipo/tools/anchor-lock-in-expiry";
import { RECENT_DAYS } from "@/lib/ipo/tools/ipo-allotment-status";

export const TOOL_LINK_PILL = "press inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-medium text-foreground hover:bg-secondary";

type Link = { href: string; label: string };

/** The next anchor lock-in end still ahead, for mainboard IPOs only (the tool lists no SME anchors). */
function anchorLink(ipo: Ipo, name: string): Link | null {
  if (getIpoType(ipo) !== "Mainboard") return null;
  const today = dayNumberInIndia(new Date());
  const lock = lockInDays(ipo.ipo_dates?.basis_of_allotment)?.find((item) => item.endDay >= today);
  if (!lock) return null;
  return {
    href: `${TOOL_PATH.anchorLockInExpiry}#day-${isoOfDay(lock.endDay)}`,
    label: fill(t().analysis.tools.anchor, { name, lock: t().toolAnchorLockInExpiry.lockShort[lock.lock], date: dayLabel(lock.endDay, LANG_TAG[locale()]) }),
  };
}

/** The tools that answer this IPO's next question, by where it is in its window. */
function toolLinksFor(stage: ReturnType<typeof getIssueStage>, name: string, ipo: Ipo, slug: string): Link[] {
  const d = t().analysis.tools;
  const lots = { href: `${TOOL_PATH.lotCalculator}?ipo=${slug}`, label: fill(d.lots, { name }) };
  if (stage === "live") return [{ href: `${TOOL_PATH.allotmentChances}?ipo=${slug}`, label: fill(d.chance, { name }) }, lots];
  if (stage !== "past") return [lots];
  // The status and profit tools list only IPOs that listed in the last RECENT_DAYS.
  const recent = (daysFromToday(ipo.ipo_dates?.ipo_listing_date) ?? 0) >= -RECENT_DAYS;
  const anchor = anchorLink(ipo, name);
  return [
    ...(recent
      ? [
          { href: `${TOOL_PATH.allotmentStatus}#${slug}`, label: fill(d.allotment, { name }) },
          { href: `${TOOL_PATH.profitCalculator}?ipo=${slug}&lots=1`, label: fill(d.profit, { name }) },
        ]
      : []),
    { href: TOOL_PATH.gmpAccuracy, label: d.gmpAccuracy },
    ...(anchor ? [anchor] : []),
  ];
}

/** Link pills to the tools for this IPO. */
export function ToolLinks({ analysis, ipo }: { analysis: IpoComprehensiveAnalysis; ipo: Ipo }) {
  if (!ipo.slug) return null;
  const { opening, closing } = getIssueDates(analysis);
  const links = toolLinksFor(getIssueStage(opening, closing), analysis.company_name, ipo, ipo.slug);
  return (
    <nav aria-label={t().analysis.tools.label} className="flex flex-wrap gap-2">
      {links.map((link) => (
        <ProgressLink key={link.href} href={link.href} className={TOOL_LINK_PILL}>
          {link.label}
          <ArrowRight aria-hidden className="size-4 text-primary" strokeWidth={2} />
        </ProgressLink>
      ))}
    </nav>
  );
}
