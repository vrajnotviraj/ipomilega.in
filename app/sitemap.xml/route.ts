import { SITE_URL } from '@/lib/seo/share';
import { SITEMAP_IDS } from '@/app/sitemaps/sitemap';

/** Sitemap index: one child sitemap per page template, at the URL Search Console and Bing already know. */
export function GET() {
  const children = SITEMAP_IDS.map((id) => `<sitemap><loc>${SITE_URL}/sitemaps/sitemap/${id}.xml</loc></sitemap>`).join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${children}
</sitemapindex>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
