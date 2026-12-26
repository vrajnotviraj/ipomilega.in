// Checks logos lose their blank border and keep an equal size. Run with: node lib/ipo/logo/trim-logo.check.mjs
import assert from "node:assert/strict";
import sharp from "sharp";
import { trimLogo } from "./trim-logo.ts";

/** The finished size of a black logo of the given size drawn on a blank 350px square. */
async function trimmedSize(width, height) {
  const ink = await sharp({ create: { width, height, channels: 3, background: "#000" } }).png().toBuffer();
  const original = await sharp({ create: { width: 350, height: 350, channels: 3, background: "#fff" } }).composite([{ input: ink }]).jpeg().toBuffer();
  const trimmed = await sharp(await trimLogo(original)).metadata();
  return [trimmed.width, trimmed.height];
}
const near = (actual, expected) => actual.forEach((value, i) => assert.ok(Math.abs(value - expected[i]) <= 4, `${actual} is not near ${expected}`));

near(await trimmedSize(300, 60), [352, 70]);
near(await trimmedSize(100, 100), [112, 112]);
near(await trimmedSize(300, 20), [360, 24]);
console.log("trim-logo.check ok");
