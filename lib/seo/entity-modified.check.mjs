// Self-check for the date an IPO page last changed. Run with: node lib/seo/entity-modified.check.mjs
import assert from "node:assert/strict";
import "#lib/at-paths.mjs";

const { entityModifiedAt } = await import("./entity-modified.ts");

const edited = "2026-10-01T06:00:00.000Z";
const reading = "2026-10-03T13:30:00.000Z";
const ipo = { subscription_captured_at: reading, ipo_dates: { ipo_listing_date: "2026-10-08" } };

assert.equal(entityModifiedAt(edited, undefined), edited);
assert.equal(entityModifiedAt(edited, ipo), reading, "the listing date does not count before a listing price is in");
assert.equal(entityModifiedAt(edited, { ...ipo, listing_price: "120" }), new Date(2026, 9, 8).toISOString());
assert.equal(entityModifiedAt("2026-12-18T00:00:00.000Z", { ...ipo, listing_price: "120" }), "2026-12-18T00:00:00.000Z", "a later edit wins");
assert.equal(entityModifiedAt(undefined, {}), undefined);
console.log("entity-modified: ok");
