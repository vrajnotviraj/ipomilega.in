import { ChevronDown } from "lucide-react";
import { useT } from "@/lib/i18n/client";
import { fill } from "@/lib/i18n/locales";
import { APPLY_FROM } from "@/lib/ipo/listing-call/bid-call";
import { cn } from "@/lib/utils";
import { CHIP_KEYS, LISTED_SORTS, matchesShow } from "@/components/ipos/model/listed";
import type { Filters, ListedSort, Row } from "@/components/ipos/model/types";

type Props = { rows: Row[]; filters: Filters; onChange: (next: Partial<Filters>) => void };

/** Filter chips with their counts, and the order. One sideways-scrolling line on phones. */
export function ListedFilters({ rows, filters, onChange }: Props) {
  const d = useT();
  const w = d.ipos.listedFilters;
  return (
    <div className="-mx-4 mt-5 flex items-center gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:px-0 *:shrink-0">
      <div role="group" aria-label={w.label} className="contents">
        {[null, ...CHIP_KEYS].map((show) => (
          <button
            key={show ?? "all"}
            type="button"
            aria-pressed={filters.show === show}
            onClick={() => onChange({ show })}
            className={cn(
              "h-10 shrink-0 whitespace-nowrap rounded-full border px-3.5 text-sm font-medium press",
              filters.show === show ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground hover:border-primary/30 hover:text-foreground"
            )}
          >
            {show === null ? d.common.all : fill(w.chips[show], { times: APPLY_FROM })}{" "}
            <span className="font-mono text-[13px] tabular-nums">{rows.filter((row) => matchesShow(row, show, filters.gainAt)).length}</span>
          </button>
        ))}
      </div>
      <div className="relative -order-1 sm:order-none sm:ml-auto">
        <select
          aria-label={w.sort}
          value={filters.sort}
          onChange={(event) => onChange({ sort: event.target.value as ListedSort })}
          className="h-10 appearance-none rounded-full border border-input bg-card pl-4 pr-9 text-sm hover:border-primary/30"
        >
          {LISTED_SORTS.map((sort) => <option key={sort} value={sort}>{w.sorts[sort]}</option>)}
        </select>
        <ChevronDown aria-hidden className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" strokeWidth={2} />
      </div>
    </div>
  );
}
