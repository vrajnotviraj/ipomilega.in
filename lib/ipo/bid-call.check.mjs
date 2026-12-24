// Self-check: the Apply, Avoid or Wait call. Run with: node lib/ipo/bid-call.check.mjs
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) specifier = new URL(`../../${specifier.slice(2)}.ts`, import.meta.url).href;
    return nextResolve(specifier, context);
  },
});

const { getBidCall } = await import("./bid-call.ts");

const dateInDays = (days) => new Date(Date.now() + days * 86_400_000).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
const callOf = (days, total, rest) => getBidCall({ ipo_dates: { ipo_close_date: dateInDays(days) }, total_sr: total, ...rest })?.call ?? null;

assert.equal(callOf(3, undefined), "wait", "no bids yet");
assert.equal(callOf(1, "4.99"), "wait", "thin before the closing day");
assert.equal(callOf(1, "5"), "apply", "strong before the closing day");
assert.equal(callOf(0, "4.99"), "avoid", "thin on the closing day");
assert.equal(callOf(-1, "1,241.22"), "apply", "strong after close");
assert.equal(callOf(-1, undefined), null, "closed with no figure");
assert.equal(callOf(-1, "50", { listing_price: "120" }), null, "listed");
assert.equal(callOf(-3, "4.44", { ipo_dates: { ipo_close_date: dateInDays(-3), ipo_listing_date: dateInDays(0) } }), null, "listing day, before its price is stored");
assert.equal(callOf(-3, "4.44", { ipo_dates: { ipo_close_date: dateInDays(-3), ipo_listing_date: dateInDays(1) } }), "avoid", "the day before listing");
assert.equal(getBidCall({ total_sr: "50" }), null, "no closing date");

console.log("bid-call: all checks passed");
