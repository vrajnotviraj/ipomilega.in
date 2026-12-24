// Self-check for the entity page description. Run with: node lib/seo/share.check.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) specifier = new URL(`../../${specifier.slice(2)}.ts`, import.meta.url).href;
    return nextResolve(specifier, context);
  },
});
const { buildShareDescription, fitTitle, titleFor } = await import("./share.ts");
const wordsOf = (lang) => JSON.parse(readFileSync(new URL(`../../messages/${lang}/analysis.json`, import.meta.url))).share;

const facts = { companyName: "Acme Foods", slug: "acme", score: 6.2, priceBand: "₹142-150", issueSize: "₹255 Cr", minInvestment: "₹15,000", subscribed: 12.4, closing: "2020-01-01" };
const describe = (lang, businessModel) => buildShareDescription({ ...facts, businessModel }, wordsOf(lang), lang);

assert.ok(describe("en", "Makes snacks.").startsWith("Acme Foods IPO: price ₹142-150"), "figures lead in English");
const hindi = describe("hi", "कंपनी नमकीन बनाती है। यह गुजरात में है।");
assert.ok(hindi.startsWith("Acme Foods क्या काम करती है: कंपनी नमकीन बनाती है। Acme Foods IPO:"), "one business sentence, then the figures, in Hindi");
assert.ok(describe("gu", "નાસ્તો બનાવે છે.").startsWith("Acme Foods શું કામ કરે છે"), "the business leads in Gujarati");
const longSentence = `कंपनी ${"नमकीन ".repeat(20)}बनाती है।`;
assert.ok(describe("hi", longSentence).includes(longSentence), "a business sentence over 110 characters stays whole in Hindi");
for (const [lang, max] of [["en", 160], ["hi", 260], ["gu", 260]]) assert.ok(describe(lang, "word ".repeat(80)).length <= max, lang);

// Titles: Bing's 70-character limit.
assert.equal(fitTitle("Acme IPO: Apply or Avoid?"), "Acme IPO: Apply or Avoid?", "a short title is left alone");
assert.equal(
  fitTitle("Sagar Defence Engineering IPO: Apply or Avoid? Price, Dates, Subscription & Allotment"),
  "Sagar Defence Engineering IPO: Apply or Avoid? Price, Dates",
  "a long title loses its last comma part",
);
assert.equal(
  fitTitle("M. K. Sons Fine Jewels Limited IPO Analysis: Financials, Valuation & Risks"),
  "M. K. Sons Fine Jewels IPO Analysis: Financials, Valuation & Risks",
  "Limited goes before any part does",
);
assert.equal(fitTitle("x".repeat(80)), "x".repeat(80), "a title with nowhere to cut stays whole");
assert.deepEqual(titleFor("Acme IPO"), "Acme IPO", "a short title keeps the site suffix");
assert.deepEqual(titleFor("y".repeat(50)), { absolute: "y".repeat(50) }, "a longer one drops it");
console.log("share: ok");
