// Self-check: the headline year and its label. Run with: node components/analysis/sections/financials/financial-figures.check.mjs
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) specifier = new URL(`../../../../${specifier.slice(2)}.ts`, import.meta.url).href;
    return nextResolve(specifier, context);
  },
});

const { getFinancialHighlights, partYear, sortReports } = await import("./financial-figures.ts");

const words = { common: { na: "N/A" }, analysis: { financials: {} } };
const year = (period_ended, revenue, profit_after_tax) => ({ period_ended, revenue, profit_after_tax, assets: "-" });
const highlightsOf = (rows) => {
  const { reports, dated } = sortReports(rows);
  return getFinancialHighlights(reports, dated, words);
};

const blankLatest = highlightsOf([year("2026", "-", "-"), year("2025", "150.49", "11.02"), year("2024", "100", "5")]);
assert.equal(blankLatest.period, "31 Mar 2025", "skips a year with no figures");
assert.equal(blankLatest.highlights[0].value, "₹150 Cr");
assert.equal(blankLatest.previousPeriod, "31 Mar 2024");

const standalone = highlightsOf([year("2025 (Standalone)", "10", "1"), year("2026 (Standalone)", "12", "2")]);
assert.equal(standalone.period, "31 Mar 2026", "a year with its basis ends in March");
assert.deepEqual(sortReports([year("2026", "-", "-")]).reports, []);

assert.deepEqual(partYear([year("31 MAR 2026", "626", "29"), year("30 Sep 2026", "657", "44")]), { period: "Sep 26", months: 6 });
assert.equal(partYear([year("30 Sep 2025", "1", "1"), year("31 Mar 2026", "2", "2")]), null, "a full year is not a part year");
assert.equal(partYear([year("31 Dec 2024", "1", "1"), year("31 Dec 2025", "2", "2")]), null, "a company whose year ends in December");

console.log("financial-figures: all checks passed");
