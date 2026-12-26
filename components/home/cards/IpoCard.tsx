import { Fragment, type ReactNode } from "react";
import { ProgressLink } from "@/components/progress/ProgressLink";
import { CardLogo } from "@/components/home/cards/CardLogo";
import type { HomeIpo } from "@/components/home/model/home-board";
import { boardLabel } from "@/lib/ipo/format";
import { t } from "@/lib/i18n/server";
import { cn } from "@/lib/utils";

type Figure = { label: string; value: string | null };

type IpoCardProps = {
  ipo: HomeIpo;
  chip?: ReactNode;
  /** The large figure on the left. */
  main: Figure;
  /** Stands in for the large figure while it is unknown. */
  missing?: string;
  /** Up to two smaller figures on the right. */
  side: Figure[];
  /** Two short facts under the line. */
  foot: [string, string];
};

// The three parts share rows across the grid, so they line up whatever the name's length.
const CARD = "row-span-3 grid grid-rows-subgrid gap-y-4 rounded-xl border border-border bg-card p-4 md:gap-y-5 md:p-5";

/** A home card: logo and name, the figures, then two facts. The whole card links to the analysis once there is one. */
export function IpoCard({ ipo, chip, main, missing, side, foot }: IpoCardProps) {
  const parts = (
    <>
      <div className="grid content-start gap-3.5">
        <div className="flex h-14 items-center justify-between gap-2.5">
          <CardLogo src={ipo.logo} name={ipo.name} />
          {chip}
        </div>
        <div>
          <h3 className="text-[17px] font-bold leading-[22px] tracking-[-0.02em]">{ipo.name}</h3>
          <p className="text-sm leading-[18px] text-muted-foreground">{boardLabel(t().common.board, ipo.board)}</p>
        </div>
      </div>
      <Figures main={main} missing={missing} side={side} />
      <div className="flex justify-between gap-3 border-t border-border pt-3.5 text-sm leading-5 text-muted-foreground">
        {foot.map((fact) => <span key={fact}>{fact}</span>)}
      </div>
    </>
  );
  if (!ipo.slug) return <article className={CARD}>{parts}</article>;
  return <ProgressLink href={`/analysis/${ipo.slug}`} className={cn(CARD, "card-lift")}>{parts}</ProgressLink>;
}

/** The large figure at the left edge and the smaller ones at the right, on shared baselines. */
function Figures({ main, missing, side }: Pick<IpoCardProps, "main" | "missing" | "side">) {
  const d = t().home.ipo;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] content-start items-baseline gap-x-4 whitespace-nowrap text-sm leading-5 tabular-nums text-muted-foreground">
      <span className={cn("col-start-1 row-start-1 font-display leading-[30px] proportional-nums", main.value ? "text-[26px] font-bold tracking-[-0.02em] [word-spacing:0.06em] text-foreground" : "text-[18px] font-medium")}>
        {main.value ?? missing ?? d.awaited}
      </span>
      <span className="col-start-1 row-start-2">{main.label}</span>
      {side.map(({ label, value }, index) => (
        <Fragment key={label}>
          <span className="col-start-2 min-w-[72px]" style={{ gridRow: index + 1 }}>{label}</span>
          <span className={cn("col-start-3 min-w-[68px] text-right", value && "font-semibold text-foreground")} style={{ gridRow: index + 1 }}>{value ?? d.awaited}</span>
        </Fragment>
      ))}
    </div>
  );
}
