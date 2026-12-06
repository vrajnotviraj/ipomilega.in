// Self-check: the allotment chance maths and the URL state. Run with: node lib/ipo/tools/ipo-allotment-chances.check.mjs
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

// Resolves "@/..." to .ts files, as the Next bundler does.
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) specifier = new URL(`../../../${specifier.slice(2)}.ts`, import.meta.url).href;
    return nextResolve(specifier, context);
  },
});

const m = await import("./ipo-allotment-chances.ts");
const close = (a, b, msg) => assert.ok(Math.abs(a - b) < 1e-9, `${msg}: ${a} vs ${b}`);

// 1 - (1 - p)^n, checked against counting every outcome of n draws.
for (const p of [0, 0.02, 0.25, 0.5, 1]) {
  for (let n = 1; n <= 6; n++) {
    let none = 1;
    for (let i = 0; i < n; i++) none *= 1 - p;
    close(m.atLeastOne(p, n), 1 - none, `atLeastOne(${p}, ${n})`);
  }
}
close(m.atLeastOne(1 / 12, 3), 1 - (11 / 12) ** 3, "1 in 12 with 3 PANs");
assert.equal(m.percentText(m.atLeastOne(1 / 12, 3)), "23%", "spec example: 3 PANs at 1 in 12 is about 23%");
close(m.eitherOf(0.5, 0.1), 0.55, "shareholder and retail combined");
close(m.eitherOf(0, 0.1), 0.1, "a zero chance adds nothing");

assert.equal(m.chanceOf(null), null);
assert.equal(m.chanceOf(0.6), 1, "undersubscribed is certain");
close(m.chanceOf(48.3), 1 / 48.3, "draw rule");
assert.deepEqual(["100%", "2.1%", "12%", "0.05%", "<0.01%"], [1, 1 / 48.3, 1 / 8.3, 1 / 2000, 1 / 20000].map(m.percentText));

const lot = [
  { application: "Retail (Min)", lot_size: "1", shares: "100", amount: "₹14,800" },
  { application: "S-HNI (Min)", lot_size: "14", shares: "1400", amount: "₹2,07,200" },
  { application: "B-HNI (Min)", lot_size: "68", shares: "6800", amount: "₹10,06,400" },
];
const ipo = { name: "A", slug: "a", stage: "live", board: "Mainboard", opens: null, closes: null, hasAnalysis: true, rii_sr: "12", snii_sr: "30", bnii_sr: "50", shareholder_sr: "4", ipo_market_lot: lot };

const retail = m.oddsFor(ipo, "retail", 3);
assert.equal(retail.n, "12");
close(retail.family, m.atLeastOne(1 / 12, 3), "family odds");
close(retail.expected, 3 / 12, "expected allotments = n x p");
assert.deepEqual([retail.amount, retail.blocked], [14800, 44400], "money blocked from the lot table, per PAN");
assert.equal(retail.withRetail, null, "combined only for shareholders");

close(m.oddsFor(ipo, "shni", 1).p, 1 / 30, "S-HNI is 1 / snii_sr");
close(m.oddsFor(ipo, "bhni", 1).p, 1 / (50 * (1400 / 6800)), "B-HNI keeps the slot share");
const sh = m.oddsFor(ipo, "shareholder", 1);
close(sh.withRetail, 1 - (1 - 1 / 4) * (1 - 1 / 12), "shareholder plus retail");
assert.equal(sh.amount, 14800, "shareholders bid retail-sized");

const combined = m.oddsFor({ ...ipo, snii_sr: undefined, nii_sr: "20" }, "shni", 1);
assert.equal(combined.usesCombinedNii, true, "falls back to nii_sr");
close(combined.p, 1 / 20, "combined NII figure used");

const whatIf = m.oddsFor(ipo, "retail", 1, 50);
close(whatIf.p, 0.02, "what-if replaces the subscription");
assert.equal(m.oddsFor(ipo, "retail", 1, 0.5).p, 1, "what-if under 1x is certain");
const empty = m.oddsFor(null, "retail", 2);
assert.deepEqual([empty.p, empty.family, empty.amount], [null, null, null], "no IPO, no odds");
close(m.oddsFor(null, "retail", 3, 50).family, m.atLeastOne(0.02, 3), "manual mode works without an IPO");

