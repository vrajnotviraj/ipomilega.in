// Self-check for the IPO date parser. Run with: node lib/ipo/format.check.mjs
import assert from "node:assert/strict";
import { allotmentOddsN, applicationLabel, boardLabel, daysFromToday, formatIssueSize, formatIstTimestamp, getMarketLotRows, ipoIssueSize, getAllotmentCheckUrl, getPriceBand, isPastFivePmIst, isPastLastBuyIst, isSubscriptionMoving, getUseOfProceeds, lastListing, parseIpoDate } from "./format.ts";

assert.equal(getPriceBand({ price_band: "-", ipo_details: { ipo_price_band: "1,065 to 1,119 Per Share" } }), "1,065-1,119");
assert.equal(getPriceBand({ price_band: "₹63.00" }), "63");
assert.equal(getPriceBand({ price_band: "[●] to [●]" }), null);
assert.equal(getPriceBand({ price_band: "N/A" }), null);

const ymd = (date) => date && [date.getFullYear(), date.getMonth() + 1, date.getDate()];
const thisYear = new Date().getFullYear();

assert.equal(parseIpoDate("TBA"), null);
assert.equal(parseIpoDate("-"), null);
assert.equal(parseIpoDate(""), null);
assert.equal(parseIpoDate("2026"), null);
assert.equal(parseIpoDate("January 2026"), null);
assert.equal(parseIpoDate("June"), null);
assert.deepEqual(ymd(parseIpoDate("12 June")), [thisYear, 6, 12]);
assert.deepEqual(ymd(parseIpoDate("June 12, 2026")), [2026, 6, 12]);
assert.deepEqual(ymd(parseIpoDate("12/06/2026")), [2026, 6, 12]);
assert.deepEqual(ymd(parseIpoDate("2026-06-12")), [2026, 6, 12]);

const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
assert.equal(daysFromToday(today), 0);
assert.equal(daysFromToday("TBA"), null);

// Bidding shuts, and allotment comes out, at 5 PM IST (11:30 UTC).
assert.equal(isPastFivePmIst("2026-10-05", new Date("2026-10-05T11:29:59Z")), false);
assert.equal(isPastFivePmIst("2026-10-05", new Date("2026-10-05T11:30:00Z")), true);
assert.equal(isPastFivePmIst("2026-10-05", new Date("2026-10-04T18:29:59Z")), false);
assert.equal(isPastFivePmIst("2026-10-05", new Date("2026-10-05T18:30:00Z")), true);
assert.equal(isPastFivePmIst("2026-10-06", new Date("2026-10-05T12:00:00Z")), false);
assert.equal(isPastFivePmIst("TBA"), null);
// Buying the parent stops counting at 3:30 PM IST (10:00 UTC) on the last day to buy.
assert.equal(isPastLastBuyIst("2026-12-12", new Date("2026-12-12T09:59:00Z")), false);
assert.equal(isPastLastBuyIst("2026-12-12", new Date("2026-12-12T10:01:00Z")), true);
assert.equal(isPastLastBuyIst("2026-12-12", new Date("2026-12-13T00:00:00Z")), true);
assert.equal(isPastLastBuyIst(null), null);

// isSubscriptionMoving: a provisional reading is final once bidding closes; an unknown close date keeps "so far".
assert.equal(isSubscriptionMoving({ subscription_is_provisional: true, closing_date: "2099-01-01" }), true);
assert.equal(isSubscriptionMoving({ subscription_is_provisional: true, ipo_dates: { ipo_close_date: "2020-01-01" } }), false);
assert.equal(isSubscriptionMoving({ subscription_is_provisional: true }), true);
assert.equal(isSubscriptionMoving({ subscription_is_provisional: false, closing_date: "2099-01-01" }), false);
assert.equal(daysFromToday("2026-12-12", new Date("2026-12-10T06:00:00Z")), 2);
const allotsOct5 = { ipo_dates: { basis_of_allotment: "2026-10-05" } };
assert.equal(getAllotmentCheckUrl(allotsOct5, new Date("2026-10-05T11:29:59Z")), null);
assert.match(getAllotmentCheckUrl(allotsOct5, new Date("2026-10-05T11:30:00Z")), /bseindia/);

assert.match(formatIstTimestamp("2026-09-30T10:05:29.019Z"), /^30 Sept?, 15:35 IST$/);
assert.match(formatIstTimestamp("2026-09-26T09:17:28.747836"), /^26 Sept?, 14:47 IST$/);
assert.equal(formatIstTimestamp("not a date"), null);

const aOne = getUseOfProceeds({ issue: {
  objects: [{ purpose: "Repay borrowings", amount_cr: 250, percent: 70.42 }, { purpose: "General Corporate Purposes", amount_cr: 75.86, percent: 21.37 }],
  fresh_issue_cr: 355, offer_for_sale_cr: 50 } });
assert.equal(aOne.items.length, 2);
assert.deepEqual(Object.keys(aOne), ["items", "freshCr", "ofsCr"], "no source or capture time reaches the card");
assert.deepEqual([aOne.freshCr, aOne.ofsCr], [355, 50]);
// A blank GCP amount stays null, so the card reads "Not stated".
const nullGcp = getUseOfProceeds({ issue: { objects: [{ purpose: "Capex", amount_cr: 40.03, percent: null }, { purpose: "GCP", amount_cr: null, percent: null }] } });
assert.equal(nullGcp.items[1].amount_cr, null);
assert.equal(nullGcp.freshCr, null);
// OFS-only: no items, fresh 0, still shown.
assert.deepEqual(getUseOfProceeds({ issue: { fresh_issue_cr: 0, offer_for_sale_cr: 120 } }).items, []);
// A fresh issue with an OFS but no objects list is not OFS-only, and there is nothing to list.
assert.equal(getUseOfProceeds({ issue: { fresh_issue_cr: 145, offer_for_sale_cr: 33 } }), null);
assert.equal(getUseOfProceeds({ issue: {} }), null);
assert.equal(getUseOfProceeds({}), null);

