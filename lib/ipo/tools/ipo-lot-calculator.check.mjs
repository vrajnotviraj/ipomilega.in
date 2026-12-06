// Self-check: the IPO lot calculator. Run with: node lib/ipo/tools/ipo-lot-calculator.check.mjs
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

// Resolves "@/..." to .ts files, as the Next bundler does.
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) specifier = new URL(`../../../${specifier.slice(2)}.ts`, import.meta.url).href;
    return nextResolve(specifier, context);
  },
});

const { lotPlan, lotsFor, rungPayment, upiMaxLots, lotIpos, defaultIndex } = await import("./ipo-lot-calculator.ts");

const row = (application, lot_size, shares, amount) => ({ application, lot_size, shares, amount });
const header = row("Application", "Lots", "Shares", "Amount");

// A mainboard table as the feed stores it (Encube Ethicals, 625-657).
const mainboard = {
  ipo_type: "Mainboard",
  price_band: "625-657",
  ipo_market_lot: [
    header,
    row("Retail Minimum", "1", "22", "14,454"),
    row("Retail Maximum", "13", "286", "1,87,902"),
    row("S-HNI Minimum", "14", "308", "2,02,356"),
    row("S-HNI Maximum", "69", "1518", "9,97,326"),
    row("B-HNI Minimum", "70", "1540", "10,11,780"),
  ],
};
const p = lotPlan(mainboard);
assert.deepEqual([p.lotShares, p.lotCost, p.sme, p.fromRows], [22, 14454, false, true]);
assert.deepEqual(p.rungs.map((r) => [r.tier, r.minLots, r.maxLots]), [["retail", 1, 13], ["shni", 14, 69], ["bhni", 70, null]]);

assert.deepEqual(lotsFor(p, 15000), { lots: 1, cost: 14454, tier: "retail", short: 0, minLots: 1, minCost: 14454, cutOff: true, upi: true });
assert.equal(lotsFor(p, 50000).lots, 3, "floor(50,000 / 14,454)");
assert.deepEqual([lotsFor(p, 10000).lots, lotsFor(p, 10000).tier, lotsFor(p, 10000).short], [0, null, 4454], "short of one lot");
assert.equal(lotsFor(p, 200000).tier, "retail", "13 lots, ₹1,87,902");
const shni = lotsFor(p, 210000);
assert.deepEqual([shni.lots, shni.tier, shni.cutOff, shni.upi], [14, "shni", false, true], "sHNI: no cut-off, UPI still works");
const big = lotsFor(p, 600000);
assert.deepEqual([big.tier, big.upi], ["shni", false], "₹5 lakh+ needs ASBA");
assert.equal(lotsFor(p, 1100000).tier, "bhni");
assert.equal(lotsFor(p, -5).short, 14454, "negative amounts count as zero");
assert.equal(upiMaxLots(p), 34);
assert.deepEqual(p.rungs.map((r) => rungPayment(p, r)), ["upi", "split", "asba"]);

// SME: 2-lot minimum above ₹2 lakh, plain "HNI" rows.
const sme = {
  ipo_type: "SME",
  price_band: "114",
  ipo_market_lot: [
    header,
    row("Retail Minimum", "2", "2400", "2,73,600"),
    row("Retail Maximum", "2", "2400", "2,73,600"),
    row("HNI Minimum", "3", "3,600", "4,10,400"),
    row("HNI Maximum", "7", "8,400", "9,57,600"),
    row("B-HNI Minimum", "8", "9,600", "10,94,400"),
  ],
};
const s = lotPlan(sme);
assert.deepEqual([s.lotShares, s.lotCost, s.sme, s.fromRows], [1200, 136800, true, true]);
assert.deepEqual(s.rungs.map((r) => [r.minLots, r.maxLots]), [[2, 2], [3, 7], [8, null]]);
const oneLot = lotsFor(s, 150000);
assert.deepEqual([oneLot.lots, oneLot.short, oneLot.minLots, oneLot.minCost], [0, 123600, 2, 273600], "one SME lot is not an application");
const smeRetail = lotsFor(s, 300000);
assert.deepEqual([smeRetail.lots, smeRetail.tier, smeRetail.cutOff], [2, "retail", false], "SME retail is above ₹2 lakh, so no cut-off");

// No rows: worked out from the lot size and the upper band.
const computed = lotPlan({ ipo_type: "Mainboard", price_band: "₹123.00 - ₹130.00", ipo_market_lot: [], ipo_details: { lot_size: "115 Shares" } });
assert.deepEqual([computed.lotCost, computed.fromRows], [14950, false]);
assert.deepEqual(computed.rungs.map((r) => [r.minLots, r.maxLots]), [[1, 13], [14, 66], [67, null]]);

// A financials table in the lot field and no lot size: nothing to show.
assert.equal(lotPlan({ price_band: "", ipo_market_lot: [row("Assets", "586.96", "435.66", "")], ipo_details: { lot_size: "0 Shares" } }), null);

// The list and the default pick.
const ipos = lotIpos({
  live: [
    { ipo: { ...sme, upcoming_ipo_2025: "S", slug: "s", ipo_dates: { ipo_close_date: "2026-12-07" } } },
    { ipo: { ...mainboard, upcoming_ipo_2025: "M", slug: "m", ipo_dates: { ipo_close_date: "2026-12-08" } }, analysis: {} },
  ],
  upcoming: [{ ipo: { upcoming_ipo_2025: "Empty", ipo_market_lot: [] } }, { ipo: { ...mainboard, upcoming_ipo_2025: "U", open_date: "2026-12-10" } }],
});
assert.deepEqual(ipos.map((i) => [i.name, i.open, i.date, i.analysis, i.slug]), [["S", true, "2026-12-07", false, "s"], ["M", true, "2026-12-08", true, "m"], ["U", false, "2026-12-10", false, null]], "IPOs without a plan are left out");
assert.equal(defaultIndex(ipos, 15000), 1, "the soonest-closing open IPO that ₹15,000 covers");
assert.equal(defaultIndex(ipos.slice(0, 1), 15000), 0, "else the first");
console.log("ipo lot calculator ok");
