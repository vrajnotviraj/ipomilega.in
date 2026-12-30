// Self-check: cards and the analysis page show the same score. Run with: node lib/ipo/score.check.mjs
import assert from "node:assert/strict";
import "#lib/at-paths.mjs";

const { adjustedScoreOf, describeQibAdjustment, getQibSignal, scoreOf } = await import("./score.ts");

const dateInDays = (days) => new Date(Date.now() + days * 86_400_000).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
const analysis = { fundamentals: { score: 7 }, risk_meter: { score: 4 }, performance: { score: 6 }, flexibility: { score: 7 }, time: { score: 6 } };
const ipoClosing = (days, qib) => ({ qib_sr: qib, ipo_type: "Mainboard", ipo_dates: { ipo_close_date: dateInDays(days) } });

assert.equal(scoreOf({ analysis }), 6, "overall score is the mean of the five sections");
assert.equal(scoreOf({ analysis: null }), 0, "no analysis scores 0");
assert.equal(adjustedScoreOf({ analysis, ipo: ipoClosing(2, "0.38") }), 6, "QIB is ignored before the closing day");
assert.equal(adjustedScoreOf({ analysis, ipo: ipoClosing(0, "0.38") }), 6, "a low QIB on the closing day is not penalised");
assert.equal(adjustedScoreOf({ analysis, ipo: ipoClosing(0, "24") }), 7, "a strong QIB on the closing day adds a point");
assert.equal(adjustedScoreOf({ analysis, ipo: ipoClosing(-1, "0.38") }), 4.5, "a low QIB after close takes 1.5 off");
assert.equal(adjustedScoreOf({ analysis, ipo: { ...ipoClosing(-1, "65.38"), issue: { quota_percent: { qib: 1, nii: 29, retail: 70 } } } }), 6, "Shriram Food: 65x of a 1% QIB part adds nothing");
assert.equal(adjustedScoreOf({ analysis, ipo: { ...ipoClosing(-1, "65.38"), issue: { quota_percent: { qib: 50, nii: 15, retail: 35 } } } }), 7.5, "65x of a normal QIB part counts");

const words = { withQib: "Analysis score {score} {delta} for {qib}x QIB subscription", closingDay: "(closing day)" };
assert.equal(describeQibAdjustment(6, getQibSignal(ipoClosing(0, "24")), words), "Analysis score 6 +1 for 24x QIB subscription (closing day)", "closing-day QIB tooltip");
assert.equal(describeQibAdjustment(6, getQibSignal(ipoClosing(2, "24")), words), null, "no tooltip before the closing day");

console.log("ipo-score: all checks passed");
