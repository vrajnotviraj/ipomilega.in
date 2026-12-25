import { APPLY_FROM } from "@/lib/ipo/listing-call/bid-call";
import { useT } from "@/lib/i18n/client";
import { formatRupees, formatTimes, gainColor, signedPercent } from "@/lib/ipo/format";
import { cn } from "@/lib/utils";
import { stepOf } from "@/components/ipos/model/query";
import type { Row, Stage } from "@/components/ipos/model/types";

type RowProps = { row: Row };

/** The figures shown at each stage, in the order of the column titles. */
export const STAGE_FIGURES: Record<Stage, (props: RowProps) => React.ReactNode> = {
  Open: ({ row }) => <><MinBid row={row} /><SubscribedMeter row={row} /></>,
  Upcoming: ({ row }) => <><PriceBand row={row} /><MinBid row={row} /></>,
  Closed: ({ row }) => <><Subscribed row={row} /><Allotment row={row} /></>,
  Listed: ({ row }) => <><IssuePrice row={row} /><Subscribed row={row} className="hidden lg:block" /><Gains row={row} /></>,
};

/** "12.5x", with no decimals from 100x. */
export const timesText = (times: number | null) => formatTimes(times !== null && times >= 100 ? Math.round(times) : times);

/** Rupees, or a dash when unknown. */
const rupeesText = (amount: number | null) => (amount === null ? "–" : formatRupees(amount));

/** A figure with its label above it on phones; on wide screens the column title takes over. */
function Figure({ label, className, children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("whitespace-nowrap lg:text-right", className)}>
      <div className="text-xs text-muted-foreground lg:sr-only">{label}</div>
      <div className="font-mono text-sm tabular-nums text-foreground lg:text-[15px]">{children}</div>
    </div>
  );
}

const MinBid = ({ row }: RowProps) => <Figure label={useT().ipos.table.minBid}>{rupeesText(row.minBid)}</Figure>;

const PriceBand = ({ row }: RowProps) => <Figure label={useT().common.priceBand}>{row.priceBand ?? "–"}</Figure>;

const Subscribed = ({ row, className }: RowProps & { className?: string }) => (
  <Figure label={useT().common.subscribed} className={className}>{timesText(row.subscribed)}</Figure>
);

const IssuePrice = ({ row }: RowProps) => (
  <Figure label={useT().ipos.table.issuePrice} className="hidden lg:block">{rupeesText(row.issuePrice)}</Figure>
);

/** Subscription as a bar that is full, and green, once our call is Apply. */
function SubscribedMeter({ row }: RowProps) {
  const times = row.subscribed ?? 0;
  return (
    <div className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto] items-center gap-2.5 lg:grid-cols-[1fr_62px]">
      <div aria-hidden className="h-1.5 overflow-hidden rounded-full bg-secondary">
        <div className={cn("h-full rounded-full", times >= APPLY_FROM ? "bg-score-good" : "bg-primary")} style={{ width: `${Math.min(times / APPLY_FROM, 1) * 100}%` }} />
      </div>
      <Figure label={useT().common.subscribed} className="text-right">{timesText(row.subscribed)}</Figure>
    </div>
  );
}

/** A link to the exchange's allotment check once results are out, else when they come. */
function Allotment({ row }: RowProps) {
  const d = useT();
  const w = d.ipos.table;
  if (row.allotmentUrl) {
    return (
      <a
        href={row.allotmentUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="relative z-1 ml-auto inline-flex h-10 items-center rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground press lg:justify-self-end"
      >
        {d.common.checkAllotment}
      </a>
    );
  }
  const step = stepOf(row, "Allot");
  const when = step?.days === 0 ? w.outAfterFive : (step?.date ?? d.common.tba);
  return <p className="text-sm text-muted-foreground lg:text-right"><span className="sr-only">{w.allotment}: </span>{when}</p>;
}

function Gains({ row }: RowProps) {
  const w = useT().ipos.table;
  return (
    <>
      <Figure label={w.listingDay}><Gain value={row.listingGain} /></Figure>
      <Figure label={w.tillToday}><Gain value={row.heldGain} /></Figure>
    </>
  );
}

const Gain = ({ value }: { value: number | null }) => <span className={gainColor(value)}>{value === null ? "–" : signedPercent(value)}</span>;
