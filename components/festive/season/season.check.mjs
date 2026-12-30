// Checks the festive dates at each boundary, in IST. Run with: node components/festive/season/season.check.mjs
import assert from "node:assert/strict";

const { seasonAt } = await import("./season.ts");
const at = (time) => seasonAt(Date.parse(time));

assert.equal(at("2026-12-24T12:00+05:30"), "christmas");
assert.equal(at("2026-12-27T23:59:59.999+05:30"), "christmas");
assert.equal(at("2026-12-28T00:00+05:30"), "newYear");
assert.equal(at("2026-12-31T23:59:59.999+05:30"), "newYear");
assert.equal(at("2027-01-01T00:00+05:30"), "fireworks");
assert.equal(at("2027-01-02T23:59:59.999+05:30"), "fireworks");
assert.equal(at("2027-01-03T00:00+05:30"), null);
assert.equal(at("2027-01-02T18:30Z"), null); // the same instant for a visitor on UTC
assert.equal(at("2027-01-09T23:59:59.999+05:30"), null);
assert.equal(at("2027-01-10T00:00+05:30"), "kites");
assert.equal(at("2027-01-18T23:59:59.999+05:30"), "kites");
assert.equal(at("2027-01-19T00:00+05:30"), null);
assert.equal(at("2027-12-25T12:00+05:30"), null); // it never comes back
console.log("festive season: ok");
