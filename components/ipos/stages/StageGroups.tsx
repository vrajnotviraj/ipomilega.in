import { groupByNextStep } from "@/components/ipo-shared/lifecycle/group-by-next-step";
import { useT } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";
import type { Row, Stage } from "@/components/ipos/model/types";
import { ColumnTitles } from "@/components/ipos/stages/ColumnTitles";
import { IpoRows } from "@/components/ipos/stages/IpoRows";

/** What ranks IPOs within a group, highest first: our score before bids come in, demand after. */
const rankOf = (row: Row) => (row.stage === "Upcoming" ? row.score : (row.subscribed ?? -1));

/** IPOs of one stage under headings such as "Closes today", soonest first. */
export function StageGroups({ stage, rows }: { stage: Exclude<Stage, "Listed">; rows: Row[] }) {
  const d = useT();
  const ranked = [...rows].sort((a, b) => rankOf(b) - rankOf(a));
  return (
    <>
      <ColumnTitles stage={stage} />
      {groupByNextStep(ranked, (row) => row.nextSteps, d).map(({ caption, date, isToday, items }) => (
        <section key={caption} className="mt-5">
          <h2 className="mb-2.5 flex items-center gap-2.5 font-bold tracking-[-0.01em] text-foreground">
            <span className={cn(isToday && "rounded-full bg-brand-accent px-2.5 py-0.5")}>{caption}</span>
            {date && <span className="font-mono text-sm font-normal tabular-nums text-muted-foreground">{date}</span>}
          </h2>
          <IpoRows stage={stage} rows={items} />
        </section>
      ))}
    </>
  );
}
