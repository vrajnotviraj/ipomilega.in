// Self-check: search, listed filters and links on /ipos. Run with: node components/ipos/model/list.check.mjs
import assert from "node:assert/strict";
import "#lib/at-paths.mjs";

const { barCounts, listedRows, winsOf } = await import("./listed.ts");
const { searchFor } = await import("./query.ts");
const { defaultFilters, filtersFromQuery, listedPagePath, pathFromFilters } = await import("./url.ts");
const { toRow } = await import("./to-rows.ts");

const rowOf = (name, stage, figures = {}) => ({ name, stage, board: "Mainboard", steps: [], ...figures });
const listed = (name, listingGain, heldGain, daysAgo) => rowOf(name, "Listed", { listingGain, heldGain, steps: [{ name: "List", days: -daysAgo }] });
const past = [listed("Asha Steel", 60, -5, 3), listed("Bela Foods", 0, 30, 1), listed("Chetan Steel", -12, 10, 2), listed("Dev Ltd", null, 5, 4)];
const rows = [rowOf("Open Steel", "Open"), rowOf("Tata Power", "Upcoming", { board: "SME" }), rowOf("Closed Mills", "Closed"), ...past];

const base = defaultFilters("Open");
const landsOn = (query, filters = base) => searchFor(query, rows, filters).stage;
assert.equal(landsOn("tata"), "Upcoming", "a search moves to the stage with the match");
assert.equal(landsOn(" MILLS "), "Closed", "spaces and capitals do not matter");
assert.equal(landsOn("bela"), "Listed", "listed IPOs are searched too");
assert.equal(landsOn("steel"), "Open", "the current stage is kept when it has a match");
assert.equal(landsOn("steel", defaultFilters("Listed")), "Listed", "from any stage");
assert.equal(landsOn("nothing"), "Open", "no match stays put");
assert.equal(searchFor("tata", rows, { ...base, board: "Mainboard" }).board, "all", "a match on the other board opens both boards");
assert.equal(searchFor("bela", rows, { ...defaultFilters("Listed"), show: "faded" }).show, null, "a search drops the listed filter");

const names = (filters) => listedRows(past, { ...defaultFilters("Listed"), ...filters }).map((row) => row.name[0]).join("");
assert.equal(names({}), "BCAD", "newest listing first");
assert.equal(names({ sort: "gainHigh" }), "ABCD", "biggest gain first, unknown last");
assert.equal(names({ sort: "gainLow" }), "CBAD", "biggest loss first, unknown last");
assert.equal(names({ show: "faded" }), "A", "listed up, now below");
assert.equal(names({ show: "up25", gainAt: "tillToday" }), "B", "chips follow when the gain is measured");
assert.equal(names({ show: "bar2" }), "B", "a flat listing is in the bar below the issue price");
assert.equal(names({ show: "bar6" }), "A", "over 50% is the last bar");
assert.deepEqual(barCounts(past, "listingDay"), [0, 1, 1, 0, 0, 0, 1], "unknown gains are in no bar");
assert.deepEqual(winsOf(past, "listingDay"), { up: 1, total: 3 }, "unknown gains are not counted");

const chosen = { ...defaultFilters("Listed"), board: "SME", gainAt: "tillToday", show: "bar4", sort: "gainLow" };
const query = pathFromFilters(chosen, 1, "Open").split("?")[1];
assert.deepEqual(filtersFromQuery(new URLSearchParams(query), "Open"), chosen, "a link gives back the same filters");
assert.equal(pathFromFilters(base, 1, "Open"), "/ipos", "the first stage needs no filter");
assert.equal(pathFromFilters(base, 1, "Upcoming"), "/ipos?filter=live", "any other stage does");
assert.equal(pathFromFilters(defaultFilters("Listed"), 3, "Open"), "/ipos/3", "listed pages have their own address");
assert.equal(listedPagePath(1), "/ipos?filter=past");
assert.deepEqual(filtersFromQuery(new URLSearchParams("filter=past&sort=gmp:desc&show=held25"), "Open"), defaultFilters("Listed"), "a retired sort or filter falls back to the default");

const sized = (ipo) => toRow({ _id: "1", analysis: null, ipo }, "Open").issueSize;
assert.equal(sized({ ipo_size: "500 Cr." }), "₹500 Cr.", "the feed's amount");
assert.equal(sized({ ipo_size: "", ipo_details: { issue_size: "58,94,400 shares (agg. up to 55 Cr)" } }), "₹55 Cr.", "no feed size falls back to the detail page's");
assert.equal(sized({ ipo_size: "Approx 108.42 Crores" }), "₹108.42 Cr.", "an Approx feed size reads as an amount");
assert.equal(toRow({ _id: "1", analysis: null, ipo: { upcoming_ipo_2025: "Hotel Polo Towers IPO" } }, "Open").name, "Hotel Polo Towers", "the page adds the word IPO itself");
console.log("list.check ok");
