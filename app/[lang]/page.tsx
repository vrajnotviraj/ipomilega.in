import { BlogSection } from '@/components/home/BlogSection';
import { getIpoBuckets } from '@/lib/queries/ipos';
import { QuotaTeaser } from '@/components/shareholder-quota/QuotaTeaser';
import { getShareholderQuotaIpos } from '@/lib/queries/shareholder-quota';
import { getFeaturedBlogs } from '@/lib/queries/blogs';
import { Metadata } from 'next';
import { Hero } from '@/components/home/Hero';
import { BoardHeading } from '@/components/home/board/BoardHeading';
import { BoardIpos } from '@/components/home/board/BoardIpos';
import { BoardTabs } from '@/components/home/board/BoardTabs';
import { CallRecord } from '@/components/home/CallRecord';
import { homeBoardOf } from '@/components/home/model/home-board';
import { alternatesFor, openGraphBase } from '@/lib/seo/share';
import { setLocale, t } from '@/lib/i18n/server';
import { localePath } from '@/lib/i18n/locales';

// Served from the ISR cache; /api/revalidate purges it sooner.
export const revalidate = 300;

type Params = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const lang = setLocale((await params).lang);
  const d = t().home.meta;
  return {
    title: { absolute: d.title },
    description: d.description,
    openGraph: { ...openGraphBase(lang), url: localePath(lang, '/'), title: d.ogTitle, description: d.ogDescription },
    twitter: { card: 'summary_large_image', title: d.ogTitle, description: d.ogDescription, creator: '@ipomilega' },
    alternates: alternatesFor(lang, '/'),
  };
}

// Awaited without a <Suspense> boundary: under ISR the data is ready at build time, and a
// boundary would ship a spinner that delays LCP.
export default async function HomePage({ params }: Params) {
  const lang = setLocale((await params).lang);
  const [buckets, blogs, { ipos: quota }] = await Promise.all([getIpoBuckets(), getFeaturedBlogs(lang), getShareholderQuotaIpos()]);
  const mainboard = homeBoardOf(buckets, 'Mainboard');
  const sme = homeBoardOf(buckets, 'SME');
  const hasCards = [mainboard, sme].every(({ open, soon }) => open.length + soon.length > 0);

  return (
    <div className="app-container min-h-screen pt-16">
      <Hero />
      <BoardTabs
        views={{
          Mainboard: { heading: <BoardHeading home={mainboard} other={sme} />, content: <BoardIpos {...mainboard} /> },
          SME: { heading: <BoardHeading home={sme} other={mainboard} />, content: <BoardIpos {...sme} /> },
        }}
      />
      <div className="space-y-3 pt-10 sm:pt-12">
        <QuotaTeaser count={quota.length} />
        <CallRecord />
      </div>
      {/* A board without cards shows the signup in their place. */}
      <BlogSection blogs={blogs} showSignup={hasCards} />
    </div>
  );
}
