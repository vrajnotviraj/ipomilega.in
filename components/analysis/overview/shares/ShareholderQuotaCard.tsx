import { ArrowRight } from "lucide-react";
import type { Ipo } from "@/types/ipo";
import { ProgressLink } from "@/components/progress/ProgressLink";
import { TOOL_PATH } from "@/components/layout/nav-links";
import { TOOL_LINK_PILL } from "@/components/analysis/overview/ToolLinks";
import { t } from "@/lib/i18n/server";
import { fill } from "@/lib/i18n/locales";
import { formatIpoDate, isPastLastBuyIst } from "@/lib/ipo/format";
import { parentSlug, shortName } from "@/lib/ipo/tools/shareholder-quota-eligibility";
import { getShareholderQuotaIpos } from "@/lib/queries/shareholder-quota";

/** This IPO's shareholder quota: the parent to hold, the last day to buy or that it has passed, and links to the checker and the list. Nothing without a quota. */
export async function ShareholderQuotaCard({ name, ipo }: { name: string; ipo: Ipo }) {
  if (!ipo.slug) return null;
  const quota = await getShareholderQuotaIpos();
  const quotaIpo = [...quota.ipos, ...quota.closed, ...quota.listed].find((row) => row.slug === ipo.slug);
  if (!quotaIpo?.parents[0]) return null;
  // With no date stored, a closed or listed IPO would read as if its date were still to come.
  if (!quotaIpo.lastBuyDate && !quota.ipos.includes(quotaIpo)) return null;
  const d = t().analysis.tools;
  const parent = shortName(quotaIpo.parents[0]);
  const datedIfAhead = quotaIpo.recordDate ? d.quotaDatedRecord : d.quotaDated;
  const dated = isPastLastBuyIst(quotaIpo.lastBuyDate) ? d.quotaPast : datedIfAhead;

  return (
    <section id="shareholder-quota" aria-labelledby="shareholder-quota-title" className="scroll-mt-24 rounded-xl border border-border bg-card p-4 sm:p-5">
      <h2 id="shareholder-quota-title" className="font-display text-xl font-bold leading-tight tracking-[-0.015em] text-balance text-foreground">
        {fill(d.quotaHeading, { name, parent })}
      </h2>
      <p className="mt-2 max-w-[65ch] text-pretty text-foreground">
        {quotaIpo.lastBuyDate
          ? fill(dated, {
              parent,
              date: formatIpoDate(quotaIpo.lastBuyDate, true) ?? "",
              record: formatIpoDate(quotaIpo.recordDate, true) ?? "",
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
