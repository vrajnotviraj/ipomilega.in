"use client";

import { useProgressRouter } from "@/components/progress/useProgressRouter";
import { scoreOf } from "@/lib/ipo/score";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n/client";
import { BidCallPill } from "@/components/ipo-shared/listing-call/BidCallPill";
import { ScorePill } from "@/components/ipos/table/ScorePill";
import { callOf, hasAnalysis, isListed, isPastBidding, issueSizeOf, listingDateOf, priceBandOf, subscribedOf } from "@/components/ipos/model/cells";
import { VIEWS } from "@/components/ipos/model/views";
import type { Filters, Row, SortBy } from "@/components/ipos/model/types";
import { Company } from "@/components/ipos/table/Company";
import { Figure, Stage } from "@/components/ipos/table/Figures";
import { SortHeader } from "@/components/ipos/table/SortHeader";

const TH = "px-4 py-3 text-xs font-medium uppercase tracking-[0.04em] text-muted-foreground";

/** IPO list: a table on wide screens (with the score where it has room, from xl), stacked rows on phones. Rows with an analysis open it on click, column titles sort. */
export function IpoTable({ rows, filters, onSort }: { rows: Row[]; filters: Filters; onSort: (by: SortBy) => void }) {
  const router = useProgressRouter();
  const d = useT();
  const w = d.ipos.table;
  const { sort } = filters;
  const openAnalysis = (row: Row) => {
    if (hasAnalysis(row)) router.push(`/analysis/${row.ipo.slug}`);
  };
  const showBidding = rows.some((row) => !isPastBidding(row));
  const showListed = rows.some(isListed);
  const onlyListed = rows.every(isListed);
  const header = (by: SortBy, label: string, align?: "right") => <SortHeader by={by} sort={sort} onSort={onSort} align={align}>{label}</SortHeader>;

  return (
    <>
      <table className="hidden w-full lg:table">
        <thead>
          <tr className="border-b border-border text-left">
            <th className={TH}>{header("name", d.common.company)}</th>
            {showBidding && <th className={TH}>{d.common.priceBand}</th>}
            <th className={TH}>{header("size", d.common.issueSize)}</th>
            {showListed && <th className={TH}>{header("listing", w.listedOn)}</th>}
            <th className={cn(TH, "text-right")}>{header("subscribed", d.common.subscribed, "right")}</th>
            {!onlyListed && <th className={TH}>{w.ourCall}</th>}
            {showBidding && <th className={cn(TH, "hidden xl:table-cell")}>{header("score", d.ipos.filters.sortBy.score)}</th>}
            <th className={cn(TH, "w-[232px]")}>
              {onlyListed ? (
                <div className="grid grid-cols-2 gap-3">
                  {header("listingGain", w.listingDay)}
                  {header("heldGain", w.heldTillToday)}
                </div>
              ) : (
                header(VIEWS[filters.status].stageSort, showListed ? w.timelineGains : w.timeline)
              )}
            </th>
          </tr>
        </thead>
        <tbody className="reveal-stagger">
          {rows.map((row) => (
            <tr
              key={row._id}
              onClick={() => openAnalysis(row)}
              className={cn("border-b border-border last:border-b-0", hasAnalysis(row) && "cursor-pointer transition-colors duration-150 hover:bg-secondary/60")}
            >
              <td className="px-4 py-4"><Company row={row} /></td>
              {showBidding && <td className="px-4 py-4 font-mono text-sm tabular-nums text-foreground">{isPastBidding(row) ? null : (priceBandOf(row) ?? d.common.na)}</td>}
              <td className="px-4 py-4 font-mono text-sm tabular-nums text-foreground">{issueSizeOf(row) ?? d.common.sizeTba}</td>
              {showListed && <td className="px-4 py-4 font-mono text-sm tabular-nums text-foreground">{isListed(row) ? (listingDateOf(row) ?? d.common.tba) : null}</td>}
              <td className="px-4 py-4 text-right font-mono text-sm tabular-nums text-foreground">{subscribedOf(row)}</td>
              {!onlyListed && <td className="px-4 py-4">{callOf(row) && <BidCallPill ipo={row.ipo} />}</td>}
              {showBidding && <td className="hidden px-4 py-4 xl:table-cell">{!isPastBidding(row) && <ScorePill value={scoreOf(row)} />}</td>}
              <td className="px-4 py-4"><Stage row={row} /></td>
            </tr>
          ))}
        </tbody>
      </table>

      <ul className="reveal-stagger divide-y divide-border lg:hidden">
        {rows.map((row) => (
          <li key={row._id} onClick={() => openAnalysis(row)} className={cn("px-4 py-4", hasAnalysis(row) && "cursor-pointer transition-colors duration-150 active:bg-secondary")}>
            <div className="flex items-start justify-between gap-3">
              <Company row={row} />
              {!isPastBidding(row) && <ScorePill value={scoreOf(row)} />}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2">
              {!isPastBidding(row) && <Figure label={d.common.priceBand}>{priceBandOf(row) ?? d.common.na}</Figure>}
              <Figure label={d.common.issueSize}>{issueSizeOf(row) ?? d.common.sizeTba}</Figure>
              <Figure label={d.common.subscribed}>{subscribedOf(row)}</Figure>
              {callOf(row) && <Figure label={w.ourCall}><BidCallPill ipo={row.ipo} className="mt-0.5 font-sans" /></Figure>}
              {isListed(row) && <Figure label={w.listedOn}>{listingDateOf(row) ?? d.common.tba}</Figure>}
            </div>
            <div className="mt-3 rounded-lg bg-secondary px-3 py-2.5"><Stage row={row} /></div>
          </li>
        ))}
      </ul>
    </>
  );
}
