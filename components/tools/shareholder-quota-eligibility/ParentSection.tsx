import { MessageCircle } from "lucide-react";
import { HoldCheck } from "@/components/tools/shareholder-quota-eligibility/HoldCheck";
import { IpoVerdict, type Odds } from "@/components/tools/shareholder-quota-eligibility/IpoVerdict";
import { dateOf, isActive } from "@/components/tools/shareholder-quota-eligibility/verdict";
import { TOOL_PATH } from "@/components/layout/nav-links";
import { locale, t } from "@/lib/i18n/server";
import { fill, localePath } from "@/lib/i18n/locales";
import { formatRupeesPaise } from "@/lib/ipo/format";
import { shortName, type ParentGroup } from "@/lib/ipo/tools/shareholder-quota-eligibility";
import { SITE_URL } from "@/lib/seo/share";

/** One parent: its h2 in the searcher's words, the cost of one share, each IPO's verdict and facts, then the question. */
export function ParentSection({ group, odds }: { group: ParentGroup; odds: Record<string, Odds> }) {
  const { toolShareholderQuotaEligibility: d } = t();
  const lang = locale();
  const ipos = group.entries.map((entry) => shortName(entry.name));
  const ipoList = ipos.length > 1 ? `${ipos.slice(0, -1).join(", ")} ${d.section.and} ${ipos.at(-1)}` : ipos[0];
  const open = group.entries.filter(isActive);
  const url = `${SITE_URL}${localePath(lang, TOOL_PATH.shareholderQuotaEligibility)}?parent=${group.slug}`;
  const next = open.find((entry) => entry.status === "buy");
  const shareText = next
    ? fill(d.share.buy, { parent: group.name, ipo: shortName(next.name), date: dateOf(next.lastBuyDate), url })
    : open[0] && fill(d.share.noDate, { parent: group.name, ipo: shortName(open[0].name), url });

  return (
    <section
      id={group.slug}
      aria-labelledby={`${group.slug}-title`}
      className="min-w-0 scroll-mt-24 rounded-xl border border-border bg-card p-4 shadow-card target:outline-2 target:outline-offset-2 target:outline-primary sm:p-5"
    >
      <h2 id={`${group.slug}-title`} className="font-display text-xl font-bold leading-tight tracking-[-0.015em] text-balance break-words text-foreground sm:text-2xl">
        {fill(d.section.heading, { parent: group.name, ipos: ipoList })}
      </h2>
      {group.quote && open.length > 0 && (
        <p className="mt-2 text-pretty text-foreground">
          {fill(d.cost, { parent: group.name, price: formatRupeesPaise(group.quote.price), date: dateOf(group.quote.asOf) })}{" "}
          <span className="text-sm text-muted-foreground">{d.costNote}</span>
        </p>
      )}

      <ul className="mt-2 divide-y divide-border">
        {group.entries.map((entry) => (
          <IpoVerdict key={entry.id} entry={entry} parent={group.name} odds={odds[entry.slug]} />
        ))}
      </ul>

      {open.length > 0 && (
        <HoldCheck
          parent={group.name}
          entries={open.map((entry) => ({ id: entry.id, name: shortName(entry.name), status: entry.status, lastBuyDate: entry.lastBuyDate, closeDate: entry.closeDate, recordDate: entry.recordDate }))}
        />
      )}
      {shareText && (
        <a
          href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="press mt-4 inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-4 text-sm font-medium text-foreground hover:bg-secondary"
        >
          <MessageCircle aria-hidden className="size-4" strokeWidth={2} />
          {d.actions.whatsapp}
        </a>
      )}
    </section>
  );
}
