import { useT } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";
import { BAR_EDGES, barCounts } from "@/components/ipos/model/listed";
import type { GainAt, Row, Show } from "@/components/ipos/model/types";

/** Bars up to the issue price are losses, the rest gains. */
const barColor = (bar: number) => (bar <= BAR_EDGES.indexOf(0) ? "bg-score-bad-on-ink" : "bg-score-good-on-ink");

type Props = { rows: Row[]; gainAt: GainAt; show: Show | null; onShow: (show: Show | null) => void };

/** IPOs counted by gain. Choosing a bar lists its IPOs, choosing it again lists all. */
export function GainsChart({ rows, gainAt, show, onShow }: Props) {
  const w = useT().ipos.results;
  const counts = barCounts(rows, gainAt);
  const isBarChosen = show?.startsWith("bar");
  return (
    <div className="flex flex-col">
      <p className="mb-3 text-sm text-primary-foreground/75">{w.chartHint}</p>
      <div className="grid h-48 grow grid-cols-7 gap-1 sm:gap-1.5">
        {counts.map((count, bar) => {
          const isChosen = show === `bar${bar}`;
          return (
            <button
              key={bar}
              type="button"
              aria-pressed={isChosen}
              aria-label={`${w.bars[bar]}: ${count}`}
              onClick={() => onShow(isChosen ? null : `bar${bar}`)}
              className={cn("flex h-full flex-col justify-end rounded-lg hover:bg-card/10 focus-visible:outline-brand-accent", isBarChosen && !isChosen && "opacity-40")}
            >
              <span className="pb-1.5 font-mono text-[15px] font-medium tabular-nums">{count}</span>
              <span className={cn("min-h-0.5 w-full rounded-t-md", barColor(bar))} style={{ height: `${(count / Math.max(...counts, 1)) * 84}%` }} />
            </button>
          );
        })}
      </div>
      <BarEdges />
    </div>
  );
}

/** The gain where each bar ends, with the issue price in marigold. Phones skip the two edges beside it. */
function BarEdges() {
  const w = useT().ipos.results;
  return (
    <div aria-hidden className="relative h-8 border-t border-primary-foreground/35 font-mono text-xs tabular-nums">
      {BAR_EDGES.map((edge, index) => (
        <span
          key={edge}
          className={cn("absolute top-2 -translate-x-1/2 whitespace-nowrap", edge === 0 && "font-sans font-medium text-brand-accent", Math.abs(edge) === 10 && "hidden sm:inline")}
          style={{ left: `${((index + 1) / (BAR_EDGES.length + 1)) * 100}%` }}
        >
          {edge === 0 ? w.issuePrice : `${edge > 0 ? "+" : ""}${edge}%`}
        </span>
      ))}
    </div>
  );
}

/** The same bars, small and without figures. */
export function MiniGainsChart({ rows }: { rows: Row[] }) {
  const counts = barCounts(rows, "listingDay");
  return (
    <div aria-hidden className="grid h-16 grid-cols-7 items-end gap-0.5">
      {counts.map((count, bar) => (
        <span key={bar} className={cn("min-h-0.5 rounded-t-sm", barColor(bar))} style={{ height: `${(count / Math.max(...counts, 1)) * 100}%` }} />
      ))}
    </div>
  );
}
