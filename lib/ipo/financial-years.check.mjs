// Self-check: ratios from full years only. Run with: node lib/ipo/financial-years.check.mjs
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) specifier = new URL(`../../${specifier.slice(2)}.ts`, import.meta.url).href;
    return nextResolve(specifier, context);
  },
});

const { debtToEquity, fullYears, periodTime, returnsOnNetWorth, revenueCagr, withoutMisprints } = await import("./financial-years.ts");

const year = (period_ended, revenue, profit_after_tax, rest) => ({ period_ended, revenue, profit_after_tax, ...rest });
const bls = [
  year("31 Mar 2024", "301.50", "7.52", { net_worth: "46.83", total_borrowing: "93.77" }),
  year("31 Mar 2025", "336.70", "21.14", { net_worth: "67.94", total_borrowing: "73.92" }),
  year("31 Mar 2026", "354.41", "27.01", { net_worth: "94.93", total_borrowing: "51.72" }),
  year("30 Jun 2026", "107.81", "10.23", { net_worth: "105.17", total_borrowing: "62.91" }),
];

assert.equal(revenueCagr(bls).toFixed(1), "8.4", "BLS Polymers, without its June quarter");
assert.equal(debtToEquity(bls, "0.61", 0.9).toFixed(2), "0.54");
assert.equal(returnsOnNetWorth(bls).onClosing.toFixed(1), "28.5");
assert.equal(new Date(periodTime("Jun 2025")).getMonth(), 5, "a month name is not read as March");
assert.deepEqual(fullYears([year("2023", "1"), year("2025", "1"), year("2026", "1")]).map((y) => y.year), [2025, 2026], "stops at a missing year");
assert.equal(revenueCagr([year("2025 (Consolidated)", "10"), year("2026 (Standalone)", "5")]), null, "mixed basis");
assert.equal(revenueCagr([year("31 Mar 2026", "10"), year("30 Jun 2026", "5")]), null, "one full year");
assert.equal(debtToEquity([], "52.07", "0.52"), 0.52, "skips a misprinted ratio");
assert.equal(debtToEquity([], "[.]", null), null);

const bonfiglioli = [year("Dec 2023", "1701.80"), year("Dec 2024", "1861.16"), year("Dec 2025", "2023.59"), year("June 2026", "1139.17")];
assert.equal(revenueCagr(bonfiglioli).toFixed(1), "9.0", "years ending in December");
assert.deepEqual(fullYears([year("31 Mar 2025", "10"), year("31 Dec 2025", "9")]).map((y) => y.year), [2025], "nine months to December is a part year");

const profitsOf = (rows) => withoutMisprints(rows).map((row) => row.profit_after_tax);
assert.deepEqual(profitsOf([year("2026", "537.67", "45.51", { expense: "575.22" }), year("2026", "10", "-2", { expense: "12" }), year("2026", "12", "2", { expense: "10" }), year("2026", "12", "2")]), ["", "-2", "2", "2"], "drops only a profit made on a loss");
const netWorthsOf = (rows) => withoutMisprints(rows).map((row) => row.net_worth);
assert.deepEqual(netWorthsOf([{ net_worth: "3.87", reserves_and_surplus: "8.38" }, { net_worth: "89.27", reserves_and_surplus: "90.66" }, { net_worth: "15.04" }]), [undefined, "89.27", "15.04"], "drops a net worth well below its reserves");

// Tonbo Imaging, June 2026: the source printed the assets as the revenue.
assert.equal(withoutMisprints([{ period_ended: 'June 2026', revenue: '782.87', expense: '61.07', profit_after_tax: '-17.74', assets: '782.87' }])[0].revenue, '');

console.log("financial-years: all checks passed");
