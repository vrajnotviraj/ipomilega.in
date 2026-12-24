// Self-check: the checks on the company; one without its figures is left out. Run with: node lib/ipo/trap-checks.check.mjs
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) specifier = new URL(`../../${specifier.slice(2)}.ts`, import.meta.url).href;
    return nextResolve(specifier, context);
  },
});

const { getTrapChecks } = await import("./trap-checks.ts");
const { withPlausibleOffer } = await import("./format.ts");

const year = (period_ended, revenue, profit_after_tax, rest) => ({ period_ended, revenue, profit_after_tax, ...rest });
const tripledProfit = [
  year("31 Mar 2024", "301.50", "7.52", { net_worth: "46.83", total_borrowing: "93.77" }),
  year("31 Mar 2025", "336.70", "21.14", { net_worth: "67.94", total_borrowing: "73.92" }),
];
const statuses = (ipo, analysis) => Object.fromEntries(getTrapChecks(ipo, analysis).map((check) => [check.id, check.status]));

assert.deepEqual(
  statuses(
    { issue: { fresh_issue_cr: 49, offer_for_sale_cr: 51, objects: [{ purpose: "General Corporate Purposes", amount_cr: 20 }] }, ipo_valuation: { priceearning_pe_ratio: "60.55x" } },
    { company_name: "Acme Limited", financialReport: tripledProfit, fundamentals: { business_model: "Makes polymers.", offer_structure: { promoters_selling: true } } }
  ),
  { sellerShare: "flag", promotersSelling: "flag", profitJump: "flag", lastYearResult: "clear", debt: "clear", priceToEarnings: "flag", generalPurposes: "flag" }
);
assert.deepEqual(
  statuses(
    { issue: { fresh_issue_cr: 100, offer_for_sale_cr: 0, objects: [{ purpose: "Acquisitions and general corporate purposes", amount_cr: 30 }] }, ipo_valuation: { priceearning_pe_ratio: "-43.94x", debt_to_equity_ratio: "3.93" } },
    { company_name: "Acme Finance Limited", financialReport: [year("2025", "10", "-2"), year("2026", "12", "-1")], fundamentals: {} }
  ),
  { sellerShare: "clear", promotersSelling: "clear", lastYearResult: "flag" }
);

// AceVector: every year's loss is stored without its minus sign.
const unsignedLosses = [year("2025", "406.77", "126.31", { expense: "453.75" }), year("2026", "537.67", "45.51", { expense: "575.22" })];
assert.deepEqual(statuses({}, { company_name: "AceVector Limited", financialReport: unsignedLosses }), {}, "no profit check on a loss shown as a profit");

// Vaibhav Vyapaar: the source printed the whole 42.10 Cr issue as the offer for sale.
const vaibhav = { fresh_issue_cr: 39.99, offer_for_sale_cr: 42.1, objects: [{ purpose: "General Corporate Purpose", amount_cr: 4.89 }] };
const vaibhavStatuses = statuses({ issue: withPlausibleOffer(vaibhav, "Approx 42.10 Crores") }, { company_name: "Vaibhav Vyapaar Limited" });
assert.equal(vaibhavStatuses.sellerShare, undefined);
assert.equal(vaibhavStatuses.generalPurposes, undefined);
assert.equal(withPlausibleOffer(vaibhav, "82 Cr"), vaibhav, "parts that add up are kept");
assert.equal(withPlausibleOffer(vaibhav, "74,06,000 shares"), vaibhav, "a share count says nothing about crores");

console.log("trap-checks: all checks passed");
