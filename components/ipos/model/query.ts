import type { StepName } from "@/components/ipo-shared/lifecycle/lifecycle";
import { STAGES, type Filters, type Row, type Stage } from "@/components/ipos/model/types";

export const PAGE_SIZE = 10;

/** The dated step of that name. */
export const stepOf = (row: Row, name: StepName) => row.steps.find((step) => step.name === name && step.days !== null);

/** The first stage that has IPOs. */
export const firstStageOf = (rows: Row[]): Stage => STAGES.find((stage) => rows.some((row) => row.stage === stage)) ?? "Open";

/** Rows on the chosen board whose name matches the search. */
export function matchBoardAndSearch(rows: Row[], { board, query }: Pick<Filters, "board" | "query">): Row[] {
  const search = query.trim().toLowerCase();
  return rows.filter((row) => (board === "all" || row.board === board) && row.name.toLowerCase().includes(search));
}

/** The filters after typing a search: stays on the current stage if it has a match, else moves to the first stage, or board, that does. */
export function searchFor(query: string, rows: Row[], filters: Filters): Filters {
  const next: Filters = { ...filters, query, show: null };
  if (!query.trim()) return next;

  const board = matchBoardAndSearch(rows, next).length > 0 ? next.board : "all";
  const found = matchBoardAndSearch(rows, { board, query });
  if (found.length === 0) return next;

  const isOnStage = found.some((row) => row.stage === next.stage);
  return { ...next, board, stage: isOnStage ? next.stage : firstStageOf(found) };
}
