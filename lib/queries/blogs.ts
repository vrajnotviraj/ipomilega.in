import 'server-only';
import { cache } from 'react';
import { getDb, toPlain } from '@/lib/db/mongo';
import { cached, CLOCK_TTL } from '@/lib/db/cache';
import { Blog } from '@/types/ipo';
import { localize, type Locale, type TranslatedFields } from '@/lib/i18n/locales';
import { getTranslation, getTranslationMap } from '@/lib/queries/translations';
import { getAnalysisSlugByIpo } from '@/lib/queries/ipos';
import { closestReviews } from '@/lib/blog/reviews';
import { mergedPaths, RETIRED_KIND, SECTION_KINDS } from '@/lib/blog/merge';
import { blogWithoutGmp } from '@/lib/without-gmp/documents';

/** Posts readers may see: published or scheduled with a published_at in the past, plus older published posts without one. */
function liveFilter() {
  const now = new Date().toISOString();
  return { $or: [{ status: 'published', published_at: null }, { status: { $in: ['published', 'scheduled'] }, published_at: { $lte: now } }] };
}

/** Live posts that keep a page of their own; the ones that redirect (lib/blog/merge.ts) stay out of every list and sitemap. */
export async function listedFilter() {
  const ipoIds = Object.keys(await getAnalysisSlugByIpo());
  return { ...liveFilter(), $nor: [{ article_type: RETIRED_KIND }, { article_type: { $in: SECTION_KINDS }, ipo_id: { $in: ipoIds } }] };
}

export const NEWEST_FIRST = { published_at: -1, created_at: -1 } as const;

/** A post as readers see it: in their language where translated, without GMP. */
export const readableBlog = (blog: Blog, translation: TranslatedFields | null | undefined): Blog => blogWithoutGmp(localize(blog, translation));

/** Listed posts (see listedFilter), newest first, with titles and excerpts in `lang` where translated. Keeps `content`: cards derive read time and the excerpt from it. */
async function findPublishedBlogs(lang: Locale, limit = 0): Promise<Blog[]> {
  const db = await getDb();
  const [blogs, translations] = await Promise.all([
    db.collection('blogs').find(await listedFilter()).sort(NEWEST_FIRST).limit(limit).toArray(),
    getTranslationMap('blog', lang),
  ]);
  return (toPlain(blogs) as unknown as Blog[]).map((blog) => readableBlog(blog, translations[blog._id]));
}

/** The three newest live posts, for the homepage. */
export const getFeaturedBlogs = cache(cached((lang: Locale) => findPublishedBlogs(lang, 3), 'getFeaturedBlogs', CLOCK_TTL));

export const getPublishedBlogs = cache(cached((lang: Locale) => findPublishedBlogs(lang), 'getPublishedBlogs', CLOCK_TTL));

/** One live post by slug in `lang` (English until translated), or null for a draft, a post scheduled for later, or an unknown slug. */
export const getBlogBySlug = cache(cached(async (slug: string, lang: Locale): Promise<Blog | null> => {
  const db = await getDb();
  const doc = await db.collection('blogs').findOne({ slug, ...liveFilter() });
  if (!doc) return null;
  const blog = toPlain(doc) as unknown as Blog;
  return readableBlog(blog, await getTranslation('blog', blog._id, lang));
}, 'getBlogBySlug', CLOCK_TTL));

/** The current slug of a live post once known by `slug` (its previous_slugs), or null. */
export const getRenamedBlogSlug = cache(cached(async (slug: string): Promise<string | null> => {
  const db = await getDb();
  const doc = await db.collection('blogs').findOne({ previous_slugs: slug, ...liveFilter() }, { projection: { slug: 1 } });
  return doc ? doc.slug : null;
}, 'renamed-blog-slug', CLOCK_TTL));

/** Published posts about one IPO, oldest first. ponytail: filters the cached full list; query by ipo_id once posts number in the thousands. */
export async function getIpoArticles(ipoId: string, lang: Locale): Promise<Blog[]> {
  const blogs = await getPublishedBlogs(lang);
  return blogs.filter((blog) => blog.ipo_id === ipoId).reverse();
}

/** Analysis articles of the IPOs published around this post. */
export const getOtherReviews = async (blog: Blog, lang: Locale): Promise<Blog[]> => closestReviews(await getPublishedBlogs(lang), blog);

/** Slug to new bare path for every live post that redirects (lib/blog/merge.ts). */
export const getMergedBlogPaths = cache(cached(async (): Promise<Record<string, string>> => {
  const analysisSlugs = await getAnalysisSlugByIpo();
  const db = await getDb();
  const blogs = await db
    .collection('blogs')
    .find({ ...liveFilter(), article_type: { $in: [RETIRED_KIND, ...SECTION_KINDS] } }, { projection: { _id: 0, slug: 1, article_type: 1, ipo_id: 1 } })
    .toArray();
  return mergedPaths(blogs as unknown as Pick<Blog, 'slug' | 'article_type' | 'ipo_id'>[], analysisSlugs);
}, 'merged-blog-paths', CLOCK_TTL));
