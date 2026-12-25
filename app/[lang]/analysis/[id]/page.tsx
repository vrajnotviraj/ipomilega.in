import { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import { AnalysisDetail } from "@/components/analysis/AnalysisDetail"
import { getShareFacts } from "@/components/analysis/analysis-facts"
import { IpoComprehensiveAnalysis } from "@/types/ipo-comprehensive-analysis"
import type { Ipo } from "@/types/ipo"
import { getAnalysisBySlug, getIpoNameBySlug, getMergedIpoSlug, getNeighbourIpos } from '@/lib/queries/ipos';
import { getIpoArticles } from '@/lib/queries/blogs';
import { buildShareDescription, openGraphBase, SITE_NAME, SITE_URL, titleFor } from '@/lib/seo/share';
import { fill, LANG_TAG, type Locale, localePath } from '@/lib/i18n/locales';
import { setLocale, t } from '@/lib/i18n/server';
import { indexingFor } from '@/lib/queries/translations';
import { hasListed } from '@/lib/ipo/format';
import { adjustedScoreOf } from '@/lib/ipo/score';
import { shortName } from '@/lib/ipo/tools/shareholder-quota-eligibility';
import { getShareholderQuotaIpos } from '@/lib/queries/shareholder-quota';
import { JsonLd, ORGANIZATION_ID, researchAuthor } from '@/lib/seo/json-ld';
import { FileSearch } from 'lucide-react';
import { ArrowLink } from '@/components/ui/ArrowLink';
import { EmptyState } from '@/components/ui/EmptyState';

export const revalidate = 300

type Params = { params: Promise<{ lang: string; id: string }> }

// Builds no pages ahead; each renders on its first visit and is then cached.
export function generateStaticParams() {
  return []
}

/** The title asks "apply or avoid" only until the IPO lists, since the page then drops the call. */
const entityTitleOf = (ipo: Ipo) => {
  const { entityTitle, listedTitle } = t().analysis.meta
  return hasListed(ipo) ? listedTitle : entityTitle
}

/** True when the IPO is on the shareholder quota list. */
async function hasShareholderQuota(slug: string) {
  const { buyBefore, ipos, closed } = await getShareholderQuotaIpos()
  return [...buyBefore, ...ipos, ...closed].some((row) => row.slug === slug)
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { lang: langParam, id } = await params
  const lang = setLocale(langParam)
  const data = await getAnalysisBySlug(id, lang)
  const d = t().analysis

  if (!data) {
    const name = await pendingIpoName(id, lang)
    return {
      title: name ? fill(d.meta.pendingTitle, { name }) : d.meta.pendingTitleNoName,
      description: d.meta.pendingDescription,
      robots: { index: false },
    }
  }

  const { ipos_analysis: analysis, ipo } = data
  const path = `/analysis/${id}`
  // The title drops "Limited", as searchers do; a quota IPO leads with the quota, which is what people search it for.
  const name = shortName(analysis.company_name)
  const title = fill((await hasShareholderQuota(ipo.slug ?? id)) ? d.meta.quotaTitle : entityTitleOf(ipo), { name })
  const shareFacts = { ...getShareFacts(analysis, ipo), companyName: name, score: adjustedScoreOf({ analysis, ipo }) }
  const description = buildShareDescription(shareFacts, d.share, lang)

  return {
    title: titleFor(title),
    description,
    // Names the per-IPO card explicitly, since openGraphBase's site card would otherwise win.
    openGraph: {
      ...openGraphBase(lang),
      images: [{ url: `${path}/opengraph-image`, width: 1200, height: 630, alt: fill(d.meta.imageAlt, { name: analysis.company_name, site: SITE_NAME }) }],
      type: 'article',
      title,
      description,
      url: localePath(lang, path),
      publishedTime: analysis.created_at ? String(analysis.created_at) : undefined,
      modifiedTime: analysis.updated_at ? String(analysis.updated_at) : undefined,
      section: d.meta.section,
    },
    twitter: { card: 'summary_large_image', title, description, creator: '@ipomilega' },
    ...(await indexingFor('analysis', analysis._id, lang, path)),
    category: 'Finance',
  }
}

/** JSON-LD: the analysis as an Article, credited to the research desk as the page's byline shows. */
function generateStructuredData(analysis: IpoComprehensiveAnalysis, ipo: Ipo, id: string, lang: Locale) {
  const name = analysis.company_name
  const url = `${SITE_URL}${localePath(lang, `/analysis/${id}`)}`
  const d = t().analysis.meta

  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: fill(entityTitleOf(ipo), { name }),
    description: fill(d.description, { name }),
    url,
    inLanguage: LANG_TAG[lang],
    image: [{ '@type': 'ImageObject', url: `${SITE_URL}/analysis/${id}/opengraph-image`, width: 1200, height: 630 }],
    datePublished: analysis.created_at,
    dateModified: analysis.updated_at ?? analysis.created_at,
    author: researchAuthor,
    publisher: { '@id': ORGANIZATION_ID },
    about: { '@type': 'Corporation', name, description: analysis.fundamentals?.business_model },
  }
}

/** Shown for a slug whose prospectus has not been analysed yet. */
function AnalysisInProgress() {
  const d = t()
  return (
    <div className="app-container flex min-h-screen flex-col items-start justify-center gap-6 pt-16 sm:items-center">
      <div className="w-full max-w-md">
        <EmptyState icon={FileSearch} title={d.analysis.inProgress.title} hint={d.analysis.inProgress.hint} />
      </div>
      <ArrowLink href="/">{d.common.backToHome}</ArrowLink>
    </div>
  )
}

/** The name of an IPO whose analysis is pending. A slug no IPO has redirects to the IPO a duplicate was merged into, else 404s. */
async function pendingIpoName(slug: string, lang: Locale): Promise<string> {
  const name = await getIpoNameBySlug(slug)
  if (name !== null) return name
  const merged = await getMergedIpoSlug(slug)
  if (merged) permanentRedirect(localePath(lang, `/analysis/${merged}`))
  notFound()
}

export default async function AnalysisPage({ params }: Params) {
  const { lang: langParam, id } = await params
  const lang = setLocale(langParam)
  const data = await getAnalysisBySlug(id, lang)

  if (!data) {
    // Redirects or 404s when no IPO has the slug.
    await pendingIpoName(id, lang)
    return <AnalysisInProgress />
  }

  const [articles, otherIpos] = await Promise.all([getIpoArticles(data.ipo._id, lang), getNeighbourIpos(id)])
  return (
    <>
      <JsonLd data={generateStructuredData(data.ipos_analysis, data.ipo, id, lang)} />
      <AnalysisDetail analysis={data.ipos_analysis} ipo={data.ipo} articles={articles} otherIpos={otherIpos} />
    </>
  )
}
