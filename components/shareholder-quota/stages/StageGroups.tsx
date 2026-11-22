import { BuyBeforeTile } from "@/components/shareholder-quota/tiles/BuyBeforeTile";
import { QuotaTile } from "@/components/shareholder-quota/tiles/QuotaTile";
import { RumourTile } from "@/components/shareholder-quota/tiles/RumourTile";
import { TILE_ROWS } from "@/components/shareholder-quota/tiles/parts";
import { desktopColumns } from "@/components/shareholder-quota/stages/columns";
import { t } from "@/lib/i18n/server";
import { cn } from "@/lib/utils";
import type { BuyBeforeIpo, QuotaIpo } from "@/lib/queries/shareholder-quota";

type BuyGroup = { id: "buy"; ipos: BuyBeforeIpo[] };
export type Group = BuyGroup | { id: "approved" | "filed" | "rumoured" | "closed" | "listed"; ipos: QuotaIpo[] };

// Tailwind only finds whole class names, so each span is written out.
const MD_SPAN = ["", "md:col-span-1", "md:col-span-2"];
const LG_SPAN = ["", "lg:col-span-1", "lg:col-span-2", "lg:col-span-3"];
const XL_SPAN = ["", "xl:col-span-1", "xl:col-span-2", "xl:col-span-3", "xl:col-span-4"];

/** Buy before first, on a row of its own since it is the one stage to act on. The rest share one grid: a stage spans as many columns as it has tiles, so small stages share a row and their tiles line up. */
export function StageGroups({ groups }: { groups: Group[] }) {
  const buy = groups.find((group): group is BuyGroup => group.id === "buy");
  const rest = groups.filter((group) => group.id !== "buy");
  const xlCols = desktopColumns(rest.map((group) => group.ipos.length));
  return (
    <div className="grid gap-y-10">
      {buy && (
        <section id="buy" aria-labelledby="buy-title" className="scroll-mt-24">
          <StageHeading group={buy} />
          <ul className="mt-3 grid gap-4">
            {buy.ipos.map((ipo) => (
              <BuyBeforeTile key={ipo.id} ipo={ipo} />
            ))}
          </ul>
        </section>
      )}
      {rest.length > 0 && (
        <div className={cn("grid gap-x-4 gap-y-10 md:grid-cols-2 lg:grid-cols-3", xlCols === 4 && "xl:grid-cols-4")}>
          {rest.map((group) => (
            <StageGroup key={group.id} group={group} xlCols={xlCols} />
          ))}
        </div>
      )}
    </div>
  );
}

/** One stage on the shared grid: its heading, count and hint, then its tiles. */
function StageGroup({ group, xlCols }: { group: Group; xlCols: number }) {
  const { id, ipos } = group;
  const span = (cols: number) => Math.min(ipos.length, cols);
  const tileRows = (cols: number) => Math.ceil(ipos.length / cols) * TILE_ROWS;
  const rows = {
    "--t": tileRows(1), "--t-md": tileRows(2), "--t-lg": tileRows(3), "--t-xl": tileRows(xlCols),
    "--g": tileRows(1) + 1, "--g-md": tileRows(2) + 1, "--g-lg": tileRows(3) + 1, "--g-xl": tileRows(xlCols) + 1,
  } as React.CSSProperties;
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      style={rows}
      className={cn(
        "row-span-(--g) grid scroll-mt-24 grid-cols-subgrid grid-rows-subgrid gap-y-3 md:row-span-(--g-md) lg:row-span-(--g-lg) xl:row-span-(--g-xl)",
        MD_SPAN[span(2)], LG_SPAN[span(3)], XL_SPAN[span(xlCols)]
      )}
    >
      <div className="col-span-full min-w-0 self-end">
        <StageHeading group={group} />
      </div>
      <ul className="col-span-full row-span-(--t) grid grid-cols-subgrid grid-rows-subgrid gap-y-4 md:row-span-(--t-md) lg:row-span-(--t-lg) xl:row-span-(--t-xl)">
        {group.ipos.map((ipo) => (group.id === "rumoured" ? <RumourTile key={ipo.id} ipo={ipo} /> : <QuotaTile key={ipo.id} ipo={ipo} />))}
      </ul>
    </section>
  );
}

/** The stage name with its count, and the hint in full: it says how sure the stage is, so it is never cut. */
function StageHeading({ group: { id, ipos } }: { group: Group }) {
  const d = t().quota.sections[id];
  return (
    <>
      <h2 id={`${id}-title`} className="flex items-baseline gap-2 font-display text-lg font-bold tracking-[-0.015em] text-foreground sm:text-xl">
        {d.title}
        <span className="font-mono text-sm font-medium tabular-nums text-muted-foreground">{ipos.length}</span>
      </h2>
      <p className="mt-1 max-w-[65ch] text-sm text-pretty text-muted-foreground">{d.hint}</p>
    </>
  );
}
