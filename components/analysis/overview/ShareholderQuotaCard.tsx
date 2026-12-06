import { ArrowRight } from "lucide-react";
import type { Ipo } from "@/types/ipo";
import { ProgressLink } from "@/components/progress/ProgressLink";
import { TOOL_PATH } from "@/components/layout/nav-links";
import { TOOL_LINK_PILL } from "@/components/analysis/overview/ToolLinks";
import { t } from "@/lib/i18n/server";
import { fill } from "@/lib/i18n/locales";
import { formatIpoDate } from "@/lib/ipo/format";
import { parentSlug, shortName } from "@/lib/ipo/tools/shareholder-quota-eligibility";
import { getShareholderQuotaIpos } from "@/lib/queries/shareholder-quota";

/** This IPO's shareholder quota: the parent to hold, the last day to buy, and links to the checker and the list. Nothing without a quota. */
export async function ShareholderQuotaCard({ name, ipo }: { name: string; ipo: Ipo }) {
  if (!ipo.slug) return null;
  const quota = await getShareholderQuotaIpos();
  const quotaIpo = [...quota.buyBefore, ...quota.ipos, ...quota.closed].find((row) => row.slug === ipo.slug);
  if (!quotaIpo?.parents[0]) return null;
  const d = t().analysis.tools;
  const parent = shortName(quotaIpo.parents[0]);

  return (
    <section id="shareholder-quota" aria-labelledby="shareholder-quota-title" className="scroll-mt-24 rounded-xl border border-border bg-card p-4 sm:p-5">
      <h2 id="shareholder-quota-title" className="font-display text-xl font-bold leading-tight tracking-[-0.015em] text-balance text-foreground">
        {fill(d.quotaHeading, { name, parent })}
      </h2>
      <p className="mt-2 max-w-[65ch] text-pretty text-foreground">
        {quotaIpo.lastBuyDate
          ? fill(quotaIpo.recordDate ? d.quotaDatedRecord : d.quotaDated, {
              parent, date: formatIpoDate(quotaIpo.lastBuyDate, true) ?? "", record: formatIpoDate(quotaIpo.recordDate, true) ?? "",
            })
          : fill(d.quotaNoDate, { parent })}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <ProgressLink href={`${TOOL_PATH.shareholderQuotaEligibility}#${parentSlug(quotaIpo.parents[0])}`} className={TOOL_LINK_PILL}>
          {fill(d.quotaCheck, { parent })}
          <ArrowRight aria-hidden className="size-4 text-primary" strokeWidth={2} />
        </ProgressLink>
        <ProgressLink href={TOOL_PATH.quotaList} className={TOOL_LINK_PILL}>{d.quotaList}</ProgressLink>
      </div>
    </section>
  );
}
