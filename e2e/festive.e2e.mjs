// End-to-end tests for the festive theme against a running site.
// Run: npm run test:e2e (E2E_URL=http://localhost:3000 by default)
import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import { launch, SITE } from "./browser.mjs";

const { seasonNow } = await import("../components/festive/season/season.ts");

// Santa stays home in kite season.
const sleighs = seasonNow() === "kites" ? 0 : 1;

let browser;
before(async () => (browser = await launch()));
after(() => browser.close());

/** What the theme shows, once its download has finished. The greeting is always part of it. */
async function readTheme() {
  const count = (selector) => document.querySelectorAll(selector).length;
  for (let tries = 0; tries < 40 && !count(".festive-greeting"); tries++) await new Promise((resolve) => setTimeout(resolve, 250));
  return {
    skies: count(".sky"),
    backdrops: count(".snow, .fireworks, .drifting-kites"),
    loops: count(".sleigh-lane:not(.sleigh-once)"),
    crossings: count(".sleigh-once"),
    greetings: count(".festive-greeting"),
    headerIsClear: getComputedStyle(document.querySelector("header")).backgroundColor === "rgba(0, 0, 0, 0)",
    sidewaysScroll: document.documentElement.scrollWidth > innerWidth,
  };
}

/** Skips Santa to the end of his crossing. */
async function finishCrossing() {
  document.querySelector(".sleigh")?.getAnimations().forEach((animation) => animation.finish());
  await new Promise((resolve) => setTimeout(resolve, 300));
}

async function pressPause() {
  document.querySelector(".festive-greeting button").click();
  await new Promise((resolve) => setTimeout(resolve, 300));
}

describe("festive theme", { skip: !seasonNow() && "out of season" }, () => {
  for (const width of [390, 1280]) {
    test(`home loops the sleigh under a clear header at ${width}px`, async () => {
      const page = await browser.open(`${SITE}/`, { width });
      assert.deepEqual(await page.run(readTheme), { skies: 1, backdrops: 1, loops: sleighs, crossings: 0, greetings: 1, headerIsClear: true, sidewaysScroll: false });
    });
  }

  test("another page gets one crossing, and the pause button stops everything", async () => {
    const page = await browser.open(`${SITE}/tools`);
    assert.deepEqual(await page.run(readTheme), { skies: 0, backdrops: 1, loops: 0, crossings: sleighs, greetings: 1, headerIsClear: false, sidewaysScroll: false });
    await page.run(finishCrossing);
    assert.equal((await page.run(readTheme)).crossings, 0);

    await page.run(pressPause);
    const paused = await (await browser.open(`${SITE}/ipos`)).run(readTheme);
    assert.deepEqual([paused.backdrops, paused.crossings, paused.greetings], [0, 0, 1]);
  });
});
