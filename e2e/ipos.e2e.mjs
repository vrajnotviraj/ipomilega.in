// End-to-end tests for /ipos against a running site. They need at least one upcoming, one closed and 11 listed IPOs.
// Run: npm run test:e2e (E2E_URL=http://localhost:3000 by default)
import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { launch, SITE } from "./browser.mjs";

const LANGS = { en: "", hi: "/hi", gu: "/gu" };
const words = (lang) => JSON.parse(readFileSync(new URL(`../messages/${lang}/ipos.json`, import.meta.url)));

let browser;
before(async () => (browser = await launch()));
after(() => browser.close());

/** Everything the tests read from a rendered page, collected in one pass. */
function readPage() {
  const jsonLd = [...document.querySelectorAll('script[type="application/ld+json"]')].map((script) => JSON.parse(script.textContent));
  return {
    title: document.title,
    description: document.querySelector('meta[name="description"]')?.content ?? "",
    canonical: document.querySelector('link[rel="canonical"]')?.href ?? "",
    h1s: [...document.querySelectorAll("h1")].map((h1) => h1.textContent.trim()),
    schemaTypes: jsonLd.map((data) => data["@type"]),
    listItems: jsonLd.find((data) => data["@type"] === "CollectionPage")?.mainEntity.itemListElement.length ?? 0,
    questions: document.querySelectorAll("#ipos-questions ~ dl dt").length,
    text: document.body.innerText,
    overflow: document.documentElement.scrollWidth - window.innerWidth,
  };
}

/** Opens each stage's tab, then searches for a company from each stage while standing on another one. */
async function useList() {
  const settle = () => new Promise((resolve) => setTimeout(resolve, 300));
  const stages = ["Open", "Upcoming", "Closed", "Listed"];
  const chosen = () => document.querySelector('[role="tab"][aria-selected="true"]').id.replace("ipos-tab-", "");
  const panel = (stage) => document.getElementById(`ipos-panel-${stage}`);
  const input = document.querySelector('input[type="search"]');
  const type = async (text) => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(input, text);
    input.dispatchEvent(new Event("input", { bubbles: true }));
    await settle();
  };

  const names = {};
  const overflow = {};
  for (const stage of stages) {
    document.getElementById(`ipos-tab-${stage}`).click();
    await settle();
    names[stage] = panel(stage).querySelector("li h3")?.textContent;
    panel(stage).querySelector("button[aria-expanded]")?.click();
    await settle();
    overflow[stage] = document.documentElement.scrollWidth - window.innerWidth;
  }

  const landed = {};
  for (const stage of stages.filter((stage) => names[stage])) {
    await type("");
    document.getElementById(`ipos-tab-${stage === "Listed" ? "Upcoming" : "Listed"}`).click();
    await settle();
    await type(names[stage]);
    landed[stage] = { on: chosen(), first: panel(chosen()).querySelector("li h3")?.textContent };
  }
  return { names, overflow, landed };
}

for (const [lang, prefix] of Object.entries(LANGS)) {
  describe(`IPO list (${lang})`, () => {
    const d = words(lang);
    let first;
    let second;
    let used;

    before(async () => {
      const [page, later] = await Promise.all([browser.open(`${SITE}${prefix}/ipos`, { width: 360 }), browser.open(`${SITE}${prefix}/ipos/2`, { width: 360 })]);
      [first, second] = await Promise.all([page.run(readPage), later.run(readPage)]);
      used = await page.run(useList);
      page.close();
      later.close();
    });

    test("page 1 is about upcoming IPOs, page 2 about listed ones", () => {
      assert.deepEqual(first.h1s, [d.page.heading]);
      assert.deepEqual(second.h1s, [d.page.listedHeading]);
      assert.ok(first.title.startsWith(d.meta.title.split("{month}")[0]), first.title);
      assert.ok(second.title.startsWith(d.meta.listedTitle.split(":")[0]), second.title);
      assert.ok(first.canonical.endsWith(`${prefix}/ipos`), first.canonical);
      assert.ok(second.canonical.endsWith(`${prefix}/ipos/2`), second.canonical);
      assert.ok(first.description.length <= 260, first.description);
    });

    test("carries the list and breadcrumb structured data and every question", () => {
      for (const type of ["CollectionPage", "BreadcrumbList"]) assert.ok(first.schemaTypes.includes(type), type);
      assert.ok(first.listItems > 0);
      assert.equal(second.listItems, 10);
      assert.equal(first.questions, Object.values(d.questions).filter((question) => question.q).length);
    });

    test("leaves no unfilled {placeholder} on the page", () => {
      for (const { title, description, text } of [first, second]) assert.doesNotMatch(`${title} ${description} ${text}`, /\{\w+\}/);
    });

    test("a search opens the stage that holds the company", () => {
      for (const [stage, { on, first: found }] of Object.entries(used.landed)) assert.deepEqual([on, found], [stage, used.names[stage]]);
      assert.ok(used.landed.Upcoming && used.landed.Closed && used.landed.Listed);
    });

    test("every tab fits a 360px phone with a row unfolded", () => {
      assert.ok(Object.values(used.overflow).every((width) => width <= 0), JSON.stringify(used.overflow));
    });
  });
}

test("a page past the end goes to the last one", async () => {
  const page = await browser.open(`${SITE}/ipos/999`);
  const path = await page.run(() => location.pathname);
  page.close();
  assert.match(path, /^\/ipos\/\d{1,2}$/);
});
