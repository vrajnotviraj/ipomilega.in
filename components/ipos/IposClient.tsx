"use client";

import { Suspense, useState } from "react";
import { Building2 } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import { QuotaTeaser } from "@/components/shareholder-quota/QuotaTeaser";
import { useT } from "@/lib/i18n/client";
import { ListHeader } from "@/components/ipos/header/ListHeader";
import { StageTabs, panelId, tabId } from "@/components/ipos/header/StageTabs";
import { FilterUrlSync } from "@/components/ipos/model/FilterUrlSync";
import { firstStageOf, matchBoardAndSearch, searchFor } from "@/components/ipos/model/query";
import { STAGES, type Filters, type Row, type Stage } from "@/components/ipos/model/types";
import { defaultFilters, filtersFromQuery, pathFromFilters } from "@/components/ipos/model/url";
import { ListedResults } from "@/components/ipos/results/ListedResults";
import { ResultsTeaser } from "@/components/ipos/results/ResultsTeaser";
import { StageGroups } from "@/components/ipos/stages/StageGroups";

type Props = { rows: Row[]; today: string; initialPage: number; quotaCount: number };

/** The list: a tab per stage, each showing the figures that matter at that stage. Search covers every stage. */
export default function IposClient({ rows, today, initialPage, quotaCount }: Props) {
  const w = useT().ipos;
  const firstStage = firstStageOf(rows);
  const [filters, setFilters] = useState<Filters>(defaultFilters(initialPage > 1 ? "Listed" : firstStage));
  const [page, setPage] = useState(initialPage);

  const isSearching = filters.query.trim() !== "";
  const matching = matchBoardAndSearch(rows, filters);
  const rowsAt = (stage: Stage) => matching.filter((row) => row.stage === stage);

  const showFilters = (next: Filters) => {
    setFilters(next);
    setPage(1);
  };
  const change = (next: Partial<Filters>) => showFilters({ ...filters, ...next });
  const search = (query: string) => showFilters(searchFor(query, rows, filters));
  const openLink = (params: URLSearchParams) => {
    const linked = filtersFromQuery(params, firstStage);
    showFilters(linked.query ? searchFor(linked.query, rows, linked) : linked);
  };

  return (
    <div className="mt-4">
      <Suspense fallback={null}>
        <FilterUrlSync path={pathFromFilters(filters, page, firstStage)} onLink={openLink} />
      </Suspense>

      <ListHeader rows={rows} today={today} filters={filters} onSearch={search} onBoard={(board) => change({ board })} />
      <StageTabs value={filters.stage} countOf={(stage) => rowsAt(stage).length} onChange={(stage) => change({ stage })} />

      {STAGES.map((stage) => (
        <div key={stage} role="tabpanel" id={panelId(stage)} aria-labelledby={tabId(stage)} hidden={stage !== filters.stage}>
          {rowsAt(stage).length === 0 ? (
            <EmptyState icon={Building2} title={isSearching ? w.page.noneFound : w.stages.none} hint={isSearching ? w.page.tryAnother : w.stages.seeOthers} />
          ) : stage === "Listed" ? (
            <ListedResults rows={rowsAt(stage)} filters={filters} page={page} onChange={change} onPage={setPage} />
          ) : (
            <StageGroups stage={stage} rows={rowsAt(stage)} />
          )}
          {stage === "Upcoming" && <div className="mt-6"><QuotaTeaser count={quotaCount} /></div>}
        </div>
      ))}

      {filters.stage !== "Listed" && !isSearching && <ResultsTeaser rows={rowsAt("Listed")} onOpen={() => change({ stage: "Listed" })} />}
    </div>
  );
}
