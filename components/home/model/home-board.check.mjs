// Checks which IPOs the home page shows, and in what order. Run with: node components/home/model/home-board.check.mjs
import assert from "node:assert/strict";
import "#lib/at-paths.mjs";

const { homeBoardOf, sharedStep } = await import("./home-board.ts");

const dateIn = (days) => new Date(Date.now() + days * 86_400_000).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
/** An IPO whose dates are given as days from today. */
const ipoOf = (name, { open = -9, close = -6, allot, list, size = "10 Cr.", type = "Mainboard", ...figures } = {}) => ({
  _id: name,
  analysis: null,
  ipo: {
    upcoming_ipo_2025: name, ipo_type: type, ipo_size: size, ...figures,
    ipo_dates: { ipo_open_date: dateIn(open), ipo_close_date: dateIn(close), basis_of_allotment: allot === undefined ? "" : dateIn(allot), ipo_listing_date: list === undefined ? "" : dateIn(list) },
  },
});
const boardOf = (buckets, board = "Mainboard") => homeBoardOf({ live: [], upcoming: [], closed: [], past: [], ...buckets }, board);
const names = (ipos) => ipos.map((ipo) => ipo.name).join(" ");

const { open } = boardOf({
  live: [
    ipoOf("late", { close: 2, total_sr: "90" }), ipoOf("small", { close: 1, total_sr: "5", size: "20 Cr." }), ipoOf("big", { close: 1, total_sr: "5", size: "1,300 Cr." }),
    ipoOf("hot", { close: 1, total_sr: "42.69" }), ipoOf("noBids", { close: 1 }), ipoOf("sme", { close: 0, type: "SME" }),
  ],
});
assert.equal(names(open), "hot big small noBids late", "closing first, then most subscribed, then biggest");
assert.equal(open[1].sizeCr, 1300, "commas in the size");
assert.equal(sharedStep(open, "Close"), null, "closing days differ");
assert.equal(sharedStep(open.slice(0, 2), "Close").days, 1);

const { soon, later } = boardOf({ upcoming: [ipoOf("d6", { open: 6 }), ipoOf("d5", { open: 5 }), ipoOf("d1", { open: 1 })] });
assert.deepEqual([names(soon), names(later)], ["d1 d5", "d6"], "opening soon ends five days ahead");

const { closed, nextEvents } = boardOf({
  closed: [ipoOf("out", { allot: 0, list: 2 }), ipoOf("undated"), ipoOf("due", { allot: 2, list: 4 }), ipoOf("due2", { allot: 2, list: 3 })],
});
assert.equal(names(closed), "due2 due undated out", "allotment still to come first, then the next to list");
assert.deepEqual([nextEvents.step.days, nextEvents.allotments, nextEvents.listings], [2, 2, 1]);
assert.equal(boardOf({}).nextEvents, null, "nothing closed");

const past = [9, 3, 7, 1, 5, 8].map((days) => ipoOf(`d${days}`, { list: -days }));
assert.equal(names(boardOf({ past: [ipoOf("undated"), ...past] }).listed), "d1 d3 d5 d7 d8", "the five newest listings");
assert.equal(boardOf({ live: [ipoOf("sme", { type: "SME" })] }, "SME").open.length, 1);

const [split] = boardOf({ live: [ipoOf("split", { close: 0, rii_sr: "19.2", snii_sr: "73", bnii_sr: "0.4", total_sr: "20" })] }).open;
assert.deepEqual(split.odds, { retail: "19", shni: "73", bhni: "1" });
console.log("home-board.check ok");
