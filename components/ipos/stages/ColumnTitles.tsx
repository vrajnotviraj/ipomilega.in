import { useT } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";
import type { Stage } from "@/components/ipos/model/types";
import { COLUMNS, titlesOf } from "@/components/ipos/stages/columns";

/** Column titles on wide screens. Every cell carries its own label, so screen readers skip these. */
export function ColumnTitles({ stage }: { stage: Stage }) {
  return (
    <div aria-hidden className={cn("hidden gap-x-6 border-b border-border bg-secondary/60 py-2.5 pl-5 pr-2 text-[13px] text-muted-foreground lg:grid", COLUMNS[stage])}>
      {titlesOf(stage, useT()).map((title) => (
        <span key={title} className="not-first:text-right">{title}</span>
      ))}
    </div>
  );
}
