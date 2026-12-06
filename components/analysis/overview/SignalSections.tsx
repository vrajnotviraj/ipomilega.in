import type { IpoComprehensiveAnalysis } from "@/types/ipo-comprehensive-analysis";
import type { Ipo } from "@/types/ipo";
import { cn } from "@/lib/utils";
import { fill } from "@/lib/i18n/locales";
import { t } from "@/lib/i18n/server";
import { estimatedListing, formatIpoDate, formatRupees, gainColor, parseGainValue, signedListing, signedPercent } from "@/lib/ipo/format";
import { UpdatedAt } from "@/components/ui/UpdatedAt";
import { getSubscriptionDays } from "@/lib/queries/ipos";
import { getGmp } from "@/components/analysis/analysis-facts";
import { Eyebrow } from "@/components/analysis/primitives";

// Each section's h2 is the phrase people search, e.g. "Acme IPO GMP today".

/** Card-title sized h2, as the overview's blocks are cards. */
export const SIGNAL_HEADING = "font-display text-lg font-bold leading-tight tracking-[-0.015em] text-balance sm:text-xl";

const round2 = (value: number) => Math.round(value * 100) / 100;

/** Today's GMP and the expected listing in a sentence, how the estimate is worked out, and when the quote was taken. */
export function GmpLead({ analysis, ipo }: { analysis: IpoComprehensiveAnalysis; ipo: Ipo }) {
  const s = t().analysis.signals;
  const name = analysis.company_name;
  const premium = parseGainValue(ipo.gmp_ipo_gmp);
  const listing = getGmp(analysis, ipo).estimatedListing;
  if (premium === null) return <p className="max-w-[65ch] text-pretty text-muted-foreground">{fill(s.gmpNone, { name })}</p>;
  return (
    <div className="max-w-[65ch] space-y-1">
      <p className="text-pretty">
        {fill(listing ? s.gmpLatest : s.gmpLatestNoListing, { name, gmp: formatRupees(premium), listing: listing ? signedListing(listing) : "" })} {s.gmpHow}
      </p>
      <UpdatedAt raw={ipo.gmp_updated_at} label={t().analysis.subscription.updated} />
    </div>
  );
}

/** Total subscription in a sentence, so far while bidding is open. */
export function SubscriptionLead({ ipo, name }: { ipo: Ipo; name: string }) {
  const s = t().analysis.signals;
  const total = parseGainValue(ipo.total_sr);
  if (total === null) return null;
  return <p className="max-w-[65ch] text-pretty">{fill(ipo.subscription_is_provisional ? s.subscriptionSoFar : s.subscriptionFinal, { name, total })}</p>;
}

const DAY_COLUMNS = ["qib", "nii", "snii", "bnii", "rii", "shareholder", "total"] as const;

/** Each bidding day's last reading per category, as a table. Hidden with fewer than two days, which the category bars already show. */
export async function SubscriptionDayWise({ ipoId, name }: { ipoId: string; name: string }) {
  const days = await getSubscriptionDays(ipoId);
  if (days.length < 2) return null;
  const d = t().analysis;
  const s = d.signals;
  const labels: Record<(typeof DAY_COLUMNS)[number], string> = {
    qib: "QIB", nii: "NII", snii: "S-HNI", bnii: "B-HNI", rii: d.categories.retail, shareholder: d.categories.shareholders, total: d.subscription.total,
  };
  const columns = DAY_COLUMNS.filter((key) => days.some((day) => typeof day.categories[key] === "number"));
  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card p-4 sm:p-5">
      <table className="w-full text-sm">
        <caption className="mb-3 text-left text-xs text-muted-foreground">{fill(s.dayWiseCaption, { name })}</caption>
        <thead>
          <tr className="border-b border-border text-xs font-medium uppercase tracking-[0.04em] text-muted-foreground">
            <th scope="col" className="py-2 pr-3 text-left font-medium">{s.day}</th>
            {columns.map((key) => (
              <th key={key} scope="col" className="py-2 pl-3 text-right font-medium">{labels[key]}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {days.map((day, index) => (
            <tr key={day.day}>
              <th scope="row" className="whitespace-nowrap py-2 pr-3 text-left font-medium">
                {fill(s.dayN, { n: index + 1 })} <span className="font-mono font-normal tabular-nums text-muted-foreground">{formatIpoDate(day.day)}</span>
                {day.final && <span className="ml-1.5 text-xs font-normal text-muted-foreground">{s.final}</span>}
              </th>
              {columns.map((key) => {
                const value = day.categories[key];
                return (
                  <td key={key} className={cn("py-2 pl-3 text-right font-mono tabular-nums", key === "total" && "font-medium")}>
                    {typeof value === "number" ? `${round2(value)}x` : "-"}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Once listed: the listing price and gain in a sentence, then the listing date, last close and how the GMP estimate compared. */
export function ListingSection({ ipo, name }: { ipo: Ipo; name: string }) {
  const s = t().analysis.signals;
  const price = parseGainValue(ipo.listing_price);
  if (price === null) return null;
  const gain = parseGainValue(String(ipo.listing_gain ?? ""));
  const last = parseGainValue(ipo.last_price);
  const estimate = estimatedListing(ipo).price;
  const date = formatIpoDate(ipo.ipo_dates?.ipo_listing_date, true);
  const signedRupees = (value: number) => `${value < 0 ? "-" : "+"}${formatRupees(Math.abs(round2(value)))}`;
  const figures = [
    date && { label: s.listingDate, value: date },
    { label: s.listingPrice, value: formatRupees(price) },
    gain !== null && { label: s.listingGain, value: signedPercent(round2(gain)), color: gainColor(gain) },
    last !== null && {
      label: s.lastClose,
      value: formatRupees(last),
      caption: fill(s.sinceListing, { gain: signedPercent(round2(((last - price) / price) * 100)) }),
      color: gainColor(last - price),
    },
    estimate !== null && { label: s.gmpEstimate, value: formatRupees(estimate), caption: fill(s.vsEstimate, { diff: signedRupees(price - estimate) }) },
  ].filter((figure) => !!figure);

  return (
    <section id="listing" aria-labelledby="listing-title" className="rounded-xl border border-border bg-card p-4 sm:p-5">
      <h2 id="listing-title" className={SIGNAL_HEADING}>{fill(s.listingTitle, { name })}</h2>
      <p className="mt-2 max-w-[65ch] text-pretty">
        {gain === null ? fill(s.listedNoGain, { name, price: formatRupees(price) }) : fill(s.listed, { name, price: formatRupees(price), gain: signedPercent(round2(gain)) })}
      </p>
      <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-border pt-4 sm:grid-cols-3 lg:grid-cols-5">
        {figures.map((figure) => (
          <div key={figure.label}>
            <dt><Eyebrow>{figure.label}</Eyebrow></dt>
            <dd className={cn("mt-1 font-mono text-lg font-medium tabular-nums", "color" in figure && figure.color)}>{figure.value}</dd>
            {"caption" in figure && <dd className="text-xs text-muted-foreground">{figure.caption}</dd>}
          </div>
        ))}
      </dl>
    </section>
  );
}
