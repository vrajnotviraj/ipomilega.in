// Self-check: the early read before bids come in. Run with: node lib/ipo/listing-call/early-read.check.mjs
import assert from "node:assert/strict";
import { getEarlyRead } from "./early-read.ts";

// The first two are the SME worked examples in the engine's research/data/model.json, the rest every tenth SME row of 2026 in train.jsonl.
// Chances come from the audit's own scorer (research/model-check/common.mjs). A lead manager record under 5 IPOs must count as unknown, whatever its wins.
const ROWS = [
  // key, board, anchor state, lm_n, lm_wins, market cap, float, chance
  ["545024", "bse_sme", "book_no_anchor", 0, 0, 80.234458, null, 0.417676],
  ["HARITIND", "nse_sme", "book_no_anchor", 17, 9, 247.9824, 28.22781, 0.184118],
  ["544675", "bse_sme", "anchor", 53, 51, 109.96042, 26.518634, 0.945864],
  ["544684", "bse_sme", "anchor", 13, 8, 301.09071, 28.317048, 0.626180],
  ["GJL", "nse_sme", "anchor", 47, 31, 127.66336, 26.499381, 0.779879],
  ["YAAP", "nse_sme", "anchor", 3, 3, 303.5285, 26.392909, 0.849749],
  ["VIVIDEL", "nse_sme", "anchor", 93, 84, 493.2729, 26.464053, 0.888711],
  ["RFBL", "nse_sme", "book_no_anchor", 1, 1, 116.575, 30.30667, 0.466093],
  ["544771", "bse_sme", "anchor", 6, 6, 65.331, 27.873444, 0.912184],
  ["544796", "bse_sme", "fixed", 3, 3, 125.20284, 28.769315, 0.580085],
  ["544809", "bse_sme", "book_no_anchor", 3, 3, 161.12089, null, 0.345652],
  ["544826", "bse_sme", "anchor", 58, 56, 583.04839, 27.50029, 0.889431],
  ["544852", "bse_sme", "anchor", 24, 17, 104.87194, 26.36549, 0.813586],
  ["544872", "bse_sme", "fixed", 10, 2, 81.3878, 32.252991, 0.357459],
  ["SUMAX", "nse_sme", "anchor", 61, 59, 192.12927, 27.793787, 0.936823],
  ["544910", "bse_sme", "fixed", 13, 3, 105.06, 32.495717, 0.327744],
  ["544931", "bse_sme", "book_no_anchor", 44, 37, 176.94367, null, 0.483502],
  ["544944", "bse_sme", "fixed", 1, 1, 86.180098, 29.612406, 0.602904],
  ["544961", "bse_sme", "fixed", 52, 35, 30.131, 34.980585, 0.529815],
  ["PAPADMALJI", "nse_sme", "book_no_anchor", 3, 3, 67.625194, 29.84095, 0.535296],
  ["LOANFRONT", "nse_sme", "anchor", 4, 4, 152.18508, 27.663683, 0.873350],
  ["MAXENGS", "nse_sme", "anchor", 13, 8, 216.43275, 26.63183, 0.753616],
];
const inputs = ([, board, anchor_state, lm_n, lm_wins, market_cap_cr, float_pct]) => ({ board, anchor_state, lm_n, lm_wins, market_cap_cr, float_pct });

assert.equal(ROWS.length, 22);
for (const row of ROWS) {
  const chance = row.at(-1);
  const read = getEarlyRead(inputs(row));
  assert.ok(Math.abs(read.chance - chance) < 0.00005, `${row[0]}: ${read.chance} against ${chance}`);
  assert.equal(read.call, chance >= 0.8703 ? "strong" : chance <= 0.5343 ? "weak" : "unclear", `${row[0]} call`);
  assert.ok(read.reasons.every(({ weight }, i, all) => weight > 0 && (i === 0 || weight <= all[i - 1].weight)), `${row[0]} reasons, largest first`);
  assert.equal(read.reasons.length + read.missing.length, 4, `${row[0]}: each input is a reason or missing, never both`);
}

const full = inputs(ROWS[1]);
const reasonsOf = (changes) => getEarlyRead({ ...full, ...changes }).reasons;
const anchorOf = (changes) => reasonsOf(changes).filter(({ key }) => ["anchor", "book_no_anchor", "fixed"].includes(key));

// Harit Industries, by the audit's scorer: -1.8509043698 for no anchor and +0.3900038586 for not fixed price; one reason carries the sum.
const [noAnchor, ...others] = anchorOf({});
assert.deepEqual([noAnchor.key, noAnchor.direction, others.length], ["book_no_anchor", "against", 0], "one anchor reason");
assert.ok(Math.abs(noAnchor.weight - (1.8509043698348082 - 0.3900038585884679)) < 1e-9, "anchor terms are added up");
assert.deepEqual(anchorOf({ anchor_state: "anchor" }).map(({ key, direction }) => [key, direction]), [["anchor", "for"]]);
assert.deepEqual(anchorOf({ anchor_state: "fixed" }).map(({ key, direction }) => [key, direction]), [["fixed", "against"]]);

assert.deepEqual(getEarlyRead({ ...full, lm_n: 4, lm_wins: 4 }).missing, ["lead_managers"]);
assert.equal(getEarlyRead({ ...full, anchor_state: null }), null, "no read until the anchor state is known");
assert.deepEqual(reasonsOf({ lm_n: null, lm_wins: null, float_pct: null }).map(({ key }) => key).sort(), ["book_no_anchor", "market_cap_cr"], "a filled-in value is never a reason");

assert.equal(getEarlyRead({ ...full, board: "mainboard" }), null, "no early read on mainboard");
assert.equal(getEarlyRead(undefined), null, "no inputs");
assert.equal(getEarlyRead({ board: "nse_sme", anchor_state: null, lm_n: null, lm_wins: null, market_cap_cr: null, float_pct: null }), null, "every input unknown");

console.log("early-read: all checks passed");
