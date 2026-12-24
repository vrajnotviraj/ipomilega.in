// Maps the per-IPO blog kinds that have no page of their own to the page that replaces them. No runtime imports, so merge.check.mjs runs it under plain Node.

/** Blog kinds shown on /analysis/<slug>; each kind is also the id of its section. */
export const SECTION_KINDS = ["subscription", "listing"] as const;
/** The blog kind that always redirects, with or without an analysis page. */
export const RETIRED_KIND = "gmp";

type BlogRef = { slug?: string; article_type?: string | null; ipo_id?: string | null };

/** "/blogs/x", "/hi/blogs/x#a" or "https://www.ipomilega.in/gu/blogs/x", capturing the slug. */
const BLOG_HREF = /^(?:https:\/\/(?:www\.)?ipomilega\.in)?(?:\/(?:hi|gu))?\/blogs\/([^/?#]+)\/?(?:[?#].*)?$/;

/**
 * The bare path a blog redirects to, or null when it keeps its own page. `analysisSlugs` maps IPO id to analysis slug.
 * Subscription and listing posts go to their section once the IPO has an analysis page; a retired post goes to that page, or to /ipos without one.
 */
export function mergedPath(blog: BlogRef, analysisSlugs: Record<string, string>): string | null {
  const kind = blog.article_type ?? "";
  const slug = blog.ipo_id && Object.hasOwn(analysisSlugs, blog.ipo_id) ? analysisSlugs[blog.ipo_id] : null;
  if (kind === RETIRED_KIND) return slug ? `/analysis/${slug}` : "/ipos";
  return slug && (SECTION_KINDS as readonly string[]).includes(kind) ? `/analysis/${slug}#${kind}` : null;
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
