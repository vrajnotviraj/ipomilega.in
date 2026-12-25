import type { Ipo } from "@/types/ipo";
import { cn } from "@/lib/utils";
import { fill } from "@/lib/i18n/locales";
import { t } from "@/lib/i18n/server";
import { formatIpoDate, formatRupees, gainColor, parseGainValue, signedPercent } from "@/lib/ipo/format";
import { round2 } from "@/components/analysis/analysis-facts";
import { CARD_TITLE, Eyebrow } from "@/components/analysis/primitives";

/** The listing price, and the gain when known, in a sentence. Null with no listing price. */
export function listingSentence(ipo: Ipo, name: string) {
  const s = t().analysis.signals;
  const price = parseGainValue(ipo.listing_price);
  if (price === null) return null;
  const gain = parseGainValue(String(ipo.listing_gain ?? ""));
  if (gain === null) return fill(s.listedNoGain, { name, price: formatRupees(price) });
  return fill(s.listed, { name, price: formatRupees(price), gain: signedPercent(round2(gain)) });
}

/** Once listed: the listing price and gain in a sentence, then the listing date, price and last close. */
export function ListingSection({ ipo, name }: { ipo: Ipo; name: string }) {
  const s = t().analysis.signals;
  const price = parseGainValue(ipo.listing_price);
  if (price === null) return null;
  const gain = parseGainValue(String(ipo.listing_gain ?? ""));
  const last = parseGainValue(ipo.last_price);
  const date = formatIpoDate(ipo.ipo_dates?.ipo_listing_date, true);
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
  ].filter((figure) => !!figure);

  return (
    <section id="listing" aria-labelledby="listing-title" className="rounded-xl border border-border bg-card p-4 sm:p-5">
      <h2 id="listing-title" className={CARD_TITLE}>{fill(s.listingTitle, { name })}</h2>
      <p className="mt-2 max-w-[65ch] text-pretty">{listingSentence(ipo, name)}</p>
      <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-border pt-4 sm:grid-cols-4">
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
