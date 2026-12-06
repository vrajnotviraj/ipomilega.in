// Self-check: the live figures on the /tools hub cards. Run with: node lib/ipo/tools/hub.check.mjs
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

// Resolves "@/..." to .ts files, as the Next bundler does.
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) specifier = new URL(`../../../${specifier.slice(2)}.ts`, import.meta.url).href;
    return nextResolve(specifier, context);
  },
});

const { hubFigures, nextOpeningOf, openNowOf, quotaPreviewOf } = await import("./hub.ts");

const now = new Date("2026-12-06T06:00:00Z"); // 11:30 IST
const lot = (amount) => [{ application: "Retail (Min)", lot_size: "1", shares: "39", amount }];
const row = (ipo) => ({ ipo: { upcoming_ipo_2025: "X", ipo_dates: {}, ...ipo } });
const empty = { live: [], upcoming: [], closed: [], past: [] };
const noQuota = { ipos: [], rumoured: [], buyBefore: [] };

const none = hubFigures(empty, noQuota, now);
assert.deepEqual(
  [none.updatedAt, none.lots, none.chances, none.nextAllotment, none.listing, none.allotmentsToday, none.quota.nextBuyDate],
  [null, null, null, null, null, 0, null],
  "no data, no figures"
);

const f = hubFigures(
  {
    live: [
      row({ upcoming_ipo_2025: "A", slug: "a", rii_sr: "0.8", ipo_market_lot: lot("₹14,858"), subscription_captured_at: "2026-12-06T04:00:00" }),
      row({ upcoming_ipo_2025: "B", slug: "b", rii_sr: "12.4", subscription_captured_at: "2026-12-06T05:10:00Z" }),
    ],
    upcoming: [row({ upcoming_ipo_2025: "C" })],
    closed: [
      row({ upcoming_ipo_2025: "D", ipo_dates: { basis_of_allotment: "2026-12-06" } }),
      row({ upcoming_ipo_2025: "E", ipo_dates: { basis_of_allotment: "2026-12-09" } }),
      row({ upcoming_ipo_2025: "F", ipo_dates: { basis_of_allotment: "2026-12-08" } }),
    ],
    past: [row({ upcoming_ipo_2025: "G", listing_gain: "-4.2%" })],
  },
  {
    ipos: [{}, {}, {}],
    rumoured: [{}],
    buyBefore: [
      { lastBuyDate: "2026-12-04", lastBuyClosed: true },
      { lastBuyDate: "2026-12-10", lastBuyClosed: false },
      { lastBuyDate: "2026-12-08", lastBuyClosed: false },
    ],
  },
  now
);
assert.equal(f.updatedAt, "2026-12-06T05:10:00.000Z", "newest capture, offsetless read as UTC");
assert.deepEqual(f.quota, { count: 3, nextBuyDate: "2026-12-08" }, "soonest last day to buy still open");
assert.equal(f.quotaList, 4, "list counts rumours too");
assert.equal(f.planner, 3, "open plus upcoming");
assert.deepEqual(f.lots, { name: "A", amount: 14858 }, "first open IPO with a retail lot amount");
assert.deepEqual(f.chances, { name: "B", n: "12" }, "longest retail draw; undersubscribed skipped");
assert.equal(f.allotmentsToday, 1);
assert.deepEqual(f.nextAllotment, { name: "F", date: "2026-12-08" }, "soonest future allotment");
assert.deepEqual(f.listing, { name: "G", gain: -4.2 }, "losses are shown too");
assert.deepEqual(openNowOf([row({ slug: "a", closing_date: "2026-12-07" }), row({})], now).map((o) => o.slug), ["a"], "rows without a slug cannot deep-link");

const open = openNowOf(
  [
    row({ slug: "late", closing_date: "2026-12-09", rii_sr: "0.8" }),
    row({ slug: "soon", ipo_dates: { ipo_close_date: "2026-12-06" }, rii_sr: "12.4", gmp_price_gain: "18.5%", gmp_ipo_gmp: "20", ipo_market_lot: lot("₹14,858"), ipo_type: "SME" }),
    row({ slug: "nodate", rii_sr: "" }),
  ],
  now
);
assert.deepEqual(open.map((o) => o.slug), ["soon", "late", "nodate"], "closing soonest first, no close date last");
assert.deepEqual(
  [open[0].closesIn, open[0].sme, open[0].retail, open[0].oddsN, open[0].everyoneGetsALot, open[0].gmp, open[0].gmpGain, open[0].minBid],
  [0, true, 12.4, "12", false, 18.5, 780, 14858],
  "the answers on the card"
);
assert.deepEqual([open[1].oddsN, open[1].everyoneGetsALot, open[1].sme], [null, true, false], "undersubscribed: everyone gets a lot");
assert.deepEqual([open[2].retail, open[2].oddsN, open[2].everyoneGetsALot, open[2].minBid], [null, null, false, null], "no reading yet");

assert.deepEqual(
  nextOpeningOf(
    [
      row({ upcoming_ipo_2025: "Past", ipo_dates: { ipo_open_date: "2026-12-01" } }),
      row({ upcoming_ipo_2025: "Later", ipo_dates: { ipo_open_date: "2026-12-11" } }),
      row({ upcoming_ipo_2025: "Next", ipo_dates: { ipo_open_date: "2026-12-08" } }),
      row({ upcoming_ipo_2025: "Undated" }),
    ],
    now
  ).map((o) => [o.name, o.days]),
  [["Next", 2], ["Later", 5]],
  "dated openings ahead, soonest first"
);

const q = (id, lastBuyDate, lastBuyClosed = false) => ({ id, name: `IPO ${id}`, parents: [`Parent ${id}`], lastBuyDate, lastBuyClosed });
assert.deepEqual(
  quotaPreviewOf({ ipos: [q("u1", null), q("u2", null)], rumoured: [], buyBefore: [q("c", "2026-12-04", true), q("b", "2026-12-10"), q("a", "2026-12-08")] }).map((r) => [r.id, r.parent, r.lastBuyDate]),
  [["a", "Parent a", "2026-12-08"], ["b", "Parent b", "2026-12-10"], ["u1", "Parent u1", null]],
  "open last days to buy soonest first, then undated, three rows"
);

console.log("hub figures ok");
