import { Building2 } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import { useT } from "@/lib/i18n/client";
import { listedRows } from "@/components/ipos/model/listed";
import { PAGE_SIZE } from "@/components/ipos/model/query";
import type { Filters, Row } from "@/components/ipos/model/types";
import { ListedFilters } from "@/components/ipos/results/ListedFilters";
import { Pager } from "@/components/ipos/results/Pager";
import { ResultsPanel } from "@/components/ipos/results/ResultsPanel";
import { ColumnTitles } from "@/components/ipos/stages/ColumnTitles";
import { IpoRows } from "@/components/ipos/stages/IpoRows";

type Props = { rows: Row[]; filters: Filters; page: number; onChange: (next: Partial<Filters>) => void; onPage: (page: number) => void };

/** Listed IPOs: how they did as a whole, filters, then the list a page at a time. A search shows only the list. */
export function ListedResults({ rows, filters, page, onChange, onPage }: Props) {
  const w = useT().ipos.page;
  const matching = listedRows(rows, filters);
  const pageRows = matching.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  return (
    <>
      {!filters.query.trim() && (
        <>
          <ResultsPanel rows={rows} filters={filters} onChange={onChange} />
          <ListedFilters rows={rows} filters={filters} onChange={onChange} />
        </>
      )}
      {matching.length === 0 ? (
        <EmptyState icon={Building2} title={w.noneFound} hint={w.tryAnother} />
      ) : (
        <>
          <ColumnTitles stage="Listed" />
          <div className="mt-2.5"><IpoRows stage="Listed" rows={pageRows} /></div>
          <Pager page={page} total={matching.length} onPage={onPage} />
        </>
      )}
    </>
  );
}
