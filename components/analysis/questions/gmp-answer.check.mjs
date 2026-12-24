// Self-check: how the GMP question is answered in every IPO state. Run with: node components/analysis/questions/gmp-answer.check.mjs
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) specifier = new URL(`../../../${specifier.slice(2)}.ts`, import.meta.url).href;
    return nextResolve(specifier, context);
  },
});

const { canStillBid, gmpAnswerOf } = await import("./gmp-answer.ts");

const dateInDays = (days) => new Date(Date.now() + days * 86_400_000).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
const closing = (days, rest) => ({ ipo_dates: { ipo_close_date: dateInDays(days) }, ...rest });
const listing = (days, rest) => ({ ipo_dates: { ipo_close_date: dateInDays(-5), ipo_listing_date: dateInDays(days) }, ...rest });

const check = (ipo, answer, canBid, state) => {
  assert.equal(gmpAnswerOf(ipo), answer, state);
  assert.equal(canStillBid(ipo), canBid, state);
};

check(closing(3), "call", true, "no bids yet");
check(closing(3, { total_sr: "" }), "call", true, "blank subscription");
check(closing(1, { total_sr: "2" }), "call", true, "bidding open");
check(closing(-1, { total_sr: "2" }), "call", false, "closed");
check(closing(-1), "noFigure", false, "closed with no figure");
check({}, "noDates", true, "nothing known");
check({ closing_date: "TBA", total_sr: "8" }, "noDates", true, "no closing date");
check(listing(-1, { listing_price: "120", total_sr: "8" }), "listed", false, "listed");
check(listing(0, { total_sr: "8" }), "priceAwaited", false, "listing day, before its price is stored");
check(listing(-1, { listing_price: "N/A" }), "priceAwaited", false, "listed with a price that is no figure");

console.log("gmp-answer: all checks passed");
