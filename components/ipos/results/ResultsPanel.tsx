import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { useT } from "@/lib/i18n/client";
import { fill } from "@/lib/i18n/locales";
import { APPLY_FROM } from "@/lib/ipo/listing-call/bid-call";
import { splitByDemand, winsOf } from "@/components/ipos/model/listed";
import type { Filters, GainAt, Row } from "@/components/ipos/model/types";
import { GainsChart } from "@/components/ipos/results/GainsChart";

type Props = { rows: Row[]; filters: Filters; onChange: (next: Partial<Filters>) => void };

/** Ink panel: how many listed IPOs are above their issue price, split by demand, beside a chart of their gains. */
export function ResultsPanel({ rows, filters, onChange }: Props) {
  const { table, results: w } = useT().ipos;
  const { gainAt, show } = filters;
  const { strong, thin } = splitByDemand(rows);
  const options: { value: GainAt; label: string }[] = [
    { value: "listingDay", label: table.listingDay },
    { value: "tillToday", label: table.tillToday },
  ];
  return (
    <section aria-labelledby="results-title" className="mt-6 grid gap-x-14 gap-y-8 rounded-[18px] bg-primary p-5 text-primary-foreground sm:p-8 lg:grid-cols-[5fr_7fr]">
      <div>
        <SegmentedControl label={w.measuredAt} options={options} value={gainAt} onChange={(next) => onChange({ gainAt: next })} className="w-fit" />
        <h2 id="results-title" className="mt-5 text-[26px] font-bold leading-[1.1] tracking-[-0.03em] sm:text-4xl">{fill(w.headline[gainAt], winsOf(rows, gainAt))}</h2>
        <div className="mt-6 space-y-3.5">
          <WinShare label={fill(w.strongDemand, { times: APPLY_FROM })} {...winsOf(strong, gainAt)} />
          <WinShare label={fill(w.thinDemand, { times: APPLY_FROM })} {...winsOf(thin, gainAt)} />
        </div>
      </div>
      <GainsChart rows={rows} gainAt={gainAt} show={show} onShow={(next) => onChange({ show: next })} />
    </section>
  );
}

/** A label, "64 of 84" and that share as a bar. */
function WinShare({ label, up, total }: { label: string; up: number; total: number }) {
  const w = useT().ipos.results;
  return (
    <div className="text-[15px]">
      <div className="flex justify-between gap-3">
        <span>{label}</span>
        <span className="font-mono tabular-nums">{fill(w.upOfTotal, { up, total })}</span>
      </div>
      <div aria-hidden className="mt-1.5 h-2 overflow-hidden rounded-full bg-card/15">
        <div className="h-full rounded-full bg-score-good-on-ink" style={{ width: `${total ? (up / total) * 100 : 0}%` }} />
      </div>
    </div>
  );
}
