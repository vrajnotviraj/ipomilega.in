// Self-check: the shareholder quota checker's grouping and answers. Run with: node lib/ipo/tools/shareholder-quota-eligibility.check.mjs
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

// Resolves "@/..." to .ts files, as the Next bundler does.
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) specifier = new URL(`../../../${specifier.slice(2)}.ts`, import.meta.url).href;
    return nextResolve(specifier, context);
  },
});

const { shortName, parentSlug, parentGroups, nextDeadline, answerFor, parentByIpoSlug, buyDateMatters, addDays, addMonths, monthWeeks } = await import("./shareholder-quota-eligibility.ts");

// Names and slugs.
assert.equal(shortName("Jsw Steel Ltd."), "JSW Steel");
assert.equal(shortName("NLC India Ltd."), "NLC India");
assert.equal(shortName("State Bank Of India"), "State Bank Of India");
assert.equal(shortName("Coal India Limited"), "Coal India");
assert.equal(shortName("Coal India Limited "), "Coal India");
assert.equal(shortName("Hotel Polo Towers IPO"), "Hotel Polo Towers");
assert.equal(shortName("Hotel Polo Towers Ltd. IPO"), "Hotel Polo Towers");
assert.equal(parentSlug("Coal India Ltd."), "coal-india");
assert.equal(parentSlug("Amber Enterprises India Ltd."), "amber-enterprises-india");
assert.equal(parentSlug("Coal India Limited"), parentSlug("Coal India Ltd."), "suffix spellings share one slug, so they merge");
// Today's live parents must not collide.
const live = ["NLC India Ltd.", "Amber Enterprises India Ltd.", "Coal India Ltd.", "Jsw Steel Ltd.", "Jsw Cement Ltd.", "Hero MotoCorp Ltd.", "Reliance Industries Ltd.", "State Bank Of India"];
assert.equal(new Set(live.map(parentSlug)).size, live.length, "no slug collisions");

// Grouping.
const ipo = (id, parents, extra = {}) => ({ id, name: id, parents, parentQuotes: [], lastBuyDate: null, stage: "filed", ...extra });
const groups = parentGroups({
  buyBefore: [
    ipo("Late", ["Coal India Ltd."], { stage: "dates", lastBuyDate: "2026-12-03", lastBuyClosed: true }),
    ipo("Soon", ["Jsw Steel Ltd."], { stage: "dates", lastBuyDate: "2026-12-10", lastBuyClosed: false }),
    ipo("Sooner", ["NLC India Ltd."], { stage: "dates", lastBuyDate: "2026-12-08", lastBuyClosed: false }),
  ],
  approved: [],
  filed: [
    ipo("SECL", ["Coal India Ltd."], { parentQuotes: [{ name: "Coal India Ltd.", price: 387.5, asOf: "2026-12-04" }] }),
    ipo("JSW One", ["Jsw Steel Ltd.", "Jsw Cement Ltd."]),
  ],
  rumoured: [ipo("Reliance Retail", ["Reliance Industries Ltd."], { stage: "announced" })],
  closed: [],
  listed: [ipo("MCL", ["Coal India Ltd."], { lastBuyDate: "2026-11-12", parentQuotes: [{ name: "Coal India Ltd.", price: 380, asOf: "2026-11-27" }] }), ipo("SBI Funds", ["State Bank Of India"])],
});
assert.deepEqual(
  groups.map((g) => g.slug),
  ["nlc-india", "jsw-steel", "coal-india", "jsw-cement", "reliance-industries", "state-bank-of-india"],
  "open deadlines soonest first, then too late, then no date (filed before rumoured), then over"
);
const coal = groups.find((g) => g.slug === "coal-india");
assert.deepEqual(coal.entries.map((e) => [e.name, e.status]), [["Late", "tooLate"], ["SECL", "noDate"], ["MCL", "listed"]]);
assert.equal(coal.quote.price, 387.5, "freshest quote");
assert.equal(nextDeadline(coal), null, "a passed deadline is not next");
assert.equal(nextDeadline(groups[1]), "2026-12-10");
assert.ok(groups.find((g) => g.slug === "jsw-cement").entries.some((e) => e.name === "JSW One"), "two parents: under both");

// Answers.
const buy = { status: "buy", lastBuyDate: "2026-12-10" };
const late = { status: "tooLate", lastBuyDate: "2026-12-03" };
assert.equal(answerFor(buy, "yes", "2026-12-10"), "qualify", "the last day itself counts");
assert.equal(answerFor(buy, "yes", "2026-11-01"), "qualify");
assert.equal(answerFor(late, "yes", "2026-12-04"), "boughtLate");
assert.equal(answerFor(late, "yes", "2026-12-03"), "qualify", "held in time, bidding still open");
assert.equal(answerFor(buy, "yes", null), "qualifyIf");
assert.equal(answerFor(buy, "no", null), "buyBy");
assert.equal(answerFor(late, "no", null), "tooLate");
assert.equal(answerFor(buy, "unsure", null), "check");
assert.equal(answerFor({ status: "noDate", lastBuyDate: null }, "yes", "2026-12-01"), "keepHolding");
assert.equal(answerFor({ status: "noDate", lastBuyDate: null }, "no", null), "buyAnytime");
assert.equal(answerFor({ status: "noDate", lastBuyDate: null }, "unsure", null), "checkNoDate");
assert.equal(answerFor({ status: "listed", lastBuyDate: "2026-11-12" }, "yes", "2026-11-01"), "over");

// ?ipo= links: an IPO under two parents opens the first.
const twoParents = [
  { slug: "coal-india", entries: [{ slug: "bccl" }, { slug: "" }] },
  { slug: "ntpc", entries: [{ slug: "bccl" }, { slug: "ngel" }] },
];
assert.deepEqual(parentByIpoSlug(twoParents), { bccl: "coal-india", ngel: "ntpc" });

// The buy date is asked only when a last day to buy decides the answer.
assert.equal(buyDateMatters([{ status: "noDate", lastBuyDate: null }]), false, "DRHP filed: no date field");
assert.equal(buyDateMatters([{ status: "noDate", lastBuyDate: null }, { status: "buy", lastBuyDate: "2026-12-10" }]), true);
assert.equal(buyDateMatters([{ status: "tooLate", lastBuyDate: "2026-11-02" }]), true);

// Calendar maths.
assert.equal(addDays("2026-12-31", 1), "2027-01-01");
assert.equal(addDays("2024-03-01", -1), "2024-02-29");
assert.equal(addMonths("2026-01-31", 1), "2026-02-28", "day clamps to the month's end");
assert.equal(addMonths("2026-01-15", -1), "2025-12-15");
const dec = monthWeeks("2026-12-18"); // 1 Dec 2026 is a Tuesday
assert.deepEqual(dec[0].slice(0, 2), [null, "2026-12-01"]);
assert.ok(dec.every((week) => week.length === 7));
assert.equal(dec.flat().filter(Boolean).length, 31);
assert.equal(dec.flat().filter(Boolean).at(-1), "2026-12-31");

console.log("shareholder quota eligibility ok");
