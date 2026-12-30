import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { IpoLogo } from "@/components/ipo-shared/IpoLogo";
import { ThinQibFlag } from "@/components/ipo-shared/ThinQibFlag";
import { CallPill } from "@/components/ipo-shared/listing-call/BidCallPill";
import { ProgressLink } from "@/components/progress/ProgressLink";
import { useT } from "@/lib/i18n/client";
import { fill } from "@/lib/i18n/locales";
import { boardLabel } from "@/lib/ipo/format";
import { cn } from "@/lib/utils";
import { stepOf } from "@/components/ipos/model/query";
import type { Row, Stage } from "@/components/ipos/model/types";
import { COLUMNS } from "@/components/ipos/stages/columns";
import { ColumnTitles } from "@/components/ipos/stages/ColumnTitles";
import { STAGE_FIGURES } from "@/components/ipos/stages/figures";
import { RowDetails } from "@/components/ipos/stages/RowDetails";
import { ScorePill } from "@/components/ipos/stages/ScorePill";

/** A white panel with its column titles on top and one row per IPO. */
export function IpoRows({ stage, rows }: { stage: Stage; rows: Row[] }) {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <ColumnTitles stage={stage} />
      <ul className="divide-y divide-border">
        {rows.map((row) => <IpoRow key={row.id} stage={stage} row={row} />)}
      </ul>
    </div>
  );
}

/** Company, the stage's figures and our call or score. The row opens the analysis, the arrow unfolds dates and details. */
function IpoRow({ stage, row }: { stage: Stage; row: Row }) {
  const w = useT().ipos.table;
  const [isOpen, setIsOpen] = useState(false);
  const Figures = STAGE_FIGURES[stage];
  const detailsId = `details-${row.id}`;

  return (
    <li>
      <div className={cn("relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 py-3 pl-4 pr-2 lg:gap-x-6 lg:pl-5", COLUMNS[stage], row.slug && "transition-colors hover:bg-secondary/60")}>
        <Company row={row} />
        <div className="col-start-1 row-start-2 flex items-center gap-6 lg:contents"><Figures row={row} /></div>
        {stage !== "Listed" && (
          <div className="col-start-2 row-start-1 justify-self-end pr-2 lg:col-auto lg:row-auto lg:pr-0">
            {stage === "Upcoming" ? <ScorePill value={row.score} /> : <CallPill call={row.bidCall} />}
          </div>
        )}
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={detailsId}
          aria-label={fill(w.details, { name: row.name })}
          onClick={() => setIsOpen(!isOpen)}
          className="relative z-1 col-start-2 row-start-2 grid size-11 place-items-center justify-self-end rounded-full text-muted-foreground press hover:bg-secondary hover:text-foreground lg:col-auto lg:row-auto"
        >
          <ChevronDown aria-hidden className={cn("size-4.5 transition-transform duration-(--duration-slow) ease-(--ease-spring)", isOpen && "rotate-180")} strokeWidth={2} />
        </button>
      </div>
      <div id={detailsId} hidden={!isOpen}>{isOpen && <RowDetails row={row} />}</div>
    </li>
  );
}

/** Logo, name and board, with the listing date once listed. The name's link covers the whole row. */
function Company({ row }: { row: Row }) {
  const d = useT();
  const listing = stepOf(row, "List");
  return (
    <div className={cn("flex min-w-0 items-center gap-3", row.stage === "Listed" && "col-span-2 lg:col-span-1")}>
      <IpoLogo src={row.logo} name={row.name} />
      <div className="min-w-0">
        <h3 className="font-bold leading-tight tracking-[-0.015em] text-foreground">
          {row.slug ? (
            <ProgressLink href={`/analysis/${row.slug}`} className="underline-offset-4 after:absolute after:inset-0 hover:underline">{row.name}</ProgressLink>
          ) : (
            row.name
          )}
        </h3>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-muted-foreground">
          <p>
            {boardLabel(d.common.board, row.board)}
            {row.stage === "Listed" && listing && <>, {fill(d.ipos.table.listedOn, { date: listing.date })}</>}
          </p>
          <ThinQibFlag percent={row.thinQib} />
        </div>
      </div>
    </div>
  );
}
