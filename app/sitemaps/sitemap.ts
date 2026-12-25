import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo/share';
import { getAnalysisSlugs } from '@/lib/queries/ipos';
import { getShareholderQuotaIpos } from '@/lib/queries/shareholder-quota';
import { getPublishedBlogs } from '@/lib/queries/blogs';
import { getAuthors } from '@/lib/queries/authors';
import { getTranslatedKeys, type TranslationKind } from '@/lib/queries/translations';
import { modifiedAtOf } from '@/lib/seo/news-sitemap';
import { TOOL_LINKS } from '@/components/layout/nav-links';
import { languageAlternates, type Locale, localePath, LOCALES } from '@/lib/i18n/locales';

// Rendered per request from the cached reads, so the build needs no database.
export const dynamic = 'force-dynamic';

/** One <url> per language the page exists in, each listing every language as an alternate. */
const entries = (path: string, lastModified?: string, locales: readonly Locale[] = LOCALES): MetadataRoute.Sitemap =>
  locales.map((locale) => ({
    url: `${SITE_URL}${localePath(locale, path)}`,
    lastModified,
    alternates: { languages: languageAlternates(path, SITE_URL, locales) },
  }));

/** The languages a translated page exists in. */
async function translatedLocales() {
  const translated = new Set(await getTranslatedKeys());
  return (kind: TranslationKind, id: string): Locale[] => LOCALES.filter((lang) => lang === 'en' || translated.has(`${kind}|${id}|${lang}`));
}

/** The day every IPO page got its new title and content. Set it to the day that release goes live, and leave it alone on later releases. */
const IPO_PAGES_CHANGED_AT = '2026-12-24T00:00:00.000Z';

/** The later of the page's own last change and IPO_PAGES_CHANGED_AT; both are ISO strings, which sort by time. */
const ipoPageModifiedAt = (updatedAt = '') => (updatedAt > IPO_PAGES_CHANGED_AT ? updatedAt : IPO_PAGES_CHANGED_AT);

/** One sitemap per page template, so Search Console's Pages report can be filtered to each; app/sitemap.xml lists them at /sitemaps/sitemap/<id>.xml. */
export const SITEMAP_IDS = ['pages', 'analysis', 'blogs', 'authors'] as const;

export async function generateSitemaps() {
  return SITEMAP_IDS.map((id) => ({ id }));
}

export default async function sitemap({ id }: { id: Promise<string> }): Promise<MetadataRoute.Sitemap> {
  switch (await id) {
    case 'pages': {
      const [quota, analyses] = await Promise.all([getShareholderQuotaIpos(), getAnalysisSlugs()]);
      // The list changes when an IPO on it does.
      const listChangedAt = analyses.map(({ updated_at }) => updated_at ?? '').sort().at(-1);
      // The quota list and the planner are tools too, but live under /ipos.
      const tools = TOOL_LINKS.map((tool) => tool.href).filter((href) => href.startsWith('/tools/'));
      return [
        ...['/', '/ipos/planner', '/tools', ...tools, '/blogs', '/about'].flatMap((path) => entries(path)),
        ...entries('/ipos', listChangedAt || undefined),
        ...entries('/ipos/shareholder-quota', quota.checkedAt ?? undefined),
      ];
    }
    case 'analysis': {
      const [analyses, localesOf] = await Promise.all([getAnalysisSlugs(), translatedLocales()]);
      return analyses.flatMap(({ _id, slug, updated_at }) => entries(`/analysis/${slug}`, ipoPageModifiedAt(updated_at), localesOf('analysis', _id)));
    }
    case 'blogs': {
      const [blogs, localesOf] = await Promise.all([getPublishedBlogs('en'), translatedLocales()]);
      return blogs.flatMap((blog) => entries(`/blogs/${blog.slug}`, modifiedAtOf(blog), localesOf('blog', blog._id)));
    }
    case 'authors': {
      const [authors, blogs] = await Promise.all([getAuthors(), getPublishedBlogs('en')]);
      // Only writers with a live post; an empty profile is noindex.
      const withPosts = new Set(blogs.map((blog) => blog.author_slug));
      return authors.filter((author) => withPosts.has(author.slug)).flatMap((author) => entries(`/authors/${author.slug}`));
    }
    default:
      return [];
  }
}
