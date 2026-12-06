// Self-check: GMP against the listing, per IPO and in aggregate. Run with: node lib/ipo/tools/gmp-accuracy.check.mjs
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

// Resolves "@/..." to .ts files, as the Next bundler does.
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) specifier = new URL(`../../../${specifier.slice(2)}.ts`, import.meta.url).href;
    return nextResolve(specifier, context);
  },
});

const { gmpRowOf, gmpRowsOf, pointedRight, median, summaryOf, bySubscription, sortRows, filterRows, summaryByBoard, biggestListingGain } = await import("./gmp-accuracy.ts");
const { newestTimestamp } = await import("../format.ts");

const ipo = (name, fields) => ({ ipo: { upcoming_ipo_2025: name, slug: name.toLowerCase(), ipo_type: "SME", ...fields } });

// Shapes seen in the feed: "285 (+16.33%)", "₹718 (22.5%)", a bare "136" with no percent, no GMP at all.
const items = [
  ipo("Watrana", { gmp_price_band: "232 - 245", gmp_est_listing: "285 (+16.33%)", listing_price: "243", last_price: "220.5", total_sr: "12.4", gmp_updated_at: "2026-11-26T15:35:01.000Z", ipo_dates: { ipo_listing_date: "November 27, 2026" } }),
  { ...ipo("Bonfiglioli", { ipo_type: "Mainboard", gmp_price_band: "558-586", gmp_est_listing: "₹718 (22.5%)", listing_price: "586", total_sr: "140", gmp_updated_at: "2026-10-22T10:00:00Z", ipo_dates: { ipo_listing_date: "October 23, 2026" } }), analysis: {} },
  ipo("Mahanadi", { ipo_type: "Mainboard", gmp_price_band: "129 - 136", gmp_est_listing: "136", listing_price: "134", total_sr: "3", gmp_updated_at: "2026-11-27T15:35:00Z", ipo_dates: { ipo_listing_date: "November 27, 2026" } }),
  ipo("Maxwell", { gmp_price_band: "158", gmp_est_listing: "263 (66.46%)", listing_price: "300.2", last_price: "316", total_sr: "60", gmp_updated_at: "2026-11-07T04:00:00", ipo_dates: { ipo_listing_date: "November 6, 2026" } }),
  ipo("Core4", { gmp_price_band: "93", listing_price: "74.4", ipo_dates: { ipo_listing_date: "October 30, 2026" } }),
  ipo("Unlisted", { gmp_price_band: "100", gmp_est_listing: "110 (10%)" }),
];

// One row: GMP gain from the est. listing, listing gain on the issue, miss in points, since-listing on the last price.
const w = gmpRowOf(items[0], 6.5);
assert.deepEqual(
  [w.issue, w.listingPrice, w.gmpPct, w.listPct, w.miss, w.sincePct, w.subscription, w.score, w.board, w.late, w.hasAnalysis],
  [245, 243, 16.33, -0.82, -17.15, -10, 12.4, 6.5, "SME", false, false],
  "GMP said +16.33%, it listed at -0.82%: a 17.15 point miss, captured the day before listing",
);
assert.equal(pointedRight(w), false, "GMP showed a gain, it listed below issue");

const rows = gmpRowsOf(items, (item) => (item.analysis ? 7 : 0));
assert.deepEqual(rows.map((row) => row.name), ["Watrana", "Bonfiglioli", "Mahanadi", "Maxwell", "Core4"], "unlisted IPOs are dropped, order kept");
const [, bon, mah, max, core] = rows;
assert.deepEqual([bon.board, bon.gmpPct, bon.listPct, bon.score, bon.hasAnalysis, pointedRight(bon)], ["Mainboard", 22.5, 0, 7, true, false], "listed flat on a +22.5% GMP is a miss");
assert.deepEqual([mah.gmpPct, mah.listPct, mah.late, pointedRight(mah)], [0, -1.47, true, true], "a bare est. price gives 0%; GMP 0 and a loss point the same way; captured listing evening is late");
assert.deepEqual([max.miss, max.late, pointedRight(max)], [23.54, true, true], "a capture with no offset is UTC, 09:30 IST the day after listing");
assert.deepEqual([core.gmpPct, core.miss, core.late, pointedRight(core)], [null, null, false, false], "no GMP on record");

assert.equal(median([]), null);
assert.equal(median([3, 1, 2]), 2);
assert.equal(median([4, 1, 2, 3]), 2.5);

const s = summaryOf(rows);
assert.deepEqual(
  { listed: s.listed, withGmp: s.withGmp, leftOut: s.leftOut, hits: s.hits, hitRate: s.hitRate, over: s.over, below: s.below, belowWithGain: s.belowWithGain, late: s.late },
  { listed: 5, withGmp: 4, leftOut: 1, hits: 2, hitRate: 50, over: 3, below: 3, belowWithGain: 1, late: 2 },
);
assert.equal(s.medianMiss, 19.83, "median of 17.15, 22.5, 1.47, 23.54");
assert.equal(s.medianGain, -0.82, "listing gains -0.82, 0, -1.47, 90, -20");
assert.deepEqual([s.from, s.to], ["October 23, 2026", "November 27, 2026"]);
assert.equal(summaryOf([]).hitRate, null);
assert.equal(summaryOf(rows, 7).leftOut, 3, "two listed IPOs had no issue price, so never became rows");

assert.deepEqual(
  bySubscription(rows).map((band) => [band.key, band.count, band.medianGain, band.below]),
  [["under10", 1, -1.47, 1], ["to50", 1, -0.82, 1], ["to100", 1, 90, 0], ["over100", 1, 0, 0]],
  "Core4 has no subscription figure, so it sits in no band",
);

assert.equal(sortRows(rows, "latest"), rows);
assert.deepEqual(sortRows(rows, "gain").map((row) => row.name), ["Maxwell", "Bonfiglioli", "Watrana", "Mahanadi", "Core4"]);
assert.deepEqual(sortRows(rows, "miss").map((row) => row.name), ["Maxwell", "Bonfiglioli", "Watrana", "Mahanadi", "Core4"], "biggest miss either way first, no GMP last");
assert.deepEqual(sortRows(rows, "since").map((row) => row.name).slice(0, 2), ["Maxwell", "Watrana"], "rows without a last price sink");

assert.deepEqual(filterRows(rows, "Mainboard", "").map((row) => row.name), ["Bonfiglioli", "Mahanadi"]);
assert.deepEqual(filterRows(rows, "all", " maX ").map((row) => row.name), ["Maxwell"]);

assert.equal(newestTimestamp(rows.map((row) => row.gmpAt)), "2026-11-27T15:35:00.000Z");
assert.equal(newestTimestamp([]), null);
assert.equal(biggestListingGain(rows).name, "Maxwell");
assert.equal(biggestListingGain([]), null);
assert.deepEqual(summaryByBoard(rows).map(({ board, s }) => [board, s.listed]), [["Mainboard", 2], ["SME", 3]]);

console.log("gmp accuracy ok");
