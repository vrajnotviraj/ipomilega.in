import { LifecycleTrack } from "@/components/ipo-shared/lifecycle/LifecycleTrack";
import { ProgressLink } from "@/components/progress/ProgressLink";
import { useT } from "@/lib/i18n/client";
import { fill } from "@/lib/i18n/locales";
import { formatRupees, signedRupees } from "@/lib/ipo/format";
import type { Row } from "@/components/ipos/model/types";
import { timesText } from "@/components/ipos/stages/figures";
import type { Dictionary } from "@/messages";

/** An IPO's dates, the figures its row leaves out and a link to the analysis. */
export function RowDetails({ row }: { row: Row }) {
  const d = useT();
  return (
    <div className="grid items-center gap-x-9 gap-y-5 border-t border-dashed border-border bg-secondary/40 p-4 lg:grid-cols-[300px_minmax(0,1fr)_auto] lg:p-5">
      <LifecycleTrack steps={row.steps} showCaption={false} />
      <dl className="flex flex-wrap gap-x-7 gap-y-3">
        {factsOf(row, d).map(({ label, value }) => (
          <div key={label}>
            <dt className="text-[13px] text-muted-foreground">{label}</dt>
            <dd className="font-mono text-sm font-medium tabular-nums text-foreground">{value}</dd>
          </div>
        ))}
      </dl>
      {row.slug && (
        <ProgressLink href={`/analysis/${row.slug}`} className="inline-flex h-10 items-center justify-center rounded-full border border-border bg-card px-4 text-sm font-medium press hover:border-primary/40">
          {d.ipos.table.readAnalysis}
        </ProgressLink>
      )}
    </div>
  );
}

/** The figures as label and value, leaving out unknown ones. */
function factsOf(row: Row, { common: c, ipos: { table: w } }: Dictionary) {
  const listingDayRupees = row.minBid && row.listingGain !== null ? signedRupees((row.minBid * row.listingGain) / 100) : null;
  return [
    { label: c.priceBand, value: row.priceBand },
    { label: w.minBid, value: row.minBid && formatRupees(row.minBid) },
    { label: c.issueSize, value: row.issueSize },
    { label: c.subscribed, value: row.subscribed && timesText(row.subscribed) },
    { label: w.retailOdds, value: row.retailOdds && fill(c.oneIn, { n: row.retailOdds }) },
    { label: w.ourScore, value: row.score && `${row.score}/10` },
    { label: w.minBidGain, value: listingDayRupees },
  ].filter((fact) => fact.value);
}
