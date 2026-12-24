// Self-check for which blog kinds redirect and where to. Run with: node lib/blog/merge.check.mjs
import assert from "node:assert/strict";
const { mergedPath, mergedPaths, movedHref } = await import("./merge.ts");

const slugs = { ipo1: "bls-polymers", ipo2: "hgs-india" };

// Subscription and listing posts go to their section, once the IPO has an analysis page.
assert.equal(mergedPath({ article_type: "subscription", ipo_id: "ipo2" }, slugs), "/analysis/hgs-india#subscription");
assert.equal(mergedPath({ article_type: "listing", ipo_id: "ipo1" }, slugs), "/analysis/bls-polymers#listing");
assert.equal(mergedPath({ article_type: "listing", ipo_id: "ipo9" }, slugs), null);

// A retired post always redirects: to the analysis page itself, or to the IPO list.
assert.equal(mergedPath({ article_type: "gmp", ipo_id: "ipo1" }, slugs), "/analysis/bls-polymers");
for (const ipo_id of ["ipo9", "", undefined, "constructor"]) assert.equal(mergedPath({ article_type: "gmp", ipo_id }, slugs), "/ipos", String(ipo_id));

// Analysis, allotment and untyped posts keep their page.
for (const article_type of ["analysis", "allotment", undefined, null, "toString", "__proto__"]) {
  assert.equal(mergedPath({ article_type, ipo_id: "ipo1" }, slugs), null, String(article_type));
}

const moved = mergedPaths(
  [
    { slug: "bls-polymers-ipo-gmp", article_type: "gmp", ipo_id: "ipo1" },
    { slug: "bls-polymers-ipo-analysis", article_type: "analysis", ipo_id: "ipo1" },
    { slug: "bls-polymers-ipo-listing", article_type: "listing", ipo_id: "ipo1" },
    { slug: "fusion-cx-ipo-gmp", article_type: "gmp", ipo_id: "ipo9" },
    { article_type: "listing", ipo_id: "ipo1" },
  ],
  slugs
);
assert.deepEqual(moved, {
  "bls-polymers-ipo-gmp": "/analysis/bls-polymers",
  "bls-polymers-ipo-listing": "/analysis/bls-polymers#listing",
  "fusion-cx-ipo-gmp": "/ipos",
});

for (const href of ["/blogs/bls-polymers-ipo-listing", "/hi/blogs/bls-polymers-ipo-listing", "/gu/blogs/bls-polymers-ipo-listing/", "/blogs/bls-polymers-ipo-listing#latest", "https://www.ipomilega.in/hi/blogs/bls-polymers-ipo-listing", "https://ipomilega.in/blogs/bls-polymers-ipo-listing?x=1"]) {
  assert.equal(movedHref(href, moved), "/analysis/bls-polymers#listing", href);
}
for (const href of ["/blogs/bls-polymers-ipo-analysis", "/blogs", "https://example.com/blogs/bls-polymers-ipo-listing", "/analysis/bls-polymers", "/blogs/toString", undefined]) {
  assert.equal(movedHref(href, moved), href, String(href));
}

console.log("merge: ok");
