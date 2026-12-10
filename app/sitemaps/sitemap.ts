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

type Entry = Omit<MetadataRoute.Sitemap[number], 'url' | 'alternates'>;

/** One <url> per language the page exists in, each listing every language as an alternate. */
const entries = (path: string, locales: readonly Locale[], extra: Entry): MetadataRoute.Sitemap =>
  locales.map((locale) => ({ url: `${SITE_URL}${localePath(locale, path)}`, alternates: { languages: languageAlternates(path, SITE_URL, locales) }, ...extra }));

/** The languages a translated page exists in. */
async function translatedLocales() {
  const translated = new Set(await getTranslatedKeys());
  return (kind: TranslationKind, id: string): Locale[] => LOCALES.filter((lang) => lang === 'en' || translated.has(`${kind}|${id}|${lang}`));
}

/** One sitemap per page template, so Search Console's Pages report can be filtered to each; app/sitemap.xml lists them at /sitemaps/sitemap/<id>.xml. */
export const SITEMAP_IDS = ['pages', 'analysis', 'blogs', 'authors'] as const;

export async function generateSitemaps() {
  return SITEMAP_IDS.map((id) => ({ id }));
}

export default async function sitemap({ id }: { id: Promise<string> }): Promise<MetadataRoute.Sitemap> {
  switch (await id) {
    case 'pages': {
      const quota = await getShareholderQuotaIpos();
      return [
        ...entries('/', LOCALES, { changeFrequency: 'hourly', priority: 1 }),
        ...entries('/ipos', LOCALES, { changeFrequency: 'hourly', priority: 0.9 }),
        ...entries('/ipos/planner', LOCALES, { changeFrequency: 'daily', priority: 0.7 }),
        ...entries('/ipos/shareholder-quota', LOCALES, { lastModified: quota.checkedAt ?? undefined, changeFrequency: 'daily', priority: 0.7 }),
        ...entries('/tools', LOCALES, { changeFrequency: 'daily', priority: 0.7 }),
        // The quota list and the planner are listed above under their /ipos URLs.
        ...TOOL_LINKS.filter((tool) => tool.href.startsWith('/tools/')).flatMap((tool) => entries(tool.href, LOCALES, { changeFrequency: 'daily', priority: 0.7 })),
        ...entries('/blogs', LOCALES, { changeFrequency: 'weekly', priority: 0.5 }),
        ...entries('/about', LOCALES, { changeFrequency: 'monthly', priority: 0.3 }),
      ];
    }
    case 'analysis': {
      const [analyses, localesOf] = await Promise.all([getAnalysisSlugs(), translatedLocales()]);
      return analyses.flatMap(({ _id, slug, updated_at }) =>
        entries(`/analysis/${slug}`, localesOf('analysis', _id), { lastModified: updated_at, changeFrequency: 'daily', priority: 0.8 })
      );
    }
    case 'blogs': {
      const [blogs, localesOf] = await Promise.all([getPublishedBlogs('en'), translatedLocales()]);
      return blogs.flatMap((blog) => entries(`/blogs/${blog.slug}`, localesOf('blog', blog._id), { lastModified: modifiedAtOf(blog), changeFrequency: 'monthly', priority: 0.5 }));
    }
    case 'authors': {
      const [authors, blogs] = await Promise.all([getAuthors(), getPublishedBlogs('en')]);
      // Only writers with a live post; an empty profile is noindex.
      const withPosts = new Set(blogs.map((blog) => blog.author_slug));
      return authors.filter((author) => withPosts.has(author.slug)).flatMap((author) => entries(`/authors/${author.slug}`, LOCALES, { changeFrequency: 'weekly', priority: 0.3 }));
    }
    default:
      return [];
  }
}
