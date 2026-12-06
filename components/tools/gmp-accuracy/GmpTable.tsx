"use client";

import { useState } from "react";
import { SearchX } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/input";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { ProgressLink } from "@/components/progress/ProgressLink";
import { ScorePill } from "@/components/ipos/table/ScorePill";
import { BOARDS, boardLabel, formatIpoDate, formatRupees, formatTimes, gainColor, type Board } from "@/lib/ipo/format";
import { filterRows, gainText as pct, NONE, SORTS, sortRows, type GmpRow, type Sort } from "@/lib/ipo/tools/gmp-accuracy";
import { TOOL_TD, TOOL_TH as TH } from "@/components/tools/styles";
import { useT } from "@/lib/i18n/client";
import { fill } from "@/lib/i18n/locales";

const TD = `${TOOL_TD} font-mono tabular-nums`;

/** The filters and the table. The server renders it unfiltered, latest listing first, so the whole dataset is in the HTML. */
export function GmpTable({ rows }: { rows: GmpRow[] }) {
  const { common: c, toolGmpAccuracy: d } = useT();
  const w = d.table;
  const [board, setBoard] = useState<Board | "all">("all");
  const [sort, setSort] = useState<Sort>("latest");
  const [query, setQuery] = useState("");
  const points = (miss: number | null) => (miss === null ? NONE : fill(w.points, { value: pct(miss).replace("%", "") }));
  const shown = sortRows(filterRows(rows, board, query), sort);
  const boardOptions = [
    { value: "all" as const, label: w.all, count: rows.length },
    ...BOARDS.map((value) => ({ value, label: boardLabel(c.board, value), count: rows.filter((row) => row.board === value).length })),
  ];

  return (
    <div>
      <div role="search" aria-label={w.filters} className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-end">
        <div className="min-w-0">
          <p className="mb-1.5 text-sm font-medium text-foreground">{w.board}</p>
          <SegmentedControl label={w.board} options={boardOptions} value={board} onChange={setBoard} />
        </div>
        <div className="min-w-0">
          <p className="mb-1.5 text-sm font-medium text-foreground">{w.sort}</p>
          <SegmentedControl label={w.sort} options={SORTS.map((value) => ({ value, label: w.sorts[value] }))} value={sort} onChange={setSort} />
        </div>
        <div className="min-w-0 lg:ml-auto lg:w-64">
          <label htmlFor="gmp-search" className="mb-1.5 block text-sm font-medium text-foreground">{w.search}</label>
          <Input id="gmp-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} className="h-11" autoComplete="off" />
        </div>
      </div>
      <p aria-live="polite" className="mt-3 font-mono text-xs tabular-nums text-muted-foreground">{fill(w.showing, { count: shown.length, total: rows.length })}</p>

      {shown.length === 0 ? (
        <div className="mt-4"><EmptyState icon={SearchX} title={w.noMatchTitle} hint={w.noMatchHint} /></div>
      ) : (
        <table className="mt-2 w-full border-collapse text-sm">
          <caption className="mb-3 max-w-[65ch] text-left text-xs text-pretty text-muted-foreground">{w.caption}</caption>
          <thead className="border-b border-border">
            <tr>
              <th scope="col" className={TH}>{w.ipo}</th>
              <th scope="col" className={`${TH} hidden lg:table-cell`}>{w.issue}</th>
              <th scope="col" className={`${TH} text-right`}>{w.gmp}</th>
              <th scope="col" className={`${TH} text-right`}>{w.listed}</th>
              <th scope="col" className={`${TH} hidden text-right sm:table-cell`}>{w.miss}</th>
              <th scope="col" className={`${TH} hidden text-right md:table-cell`}>{w.since}</th>
              <th scope="col" className={`${TH} hidden text-right lg:table-cell`}>{w.subscription}</th>
              <th scope="col" className={`${TH} hidden text-right lg:table-cell`}>{w.score}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {shown.map((row) => (
              <tr key={`${row.slug ?? row.name}-${row.listedOn}`}>
                <th scope="row" className="py-3 pr-4 text-left align-top font-medium text-foreground">
                  {row.hasAnalysis && row.slug ? <ProgressLink href={`/analysis/${row.slug}`} className="underline-grow">{row.name}</ProgressLink> : row.name}
                  <span className="mt-0.5 flex flex-wrap gap-x-2 text-xs font-normal text-muted-foreground">
                    {row.board && <span className="font-medium uppercase tracking-[0.04em]">{boardLabel(c.board, row.board)}</span>}
                    {row.listedOn && <span className="font-mono tabular-nums">{fill(w.listedOn, { date: formatIpoDate(row.listedOn, true) ?? row.listedOn })}</span>}
                    <span className="font-mono tabular-nums sm:hidden">{w.miss} {points(row.miss)}</span>
                  </span>
                </th>
                <td className={`${TD} hidden lg:table-cell`}>{formatRupees(row.issue)}</td>
                <td className={`${TD} text-right ${row.gmpPct === null ? "font-sans text-muted-foreground" : gainColor(row.gmpPct)}`}>{row.gmpPct === null ? w.noGmp : pct(row.gmpPct)}</td>
                <td className={`${TD} text-right font-medium ${gainColor(row.listPct)}`}>{pct(row.listPct)}</td>
                <td className={`${TD} hidden text-right text-foreground sm:table-cell`}>{points(row.miss)}</td>
                <td className={`${TD} hidden text-right md:table-cell ${gainColor(row.sincePct)}`}>{pct(row.sincePct)}</td>
                <td className={`${TD} hidden text-right text-foreground lg:table-cell`}>{row.subscription === null ? NONE : formatTimes(row.subscription)}</td>
                <td className={`${TD} hidden text-right lg:table-cell`}>{row.score > 0 ? <ScorePill value={row.score} /> : <span className="text-muted-foreground">{NONE}</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
