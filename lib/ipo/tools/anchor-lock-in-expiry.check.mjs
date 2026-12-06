// Self-check: anchor lock-in expiry dates. Run with: node lib/ipo/tools/anchor-lock-in-expiry.check.mjs
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

// Resolves "@/..." to .ts files, as the Next bundler does.
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) specifier = new URL(`../../../${specifier.slice(2)}.ts`, import.meta.url).href;
    return nextResolve(specifier, context);
  },
});

const { lockInDays, lockInExpiries, byEndDay, isoOfDay, dayLabel, localDateOf } = await import("./anchor-lock-in-expiry.ts");

const iso = (list) => list.map((d) => [d.lock, isoOfDay(d.endDay), isoOfDay(d.tradeDay)]);

// A known case: Hyundai Motor India, allotment 18 Oct 2024, 30-day lock-in ended Sun 17 Nov, so selling from Mon 18 Nov.
assert.deepEqual(iso(lockInDays("October 18, 2024")), [[30, "2024-11-17", "2024-11-18"], [90, "2025-01-16", "2025-01-17"]]);
// Weekend roll: 3 Dec 2026 + 30 is Sat 2 Jan 2027, so selling from Mon 4 Jan; + 90 is Wed 3 Mar, so Thu 4 Mar.
assert.deepEqual(iso(lockInDays("December 3, 2026")), [[30, "2027-01-02", "2027-01-04"], [90, "2027-03-03", "2027-03-04"]]);
// The scraper writes some dates without the comma.
assert.deepEqual(iso(lockInDays("September 16 2026")), iso(lockInDays("2026-09-16")));
assert.equal(lockInDays("TBA"), null);
assert.equal(lockInDays(undefined), null);

const row = (name, allot, extra = {}) => ({ _id: name, ipo: { upcoming_ipo_2025: name, slug: name.toLowerCase(), ipo_type: "Mainboard", ipo_dates: { basis_of_allotment: allot }, ...extra }, analysis: { slug: name.toLowerCase() } });
const now = new Date("2026-12-06T13:00:00Z");
const list = lockInExpiries({
  closed: [row("Fresh", "December 3, 2026")],
  past: [
    row("Old", "June 1, 2026"), // both ended long ago
    row("Mid", "October 1, 2026"), // 30-day ended 31 Oct (gone), 90-day ends 30 Dec
    row("Edge", "October 6, 2026"), // 30-day ended 5 Nov, more than 7 days ago; 90-day ends 4 Jan
    row("Recent", "November 1, 2026"), // 30-day ended 1 Dec, within 7 days, kept; 90-day 30 Jan
    row("Sme", "December 1, 2026", { ipo_type: "SME" }), // SME left out
    row("Nodate", "TBA"),
    row("Fresh", "December 3, 2026"), // a duplicate row is counted once
  ],
}, now);
assert.deepEqual(
  list.map((e) => [e.name, e.lock, isoOfDay(e.endDay)]),
  [["Recent", 30, "2026-12-01"], ["Mid", 90, "2026-12-30"], ["Fresh", 30, "2027-01-02"], ["Edge", 90, "2027-01-04"], ["Recent", 90, "2027-01-30"], ["Fresh", 90, "2027-03-03"]]
);
assert.equal(list[0].slug, "recent");

// Same end day groups together.
const groups = byEndDay(lockInExpiries({ closed: [], past: [row("A", "December 3, 2026"), row("B", "December 3, 2026")] }, now));
assert.deepEqual(groups.map((g) => [isoOfDay(g.day), g.items.map((e) => e.name)]), [["2027-01-02", ["A", "B"]], ["2027-03-03", ["A", "B"]]]);

// Labels and the calendar's local date keep the same calendar day in any time zone.
const day = lockInDays("December 3, 2026")[0].tradeDay;
assert.equal(dayLabel(day, "en-GB"), "Mon 4 Jan");
const local = localDateOf(day);
assert.deepEqual([local.getFullYear(), local.getMonth(), local.getDate()], [2027, 0, 4]);

console.log("anchor-lock-in-expiry: ok");
