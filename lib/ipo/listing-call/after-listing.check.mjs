// Self-check: the listing-day close against the issue price. Run with: node lib/ipo/listing-call/after-listing.check.mjs
import assert from "node:assert/strict";
import "#lib/at-paths.mjs";

const { closedBelowIssue } = await import("./after-listing.ts");

assert.equal(closedBelowIssue({ listing_close: "114", price_band: "114-120" }), true); // the top of the band is the issue price
assert.equal(closedBelowIssue({ listing_close: 120, price_band: "₹114.00 - ₹120.00" }), false);
assert.equal(closedBelowIssue({ listing_close: "1,150.5", price_band: "1,200" }), false); // a close we cannot read is never called below
assert.equal(closedBelowIssue({ listing_close: "95.5", price_band: "100" }), true);
assert.equal(closedBelowIssue({ listing_close: null, price_band: "100" }), false);
assert.equal(closedBelowIssue({ listing_close: "90", price_band: "" }), false);
console.log("after-listing: all checks passed");
