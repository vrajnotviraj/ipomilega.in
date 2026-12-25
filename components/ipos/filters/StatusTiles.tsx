import { getIpoType, parseListingGain } from "@/lib/ipo/format";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n/client";
import { fill, plural } from "@/lib/i18n/locales";
import type { Dictionary } from "@/messages";
import { matchesStatus } from "@/components/ipos/model/query";
import { statusWordOf } from "@/components/ipos/model/cells";
import type { Filters, Row } from "@/components/ipos/model/types";
import { Step, StepName, whenOf } from "@/components/ipo-shared/lifecycle/lifecycle";
import { whenText } from "@/components/ipo-shared/lifecycle/LifecycleTrack";

type TileValue = Filters["status"];

const TILES: TileValue[] = ["all", "Open", "Upcoming", "Closed", "Listed"];

/** The dated step nearest ahead (soonest) or most recently passed (latest) among the rows. */
function nearestStep(rows: Row[], step: StepName, pick: "soonest" | "latest") {
  const dated = rows
    .map((row) => row.steps.find((s) => s.name === step))
    .filter((s): s is Step & { days: number } => s?.days != null);
  if (pick === "latest") return dated.sort((a, b) => b.days - a.days)[0];
  return dated.filter((s) => s.days >= 0).sort((a, b) => a.days - b.days)[0];
}

/** One line of context under each count. */
function subtitleFor(value: TileValue, rows: Row[], d: Dictionary): string {
  const w = d.ipos.tiles;
  if (value === "all") {
    const sme = rows.filter((row) => getIpoType(row.ipo) === "SME").length;
    return fill(w.boards, { mainboard: rows.length - sme, sme });
  }
  if (rows.length === 0) return w.noneNow;
  if (value === "Open") {
    const days = nearestStep(rows, "Close", "soonest")?.days ?? null;
    if (days === null) return w.closeDatesTba;
    return fill(w.closingSoonest, { when: whenText(whenOf(days), d) });
  }
  if (value === "Upcoming") {
    const next = nearestStep(rows, "Open", "soonest");
    return next ? fill(w.nextOpens, { when: whenText(whenOf(next.days, next.date), d) }) : d.common.datesTba;
  }
  if (value === "Closed") return closedSubtitle(rows, d);
  return listedSubtitle(rows, d);
}

/** Allotments due today, else the next allotment, else the next listing. */
function closedSubtitle(rows: Row[], d: Dictionary): string {
  const w = d.ipos.tiles;
  const allottingToday = rows.filter((row) => row.steps.some((s) => s.name === "Allot" && s.state === "today")).length;
  if (allottingToday > 0) return plural(w.allotmentsToday, allottingToday);

  const nextAllot = nearestStep(rows, "Allot", "soonest");
  if (nextAllot) return fill(w.nextAllotment, { when: whenText(whenOf(nextAllot.days, nextAllot.date), d) });

  const nextList = nearestStep(rows, "List", "soonest");
  return nextList ? fill(w.nextLists, { when: whenText(whenOf(nextList.days, nextList.date), d) }) : w.listingDatesTba;
}

/** How many listed above issue price, else when the latest one listed. */
function listedSubtitle(rows: Row[], d: Dictionary): string {
  const w = d.ipos.tiles;
  const gains = rows.map((row) => parseListingGain(row.ipo?.listing_gain)).filter((g): g is number => g !== null);
  if (gains.length > 0) return fill(w.listedAbove, { up: gains.filter((g) => g > 0).length, total: gains.length });

  const latest = nearestStep(rows, "List", "latest");
  return latest ? fill(w.latestListed, { date: latest.date }) : w.listingDatesUnknown;
}

/** Clickable status tiles, each with its count and one line of context. The active tile is ink; clicking it again clears the filter. */
export function StatusTiles({ rows, value, onChange }: { rows: Row[]; value: TileValue; onChange: (status: TileValue) => void }) {
  const d = useT();
  return (
    <div role="group" aria-label={d.ipos.tiles.group} className="grid grid-cols-2 gap-2 sm:grid-cols-5 sm:gap-3">
      {TILES.map((tile) => {
        const tileRows = rows.filter((row) => matchesStatus(row, tile));
        return (
          <Tile
            key={tile}
            label={tile === "all" ? d.common.all : statusWordOf(tile, d)}
            count={tileRows.length}
            subtitle={subtitleFor(tile, tileRows, d)}
            isLive={tile === "Open"}
            isActive={value === tile}
            onClick={() => onChange(value === tile ? "all" : tile)}
            isWide={tile === "all"}
          />
        );
      })}
    </div>
  );
}

/** One status button. The wide "All" tile puts its count on the right on phones. */
function Tile({ label, count, subtitle, isLive, isWide, isActive, onClick }: {
  label: string;
  count: number;
  subtitle: string;
  isLive: boolean;
  isWide: boolean;
  isActive: boolean;
  onClick: () => void;
}) {
  const quietText = isActive ? "text-primary-foreground/70" : "text-muted-foreground";
  return (
    <button
      type="button"
      aria-pressed={isActive}
      onClick={onClick}
      className={cn(
        "grid content-start rounded-xl border p-3 text-left press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:p-4",
        isActive ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground hover:border-primary/30 hover:bg-secondary/50",
        isWide && "col-span-2 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 sm:col-span-1 sm:grid-cols-1"
      )}
    >
      <span className={cn("flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.04em]", quietText)}>
        {isLive && <span aria-hidden className={cn("size-1.5 rounded-full", isActive ? "bg-score-bad-on-ink" : "bg-score-bad")} />}
        {label}
      </span>
      <span
        className={cn(
          "mt-1.5 font-mono text-3xl font-medium leading-none tabular-nums",
          isWide && "col-start-2 row-span-2 row-start-1 mt-0 sm:col-start-auto sm:row-span-1 sm:row-start-auto sm:mt-1.5"
        )}
      >
        {count}
      </span>
      <span className={cn("mt-2 text-xs leading-snug", quietText)}>{subtitle}</span>
    </button>
  );
}
