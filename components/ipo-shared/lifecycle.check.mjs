// Self-check: the timeline caption picked from lifecycle steps. Run with: node components/ipo-shared/lifecycle.check.mjs
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) specifier = new URL(`../../${specifier.slice(2)}.ts`, import.meta.url).href;
    return nextResolve(specifier, context);
  },
});

const { ipoLifecycleSteps, lifecycleCaption } = await import("./lifecycle.ts");
const { isPastFivePmIst } = await import("../../lib/ipo/format.ts");

const step = (name, days, state, date = "12 Oct") => ({ name, date, days, state });

assert.deepEqual(lifecycleCaption([step("Open", -2, "done"), step("Close", 0, "today")]), { tense: "today", name: "Close" }, "a step due today wins");
assert.equal(lifecycleCaption([step("Open", -1, "done"), step("Close", 3, "future")]).when.kind, "inDays", "3 days out reads in days");
assert.equal(lifecycleCaption([step("Open", 9, "future")]).when.kind, "onDate", "9 days out reads on the date");
assert.deepEqual(lifecycleCaption([step("Allot", -3, "done", "1 Oct"), step("List", -1, "done", "3 Oct")]), { tense: "past", name: "List", date: "3 Oct" }, "all done gives the last one");
assert.equal(lifecycleCaption([step("Open", null, "future", "TBA"), step("Close", null, "future", "TBA")]), null, "no dates gives null");

const dateInDays = (days) => new Date(Date.now() + days * 86_400_000).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
const closingToday = ipoLifecycleSteps({ ipo: { ipo_dates: { ipo_open_date: dateInDays(-2), ipo_close_date: dateInDays(0), basis_of_allotment: dateInDays(4) } } });
assert.equal(lifecycleCaption(closingToday).name, isPastFivePmIst(dateInDays(0)) ? "Allot" : "Close", "closing day: Close until 5 PM IST, then allotment");

console.log("lifecycle.check ok");
