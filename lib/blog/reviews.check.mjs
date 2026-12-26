// Self-check for the other IPOs' reviews an article links to. Run with: node lib/blog/reviews.check.mjs
import "#lib/at-paths.mjs";
import assert from "node:assert/strict";
const { closestReviews } = await import("./reviews.ts");

const review = (day, fields = {}) => ({ slug: `r${day}`, ipo_id: `ipo${day}`, article_type: "analysis", published_at: `2026-12-${day}T06:00:00.000Z`, ...fields });
const reviews = [19, 18, 17, 16, 15, 14, 13, 12, 11, 10].map((day) => review(day));
const slugsFor = (blog, blogs = reviews) => closestReviews(blogs, blog).map(({ slug }) => slug);

// Two newer and two older, without the article itself; the newest and oldest take four from the one side they have.
assert.deepEqual(slugsFor(review(15)), ["r17", "r16", "r14", "r13"]);
assert.deepEqual(slugsFor(review(19)), ["r18", "r17", "r16", "r15"]);
assert.deepEqual(slugsFor(review(10)), ["r14", "r13", "r12", "r11"]);

// An allotment article skips its own IPO's review, and other kinds are never picked.
assert.deepEqual(slugsFor(review(15, { slug: "a15", article_type: "allotment" })), ["r17", "r16", "r14", "r13"]);
assert.deepEqual(slugsFor(review(15), [review(16, { article_type: "allotment" }), review(14)]), ["r14"]);

// Every review gets a link from another one.
const linked = new Set(reviews.flatMap((blog) => slugsFor(blog)));
assert.equal(linked.size, reviews.length);

console.log("reviews.check: ok");