assert.deepEqual(lastListing({ price_band: "34", last_price: "51" }), { price: 51, gain: 50 });
assert.deepEqual(lastListing({ ipo_price: "100", last_price: "80" }), { price: 80, gain: -20 });
assert.deepEqual(lastListing({ ipo_price: "70", last_price: "58.225" }), { price: 58.225, gain: -16.82 });
assert.deepEqual(lastListing({ price_band: "34" }), { price: null, gain: null });
assert.deepEqual(lastListing({ price_band: "558-586", last_price: "574.5" }), { price: 574.5, gain: -1.96 }, "gain on the upper band");

// allotmentOddsN: the N in "1 in N".
assert.equal(allotmentOddsN(null), null);
assert.equal(allotmentOddsN(0.8), "1");
assert.equal(allotmentOddsN(4.26), "4.3");
assert.equal(allotmentOddsN(1234.4), "1,234");

// boardLabel: translates the two boards, passes anything else through.
assert.equal(boardLabel({ mainboard: "मेनबोर्ड", sme: "SME" }, "Mainboard"), "मेनबोर्ड");
assert.equal(boardLabel({ mainboard: "मेनबोर्ड", sme: "SME" }, "N/A"), "N/A");

const hindi = { minimum: "न्यूनतम", maximum: "अधिकतम", retail: "रिटेल", shareholder: "शेयरहोल्डर", employee: "कर्मचारी" };
assert.equal(applicationLabel(hindi, "Retail Minimum"), "रिटेल न्यूनतम");
assert.equal(applicationLabel(hindi, "S-HNI Maximum"), "S-HNI अधिकतम");
assert.equal(applicationLabel(hindi, "Individual investors (Retail) (Min)"), "रिटेल (न्यूनतम)");

assert.equal(formatIssueSize("58,94,400 shares (agg. up to 55 Cr)"), "Approx 55 Crores");
assert.equal(formatIssueSize("Approx 175 Crores, 1,76,83,000 Equity Shares"), "Approx 175 Crores, 1,76,83,000 Equity Shares");
assert.equal(ipoIssueSize({ ipo_size: "Approx 60 Crores", ipo_details: { issue_size: "Approx [●] Crores" } }), "Approx 60 Crores");
assert.equal(ipoIssueSize({ ipo_size: "Approx 60 Crores", ipo_details: { issue_size: "Approx [●] Crores, 1,43,00,000 Equity Shares" } }), "Approx 60 Crores");
assert.equal(ipoIssueSize({ ipo_size: "Approx 59.5 Crores", ipo_details: { issue_size: "Approx 60.12 Crores" } }), "Approx 60.12 Crores");
assert.equal(ipoIssueSize({ ipo_details: { issue_size: "1,43,00,000 Equity Shares" } }), "1,43,00,000 Equity Shares");
assert.equal(ipoIssueSize({ ipo_size: "429.07 Cr.", ipo_details: { issue_size: "Approx 0.00 Cr" } }), "429.07 Cr.", "a zero size is a missing one");

console.log("ipo-format checks passed");

const lotRows = [
  { application: "Individual investors (Retail) (Min)", shares: "87" },
  { application: "Individual investors (Retail) (Max)", shares: "1,131" },
  { application: "S-HNI Minimum", shares: "1218" },
  { application: "S-HNI Maximum", shares: "5742" },
];
assert.equal(getMarketLotRows(lotRows, "retail").min?.shares, "87");
assert.equal(getMarketLotRows(lotRows, "retail").max?.shares, "1,131");
assert.equal(getMarketLotRows(lotRows, "s[- ]?hni").max?.shares, "5742");
assert.equal(applicationLabel({ minimum: "न्यूनतम", maximum: "अधिकतम", retail: "रिटेल", shareholder: "s", employee: "e" }, "Retail (Max)"), "रिटेल (अधिकतम)");

// Day-wise subscription: the last reading of each IST day, oldest first; captured_at wins, rows without a total are skipped.
{
  const { subscriptionByDay } = await import("./format.ts");
  const days = subscriptionByDay([
    { observed_at: "2026-12-01T05:00:00Z", categories: { total: 0.4, rii: 0.9 } },
    { observed_at: "2026-12-01T12:00:00Z", categories: { total: 1.2, rii: 2.1 } },
    // 19:00 UTC on the 1st is 00:30 IST on the 2nd.
    { observed_at: "2026-12-01T19:00:00Z", categories: { total: 1.3 } },
    { observed_at: "2026-12-03T14:00:00Z", captured_at: "2026-12-02T11:30:00Z", categories: { total: 5.6 }, is_provisional: false },
    { observed_at: "2026-12-03T15:00:00Z", categories: {} },
    { observed_at: "bad", categories: { total: 9 } },
  ]);
  assert.deepEqual(days.map((d) => [d.day, d.categories.total, d.final]), [["2026-12-01", 1.2, false], ["2026-12-02", 5.6, true]]);
  assert.deepEqual(subscriptionByDay([]), []);
}
