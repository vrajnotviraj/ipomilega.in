import { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { alternatesFor, openGraphBase, titleFor } from "@/lib/seo/share";
import { collectionJsonLd, JsonLd } from "@/lib/seo/json-ld";
import { setLocale, t } from "@/lib/i18n/server";
import { fill, localePath, type Locale } from "@/lib/i18n/locales";
import { getIpoBuckets } from "@/lib/queries/ipos";
import { getShareholderQuotaIpos } from "@/lib/queries/shareholder-quota";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Disclaimer } from "@/components/ui/Disclaimer";
import IposClient from "@/components/ipos/IposClient";
import { ListQuestions } from "@/components/ipos/guide/ListQuestions";
import { nameList } from "@/components/ipos/guide/name-list";
import { PAGE_SIZE } from "@/components/ipos/model/query";
import { toRows } from "@/components/ipos/model/to-rows";
import type { Row } from "@/components/ipos/model/types";
import { ipoPagePath } from "@/components/ipos/model/url";
import { pageFromSegments } from "@/components/ui/pager";

export const revalidate = 300;

// Builds no pages ahead; each renders on its first visit and is then cached.
export function generateStaticParams() {
  return [];
}

type Params = { params: Promise<{ lang: string; page?: string[] }> };

const pageOf = async ({ params }: Params) => pageFromSegments((await params).page);

/** Today in India, such as "December 2026". */
const todayIn = (parts: Intl.DateTimeFormatOptions) => new Date().toLocaleDateString("en-GB", { ...parts, timeZone: "Asia/Kolkata" });

/** Page 1 is about the open and upcoming IPOs, later pages about the listed ones. */
function describe(rows: Row[], page: number, lang: Locale) {
  const { meta } = t().ipos;
  if (page > 1) return { title: fill(meta.listedTitle, { page }), description: fill(meta.listedDescription, { page }) };
  const namesAt = (stage: Row["stage"]) => nameList(rows.filter((row) => row.stage === stage), 2, lang);
  return {
    title: fill(meta.title, { month: todayIn({ month: "long", year: "numeric" }) }),
    description: fill(meta.description, { open: namesAt("Open"), upcoming: namesAt("Upcoming") }),
  };
}

export async function generateMetadata(props: Params): Promise<Metadata> {
  const lang = setLocale((await props.params).lang);
  const page = (await pageOf(props)) ?? 1;
  const { title, description } = describe(toRows(await getIpoBuckets()), page, lang);
  const url = ipoPagePath(page);
  return {
    title: titleFor(title),
    description,
    alternates: alternatesFor(lang, url),
    openGraph: { ...openGraphBase(lang), title, description, url: localePath(lang, url) },
  };
}

/** /ipos: every IPO by stage, then the questions. /ipos/<n>: a page of the listed IPOs. */
export default async function IposPage(props: Params) {
  const lang = setLocale((await props.params).lang);
  const page = await pageOf(props);
  if (!page) notFound();

  const [buckets, quota] = await Promise.all([getIpoBuckets(), getShareholderQuotaIpos()]);
  const rows = toRows(buckets);
  const listed = rows.filter((row) => row.stage === "Listed");
  const lastPage = Math.max(1, Math.ceil(listed.length / PAGE_SIZE));
  if (page > lastPage) redirect(localePath(lang, ipoPagePath(lastPage)));

  const { nav } = t().common;
  const path = ipoPagePath(page);
  const { title, description } = describe(rows, page, lang);
  const onThisPage = page > 1 ? listed.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE) : rows.filter((row) => row.stage !== "Listed");
  const items = onThisPage.map((row) => ({ name: `${row.name} IPO`, href: row.slug ? `/analysis/${row.slug}` : path }));

  return (
    <div className="app-container pt-24 pb-16">
      <JsonLd data={collectionJsonLd({ lang, path, name: title, description, items })} />
      <Breadcrumbs crumbs={[{ name: nav.home, href: "/" }, { name: nav.ipos, href: "/ipos" }]} />
      <IposClient key={page} rows={rows} today={todayIn({ day: "numeric", month: "short", year: "numeric" })} initialPage={page} quotaCount={quota.ipos.length} />
      {page === 1 && <ListQuestions rows={rows} />}
      <Disclaimer className="mt-10 max-w-[65ch]" />
    </div>
  );
}
