// Self-check for which blog kinds merge into the analysis page and where to. Run with: node lib/blog/merge.check.mjs
import assert from "node:assert/strict";
const { MERGED_KINDS, mergedPath, mergedPaths, movedHref } = await import("./merge.ts");

const slugs = { ipo1: "bls-polymers", ipo2: "hgs-india" };

assert.deepEqual(MERGED_KINDS, ["gmp", "subscription", "listing"]);

// The three merged kinds go to their section, once the IPO has an analysis page.
assert.equal(mergedPath({ article_type: "gmp", ipo_id: "ipo1" }, slugs), "/analysis/bls-polymers#gmp");
assert.equal(mergedPath({ article_type: "subscription", ipo_id: "ipo2" }, slugs), "/analysis/hgs-india#subscription");
assert.equal(mergedPath({ article_type: "listing", ipo_id: "ipo1" }, slugs), "/analysis/bls-polymers#listing");

// Analysis, allotment and untyped posts keep their page; so does any post whose IPO has no analysis page.
for (const article_type of ["analysis", "allotment", undefined, null, "toString", "__proto__"]) {
  assert.equal(mergedPath({ article_type, ipo_id: "ipo1" }, slugs), null, String(article_type));
}
assert.equal(mergedPath({ article_type: "gmp", ipo_id: "ipo9" }, slugs), null);
assert.equal(mergedPath({ article_type: "gmp", ipo_id: "" }, slugs), null);
assert.equal(mergedPath({ article_type: "gmp" }, slugs), null);
assert.equal(mergedPath({ article_type: "gmp", ipo_id: "constructor" }, slugs), null);

assert.deepEqual(
  mergedPaths(
    [
      { slug: "bls-polymers-ipo-gmp", article_type: "gmp", ipo_id: "ipo1" },
      { slug: "bls-polymers-ipo-analysis", article_type: "analysis", ipo_id: "ipo1" },
      { slug: "fusion-cx-ipo-gmp", article_type: "gmp", ipo_id: "ipo9" },
      { article_type: "listing", ipo_id: "ipo1" },
    ],
    slugs
  ),
  { "bls-polymers-ipo-gmp": "/analysis/bls-polymers#gmp" }
);

const moved = { "bls-polymers-ipo-gmp": "/analysis/bls-polymers#gmp" };
for (const href of ["/blogs/bls-polymers-ipo-gmp", "/hi/blogs/bls-polymers-ipo-gmp", "/gu/blogs/bls-polymers-ipo-gmp/", "/blogs/bls-polymers-ipo-gmp#latest", "https://www.ipomilega.in/hi/blogs/bls-polymers-ipo-gmp", "https://ipomilega.in/blogs/bls-polymers-ipo-gmp?x=1"]) {
  assert.equal(movedHref(href, moved), "/analysis/bls-polymers#gmp", href);
}
for (const href of ["/blogs/bls-polymers-ipo-analysis", "/blogs", "https://example.com/blogs/bls-polymers-ipo-gmp", "/analysis/bls-polymers", "/blogs/toString", undefined]) {
  assert.equal(movedHref(href, moved), href, String(href));
}

console.log("merge: ok");
