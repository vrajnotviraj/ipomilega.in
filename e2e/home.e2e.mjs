// End-to-end tests for the home page against a running site.
// Run: npm run test:e2e (E2E_URL=http://localhost:3000 by default)
import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import { launch, SITE } from "./browser.mjs";

let browser;
before(async () => (browser = await launch()));
after(() => browser.close());

/** Layout faults on each board, after pressing its button. */
async function readBoards() {
  const isShown = (el) => el.offsetParent !== null;
  const shown = (selector) => [...document.querySelectorAll(selector)].filter(isShown);
  const logosLoaded = () => shown("#main img").every((img) => img.complete);
  const right = (el) => Math.round(el.getBoundingClientRect().right);
  const boards = {};
  for (const button of document.querySelectorAll("#main [role=group] button")) {
    button.click();
    shown("#main img").forEach((img) => (img.loading = "eager"));
    for (let tries = 0; tries < 60 && (tries < 2 || button.getAttribute("aria-pressed") !== "true" || !logosLoaded()); tries++) await new Promise((resolve) => setTimeout(resolve, 50));
    const board = button.textContent;
    const cards = shown("#main .grid-rows-subgrid");
    const rows = shown("#main li").filter((row) => row.querySelector("h3"));
    const cutOff = [...cards, ...rows].flatMap((box) => [...box.querySelectorAll("*")].filter((el) => isShown(el) && !el.closest(".sr-only") && right(el) > right(box) + 1).map((el) => `${box.querySelector("h3").textContent}: ${el.textContent}`));
    const footLines = Object.groupBy(cards, (card) => Math.round(card.getBoundingClientRect().top));
    boards[board] = {
      ipos: cards.length + rows.length,
      pressed: button.getAttribute("aria-pressed"),
      hasFocusableSwitch: isShown(button),
      cutOff,
      unevenRows: Object.values(footLines).filter((row) => new Set(row.map((card) => Math.round(card.lastElementChild.getBoundingClientRect().top))).size > 1).length,
      brokenLogos: shown("#main img").filter((img) => img.complete && !img.naturalWidth).map((img) => img.src),
      leftovers: document.getElementById("main").innerText.match(/\{\w+\}|undefined|NaN|Infinity|GMP/g) ?? [],
      sidewaysScroll: document.documentElement.scrollWidth > innerWidth,
    };
  }
  return boards;
}

describe("home page", () => {
  for (const lang of ["", "hi", "gu"]) {
    for (const width of [360, 768, 1024, 1440]) {
      test(`both boards are tidy at ${width}px /${lang}`, async () => {
        const page = await browser.open(`${SITE}/${lang}`, { width });
        const boards = Object.entries(await page.run(readBoards));
        page.close();
        assert.equal(boards.length, 2);
        for (const [board, { ipos, ...layout }] of boards) {
          assert.ok(ipos > 0, `${board} shows IPOs`);
          assert.deepEqual(layout, { pressed: "true", hasFocusableSwitch: true, cutOff: [], unevenRows: 0, brokenLogos: [], leftovers: [], sidewaysScroll: false }, board);
        }
      });
    }
  }

  test("a card's logo is trimmed, and a bad name is refused", async () => {
    const page = await browser.open(`${SITE}/`);
    const logo = await page.run(() => document.querySelector('img[src^="/api/logo/"]')?.src);
    page.close();
    if (logo) assert.equal((await fetch(logo)).headers.get("content-type"), "image/webp");
    assert.equal((await fetch(`${SITE}/api/logo/..%2Fsecret.txt`)).status, 404);
    assert.equal((await fetch(`${SITE}/api/logo/missing.jpg`)).status, 404);
  });
});