const bucketRow = (slug) => ({ ipo: { slug, upcoming_ipo_2025: slug } });
assert.deepEqual(
  m.chanceIposOf({ upcoming: [bucketRow("u")], closed: [bucketRow("c")], live: [bucketRow("l"), bucketRow("")] }).map((i) => [i.slug, i.stage]),
  [["l", "live"], ["c", "closed"], ["u", "upcoming"]],
  "open, then closed, then upcoming; rows without a slug dropped"
);

// Defaults and the URL.
const up = { ...ipo, slug: "u", stage: "upcoming", rii_sr: undefined };
const nodata = { ...ipo, slug: "n", rii_sr: "" };
const shut = { ...ipo, slug: "c", stage: "closed" };
assert.equal(m.defaultIpo([nodata, { ...ipo, slug: "b", rii_sr: "80" }, up]).slug, "b", "open IPO with figures first");
assert.equal(m.defaultIpo([nodata, up]).slug, "n", "else the first open one");
assert.equal(m.defaultIpo([up, shut]).slug, "c", "else a closed one with figures");
assert.equal(m.defaultIpo([up]), null, "else manual mode");
assert.equal(m.mostSubscribed([ipo, { ...ipo, slug: "b", rii_sr: "80" }, { ...ipo, slug: "z", rii_sr: "0.4" }]).slug, "b");
assert.equal(m.mostSubscribed([{ ...ipo, rii_sr: "0.9" }]), null, "undersubscribed books give no example");
assert.deepEqual(m.categoriesFor({ ...ipo, shareholder_sr: undefined }), ["retail", "shni", "bhni"]);
assert.deepEqual([0.2, 48.6, 9000].map(m.clampWhatIf), [1, 49, 500], "what-if slider positions");

const ipos = [ipo, up];
const q = (s) => m.parseQuery(new URLSearchParams(s), ipos, ipo);
assert.deepEqual(q(""), { slug: "a", category: "retail", pans: 1, whatIf: null }, "defaults");
assert.deepEqual(q("ipo=u&cat=shareholder&pans=3&x=48.33"), { slug: "u", category: "shareholder", pans: 3, whatIf: 48.3 });
assert.deepEqual(q("ipo=nope&cat=x&pans=99&x=-4"), { slug: "a", category: "retail", pans: 10, whatIf: null }, "bad values fall back or clamp");
assert.equal(q("ipo=").slug, null, "empty ipo is manual mode");
assert.equal(q("cat=shareholder", ipos).category, "shareholder");
assert.equal(m.parseQuery(new URLSearchParams("cat=shareholder"), ipos, { ...ipo, shareholder_sr: undefined }).category, "retail", "no quota, no shareholder");
assert.equal(m.queryOf({ slug: "a", category: "retail", pans: 3, whatIf: null }, true), "ipo=a&pans=3");
assert.equal(m.queryOf({ slug: null, category: "retail", pans: 1, whatIf: 50 }, true), "ipo=&x=50");
assert.equal(m.queryOf({ slug: null, category: "retail", pans: 1, whatIf: null }, false), "");
const round = { slug: "u", category: "bhni", pans: 4, whatIf: 120 };
assert.deepEqual(m.parseQuery(new URLSearchParams(m.queryOf(round, true)), ipos, ipo), round, "query round-trips");

const words = { oneIn: "1 in {n}", allIn: "Full allotment likely", na: "N/A" };
assert.equal(m.oddsText(m.oddsFor({ ...ipo, rii_sr: "0.31" }, "retail", 1), words), "Full allotment likely", "under 1x never reads 1 in 1");
assert.equal(m.oddsText({ n: "50", p: 0.02 }, words), "1 in 50");
assert.equal(m.oddsText({ n: null, p: null }, words), "N/A");

console.log("allotment chances ok");
