import { whenOf } from "@/components/ipo-shared/lifecycle/lifecycle";
import { whenText } from "@/components/ipo-shared/lifecycle/LifecycleTrack";
import { useT } from "@/lib/i18n/client";
import { fill, plural } from "@/lib/i18n/locales";
import { stepOf } from "@/components/ipos/model/query";
import type { Row } from "@/components/ipos/model/types";

/** "26 Dec 2026: 12 IPOs open to bid. 3 close today.", or when the next IPO opens while none is open. */
export function TodayLine({ rows, today }: { rows: Row[]; today: string }) {
  const d = useT();
  const w = d.ipos.today;
  const open = rows.filter((row) => row.stage === "Open");
  const closeToday = open.filter((row) => stepOf(row, "Close")?.days === 0).length;
  const nextOpening = Math.min(...rows.filter((row) => row.stage === "Upcoming").map((row) => stepOf(row, "Open")?.days ?? Infinity));

  return (
    <p className="mt-3 text-muted-foreground">
      <span className="font-mono text-[15px] tabular-nums">{today}:</span>{" "}
      {open.length > 0 ? plural(w.open, open.length) : w.noneOpen}
      {closeToday > 0 && <> <span className="highlight font-medium text-foreground">{plural(w.closeToday, closeToday)}</span></>}
      {open.length === 0 && nextOpening < Infinity && <> {fill(w.nextOpens, { when: whenText(whenOf(nextOpening), d) })}</>}
    </p>
  );
}
