import type { IpoLink } from "@/lib/queries/ipos";
import { ArrowLink } from "@/components/ui/ArrowLink";
import { IpoLogo } from "@/components/ipo-shared/IpoLogo";
import { fill } from "@/lib/i18n/locales";
import { boardLabel, formatIpoDate, formatPriceBand } from "@/lib/ipo/format";
import { t } from "@/lib/i18n/server";

/** The IPO a post is about: logo, board, issue size, price band and bidding dates, with a link to its analysis once it has one. */
export function RelatedIpoCard({ ipo }: { ipo: IpoLink }) {
  const { common, blog } = t();
  const board = boardLabel(common.board, ipo.board);
  const opens = formatIpoDate(ipo.opens);
  const closes = formatIpoDate(ipo.closes, true);
  const facts = [
    { label: common.priceBand, value: ipo.priceBand && formatPriceBand(ipo.priceBand) },
    { label: blog.ipoCard.bidding, value: opens && closes && `${opens} – ${closes}` },
  ].filter((fact) => fact.value);
  return (
    // Sized by container query because the card sits in the article column on phones and in the narrow sidebar from lg.
    <aside aria-label={fill(blog.ipoCard.about, { name: ipo.name })} className="@container rounded-xl border border-border bg-card p-5">
      <div className="flex flex-col gap-4 @md:flex-row @md:items-center @md:justify-between">
        <div className="flex items-center gap-4">
          <IpoLogo src={ipo.logo} name={ipo.name} size="lg" />
          <div>
            <p className="mb-1 font-display text-lg font-bold leading-[1.2] tracking-[-0.015em] text-balance">{ipo.name} IPO</p>
            <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              {board && (
                <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-medium uppercase tracking-[0.04em] text-foreground">{board}</span>
              )}
              <span className="font-mono tabular-nums">{ipo.issueSize || common.sizeTba}</span>
            </p>
          </div>
        </div>
        <ArrowLink href={ipo.slug ? `/analysis/${ipo.slug}` : "/ipos"} className="self-start @md:self-auto">
          {ipo.slug ? blog.ipoCard.viewAnalysis : common.seeAllIpos}
        </ArrowLink>
      </div>
      {facts.length > 0 && (
        <dl className="mt-4 space-y-2 border-t border-border pt-4 text-sm">
          {facts.map((fact) => (
            <div key={fact.label} className="flex items-baseline justify-between gap-4">
              <dt className="text-muted-foreground">{fact.label}</dt>
              <dd className="text-right font-mono tabular-nums">{fact.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </aside>
  );
}
