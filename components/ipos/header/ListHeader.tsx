import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { useT } from "@/lib/i18n/client";
import { boardLabel } from "@/lib/ipo/format";
import { TodayLine } from "@/components/ipos/header/TodayLine";
import type { Filters, Row } from "@/components/ipos/model/types";

const BOARDS: Filters["board"][] = ["all", "Mainboard", "SME"];

type Props = { rows: Row[]; today: string; filters: Filters; onSearch: (query: string) => void; onBoard: (board: Filters["board"]) => void };

/** Title and today's line, with the search box and board choice beside them. */
export function ListHeader({ rows, today, filters, onSearch, onBoard }: Props) {
  const d = useT();
  const w = d.ipos.page;
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div>
        <h1 className="type-hero text-[34px] text-foreground sm:text-[44px]">{filters.stage === "Listed" ? w.listedHeading : w.heading}</h1>
        <TodayLine rows={rows} today={today} />
      </div>
      <div className="flex w-full items-center gap-2.5 sm:w-auto">
        <div className="relative min-w-0 flex-1 sm:w-64">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" strokeWidth={2} />
          <Input
            type="search"
            aria-label={w.searchLabel}
            placeholder={w.search}
            value={filters.query}
            onChange={(event) => onSearch(event.target.value)}
            className="h-11 rounded-full pl-10"
          />
        </div>
        <SegmentedControl
          label={w.board}
          options={BOARDS.map((value) => ({ value, label: value === "all" ? d.common.all : boardLabel(d.common.board, value) }))}
          value={filters.board}
          onChange={onBoard}
          className="h-11 shrink-0"
        />
      </div>
    </header>
  );
}
