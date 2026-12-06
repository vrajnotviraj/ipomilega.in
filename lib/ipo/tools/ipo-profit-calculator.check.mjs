// Self-check: the IPO profit calculator's charges, tax and rows. Run with: node lib/ipo/tools/ipo-profit-calculator.check.mjs
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

// Resolves "@/..." to .ts files, as the Next bundler does.
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) specifier = new URL(`../../../${specifier.slice(2)}.ts`, import.meta.url).href;
    return nextResolve(specifier, context);
  },
});

const { profitOf, profitRowOf, profitRowsOf, rateWithCess, parseFields } = await import("./ipo-profit-calculator.ts");
const { newestTimestamp } = await import("../format.ts");

// A gain: 39 shares bought at 380, sold at 412.
const gain = profitOf({ issue: 380, sell: 412, shares: 39 });
assert.equal(gain.gross, 1248);
assert.equal(gain.turnover, 16068);
assert.equal(gain.charges.stt, 16.07, "STT 0.1% of the sell value");
assert.equal(gain.charges.dp, 15.93);
assert.equal(gain.charges.total, 32.58);
assert.equal(gain.taxableGain, 1231.49, "charges other than STT reduce the gain");
assert.equal(gain.tax, 256, "20% plus 4% cess");
assert.equal(gain.rate, 20.8);
assert.equal(gain.net, 959.42);

// Brokerage carries GST.
const broker = profitOf({ issue: 380, sell: 412, shares: 39, brokerage: 20 });
assert.equal(broker.charges.gst, 3.69);

// A loss: no tax, the charges add to it.
const loss = profitOf({ issue: 500, sell: 470, shares: 30 });
assert.equal(loss.gross, -900);
assert.equal(loss.tax, 0);
assert.ok(loss.net < -900 && loss.net === loss.gross - loss.charges.total, "a loss keeps every charge");

// The basic exemption toggle: unused limit soaks up the gain.
assert.equal(profitOf({ issue: 380, sell: 412, shares: 39, otherIncome: 0 }).tax, 0, "no other income: the gain is under the limit");
assert.equal(profitOf({ issue: 100, sell: 200, shares: 5000, otherIncome: 350000 }).tax, 93589, "only the unused ₹50,000 is used: (5,00,000 - 52.16 charges - 50,000) x 20.8%");
assert.equal(profitOf({ issue: 380, sell: 412, shares: 39, otherIncome: 900000 }).tax, 256, "income over the limit: nothing to use");

// Long-term: 12.5% plus cess above ₹1.25 lakh.
const long = profitOf({ issue: 100, sell: 300, shares: 1000, longTerm: true, dp: 0 });
assert.equal(long.rate, 13);
assert.equal(long.tax, 9749, "(2,00,000 - 10.87 charges - 1,25,000) x 13%");
assert.equal(profitOf({ issue: 380, sell: 412, shares: 39, longTerm: true }).tax, 0, "small long-term gain is exempt");

// Rows: listed sells at the listing price, others at the GMP estimate; per-lot shares from the minimum application.
const lot = (lots, shares) => [{ application: "Retail (Min)", lot_size: String(lots), shares: String(shares), amount: "₹1" }];
const listed = profitRowOf({ ipo: { upcoming_ipo_2025: "L", slug: "l", gmp_price_band: "361-380", listing_price: "₹412.00", ipo_market_lot: lot(1, 39), ipo_dates: { ipo_listing_date: "2026-12-04" } }, analysis: {} }, "listed");
assert.deepEqual([listed.issue, listed.sell, listed.source, listed.lotShares, listed.lots, listed.gmp, listed.hasAnalysis], [380, 412, "listing", 39, 1, null, true]);
const sme = profitRowOf({ ipo: { upcoming_ipo_2025: "S", gmp_price_band: "100", gmp_ipo_gmp: "-5", gmp_est_listing: "95 (-5%)", ipo_market_lot: lot(2, 2400), gmp_updated_at: "2026-12-05T08:00:00" } }, "closed");
assert.deepEqual([sme.sell, sme.source, sme.gmp, sme.lotShares, sme.lots], [95, "gmp", -5, 1200, 2], "SME: two lots of 1,200; losses stay in");
assert.equal(profitRowOf({ ipo: { upcoming_ipo_2025: "N", gmp_price_band: "100", ipo_market_lot: lot(1, 10) } }, "live"), null, "no GMP, no sell price");
assert.equal(profitRowOf({ ipo: { upcoming_ipo_2025: "U", gmp_price_band: "100", ipo_market_lot: lot(1, 10) } }, "listed"), null, "listed without a listing price");

const rows = profitRowsOf({
  closed: [{ ipo: { upcoming_ipo_2025: "S", gmp_price_band: "100", gmp_est_listing: "95 (-5%)", ipo_market_lot: lot(2, 2400), gmp_updated_at: "2026-12-05T08:00:00" } }],
  live: [{ ipo: { upcoming_ipo_2025: "O", gmp_price_band: "50", gmp_est_listing: "60 (20%)", ipo_market_lot: lot(1, 300), gmp_updated_at: "2026-12-06T04:00:00Z" } }],
  past: Array.from({ length: 10 }, (_, i) => ({ ipo: { upcoming_ipo_2025: `P${i}`, gmp_price_band: "100", listing_price: "110", ipo_market_lot: lot(1, 10) } })),
});
assert.deepEqual(rows.map((row) => row.stage).join(","), "closed,live" + ",listed".repeat(8), "listing soon, open now, then eight listings");
assert.equal(newestTimestamp(rows.map((row) => row.gmpAt)), "2026-12-06T04:00:00.000Z");
const bare = profitRowOf({ ipo: { upcoming_ipo_2025: "B", ipo_type: "SME", gmp_price_band: "100", gmp_est_listing: "120 (20%)", ipo_details: { lot_size: "1200" } } }, "live");
assert.deepEqual([bare.lotShares, bare.lots], [1200, 2], "SME without rows: the 2-lot minimum, as the lot calculator says");

assert.deepEqual([rateWithCess(0.2), rateWithCess(0.125)], [20.8, 13]);
const fields = { issue: "380", sell: "412", lotShares: "39", lots: 2, longTerm: false, brokerage: "0", dp: "15.93", exempt: false, otherIncome: "" };
assert.deepEqual(parseFields(fields).input, { issue: 380, sell: 412, shares: 78, longTerm: false, brokerage: 0, dp: 15.93, otherIncome: null });
const bad = parseFields({ ...fields, issue: "", lotShares: "1.5", exempt: true, otherIncome: "x" });
assert.deepEqual([bad.input, bad.invalid.issue, bad.invalid.lotShares, bad.invalid.otherIncome, bad.invalid.sell], [null, true, true, true, false]);
assert.equal(parseFields({ ...fields, issue: "1,000" }).input.issue, 1000, "commas are read");

console.log("ipo profit calculator ok");
