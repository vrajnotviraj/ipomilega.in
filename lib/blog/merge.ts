// Maps per-IPO blog kinds to the analysis-page section that carries them. No runtime imports, so merge.check.mjs runs it under plain Node.

/** Blog kinds shown on /analysis/<slug>; each kind is also the id of its section. */
export const MERGED_KINDS = ["gmp", "subscription", "listing"] as const;

type BlogRef = { slug?: string; article_type?: string | null; ipo_id?: string | null };

/** "/blogs/x", "/hi/blogs/x#a" or "https://www.ipomilega.in/gu/blogs/x", capturing the slug. */
const BLOG_HREF = /^(?:https:\/\/(?:www\.)?ipomilega\.in)?(?:\/(?:hi|gu))?\/blogs\/([^/?#]+)\/?(?:[?#].*)?$/;

/**
 * The bare path a blog now lives at, "/analysis/<slug>#<section>", or null when it keeps its own page:
 * its kind did not merge (analysis, allotment, untyped) or its IPO has no analysis page. `analysisSlugs` maps IPO id to analysis slug.
 */
export function mergedPath(blog: BlogRef, analysisSlugs: Record<string, string>): string | null {
  const kind = blog.article_type;
  if (!kind || !(MERGED_KINDS as readonly string[]).includes(kind)) return null;
  const slug = blog.ipo_id && Object.hasOwn(analysisSlugs, blog.ipo_id) ? analysisSlugs[blog.ipo_id] : null;
  if (!slug) return null;
  return `/analysis/${slug}#${kind}`;
}

/** Blog slug to new path, for every blog that redirects. */
export function mergedPaths(blogs: BlogRef[], analysisSlugs: Record<string, string>): Record<string, string> {
  return Object.fromEntries(
    blogs.flatMap((blog) => {
      const path = blog.slug ? mergedPath(blog, analysisSlugs) : null;
      return path ? [[blog.slug, path]] : [];
    })
  );
}

/** A link to a blog that moved, pointed at its new bare path; any other href comes back unchanged. */
export function movedHref(href: string | undefined, moved: Record<string, string>): string | undefined {
  const slug = href?.match(BLOG_HREF)?.[1];
  return slug && Object.hasOwn(moved, slug) ? moved[slug] : href;
}
