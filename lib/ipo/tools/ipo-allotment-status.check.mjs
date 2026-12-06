// Self-check: grouping on the allotment status tool. Run with: node lib/ipo/tools/ipo-allotment-status.check.mjs
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

// Resolves "@/..." to .ts files, as the Next bundler does.
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) specifier = new URL(`../../../${specifier.slice(2)}.ts`, import.meta.url).href;
    return nextResolve(specifier, context);
  },
});

const { allotmentGroups, allotmentSummary, exampleRow, exchangesOf, groupOf, isoDay } = await import("./ipo-allotment-status.ts");

const now = new Date("2026-12-06T13:00:00Z"); // 18:30 IST, past 5 PM: still "today", never "out" early
const row = (name, dates, extra = {}) => ({ _id: name, ipo: { upcoming_ipo_2025: name, slug: name.toLowerCase(), ipo_dates: dates, ...extra }, analysis: null });

assert.deepEqual([groupOf(null), groupOf(2), groupOf(0), groupOf(-1)], ["soon", "soon", "today", "recent"]);
assert.deepEqual(exchangesOf("BSE, NSE"), ["BSE", "NSE"]);
assert.deepEqual(exchangesOf("NSE SME"), ["NSE"]);
assert.deepEqual(exchangesOf("bse sme"), ["BSE"], "case-insensitive");
assert.deepEqual(exchangesOf(undefined), ["BSE", "NSE"], "unknown listing shows both, no guess");
assert.equal(isoDay("10/12/2026"), "2026-12-10", "day-first dates");
assert.equal(isoDay("TBA"), null);

const g = allotmentGroups(
  {
    closed: [
      row("Today", { basis_of_allotment: "2026-12-06", ipo_listing_date: "2026-12-09" }),
      row("Later", { basis_of_allotment: "2026-12-09" }),
      row("Tomorrow", { basis_of_allotment: "2026-12-07" }, { ipo_details: { ipo_listing: "NSE SME" } }),
      row("Undated", { ipo_close_date: "2026-12-05" }),
      row("Stale", { ipo_close_date: "2026-10-01" }),
      row("Done", { basis_of_allotment: "2026-12-04" }),
    ],
    past: [
      row("Listed", { basis_of_allotment: "2026-11-27", ipo_listing_date: "2026-12-01", ipo_close_date: "2026-11-26", refunds: "2026-11-28" }),
      row("Old", { basis_of_allotment: "2026-11-10", ipo_listing_date: "2026-11-13" }),
    ],
  },
  now
);
const names = (list) => list.map((r) => r.name);
assert.deepEqual(names(g.today), ["Today"], "after 5 PM the day's allotment is still today");
assert.deepEqual(names(g.soon), ["Tomorrow", "Later", "Undated"], "soonest first, undated last");
assert.deepEqual(names(g.recent), ["Done", "Listed"], "most recent first; 14 days after listing drops off; stale undated dropped");
assert.deepEqual(g.soon[0].exchanges, ["NSE"]);
assert.equal(g.today[0].slug, null, "no analysis, no link");

assert.deepEqual(allotmentSummary(g), { today: ["Today"], tomorrow: ["Tomorrow"], next: null });
assert.equal(allotmentSummary({ today: [], soon: [g.soon[2], g.soon[1]], recent: [] }).next.name, "Later", "next skips undated");
assert.equal(exampleRow(g)?.name, "Listed", "first row with every timeline date");

console.log("allotment status ok");
