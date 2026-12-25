import { LISTED_SORTS, isShow } from "@/components/ipos/model/listed";
import { STAGES, type Filters, type ListedSort, type Stage } from "@/components/ipos/model/types";

const STAGE_PARAM: Record<Stage, string> = { Open: "live", Upcoming: "upcoming", Closed: "closed", Listed: "past" };

/** /ipos for page 1, /ipos/<n> for a later page of the listed IPOs. */
export const ipoPagePath = (page: number) => (page === 1 ? "/ipos" : `/ipos/${page}`);

/** The address of a page of the listed IPOs. */
export const listedPagePath = (page: number) => (page === 1 ? `/ipos?filter=${STAGE_PARAM.Listed}` : ipoPagePath(page));

export const defaultFilters = (stage: Stage): Filters => ({ stage, board: "all", query: "", gainAt: "listingDay", show: null, sort: "newest" });

/** The filters a link describes: ?filter=past&board=SME&gain=today&show=up25&sort=gainHigh, or ?q=tata. Unknown values fall back to the defaults. */
export function filtersFromQuery(params: URLSearchParams, defaultStage: Stage): Filters {
  const board = params.get("board");
  const show = params.get("show");
  const sort = params.get("sort") as ListedSort;
  return {
    stage: STAGES.find((stage) => STAGE_PARAM[stage] === params.get("filter")) ?? defaultStage,
    board: board === "Mainboard" || board === "SME" ? board : "all",
    query: params.get("q") ?? "",
    gainAt: params.get("gain") === "today" ? "tillToday" : "listingDay",
    show: isShow(show) ? show : null,
    sort: LISTED_SORTS.includes(sort) ? sort : "newest",
  };
}

/** The address for the filters and page, leaving out anything at its default. */
export function pathFromFilters({ stage, board, query, gainAt, show, sort }: Filters, page: number, defaultStage: Stage): string {
  const params = new URLSearchParams();
  if (board !== "all") params.set("board", board);
  if (query.trim()) params.set("q", query.trim());
  if (stage === "Listed") {
    if (gainAt === "tillToday") params.set("gain", "today");
    if (show) params.set("show", show);
    if (sort !== "newest") params.set("sort", sort);
    if (params.size === 0 && page > 1) return ipoPagePath(page);
  }
  if (stage !== defaultStage) params.set("filter", STAGE_PARAM[stage]);
  return params.size > 0 ? `/ipos?${params}` : "/ipos";
}
