# SEO audit

State of ipomilega.in as of 10 Dec 2026. `SEO_ARCHITECTURE.md` has the rules pages follow and the official guidance behind them.

## Search Console numbers

Export of 10 Dec 2026, last 3 months, web search.

- Totals: 1,798 clicks and 127,869 impressions. India is 99% of it.
- Mobile: 1,381 clicks, 112,762 impressions, CTR 1.22%, position 7.4. Desktop: 407 clicks, 14,414 impressions, CTR 2.82%, position 9.1.
- Daily clicks peaked at 109 on 3 Nov, ran 13 to 40 a day through late Nov and early Dec, and were 87 on 7 Dec. Impressions spiked to 18,298 and 16,427 on 11 and 12 Nov.

| Page group | Pages | Clicks | Impressions | CTR | Position |
| --- | --- | --- | --- | --- | --- |
| `/ipos/shareholder-quota` (en) | 1 | 1,139 | 77,398 | 1.47% | 7.5 |
| Hindi analysis pages | 97 | 51 | 12,782 | 0.40% | 7.3 |
| Hindi analysis articles | 45 | 45 | 8,621 | 0.52% | 7.2 |
| Hindi GMP articles | 39 | 42 | 7,598 | 0.55% | 6.9 |
| English GMP articles | 40 | 24 | 3,070 | 0.78% | 11.2 |
| English analysis articles | 50 | 13 | 2,908 | 0.45% | 9.5 |
| English analysis pages | 69 | 7 | 2,306 | 0.30% | 13.2 |
| English tools | 10 | 44 | 1,976 | 2.23% | 7.9 |
| Gujarati analysis pages | 56 | 25 | 1,718 | 1.46% | 4.3 |
| Gujarati analysis articles | 34 | 38 | 1,614 | 2.35% | 4.3 |
| Home | 1 | 247 | 681 | | |

| Language | Clicks | Impressions | CTR |
| --- | --- | --- | --- |
| English | 1,537 | 93,876 | 1.64% |
| Hindi | 158 | 31,433 | 0.50% |
| Gujarati | 110 | 5,260 | 2.09% |

| Query intent (top 1,000 queries) | Queries | Clicks | Impressions | Position |
| --- | --- | --- | --- | --- |
| Shareholder quota | 224 | 804 | 61,559 | 7.8 |
| GMP | 298 | 9 | 2,764 | 13.4 |
| Hinglish ("kya kam karti hai") | 81 | 8 | 2,029 | 7.3 |
| Devanagari | 100 | 13 | 1,822 | |
| Allotment | 77 | 14 | 477 | |
| Brand ("ipo milega") | | 169 | | |

One query, "upcoming ipos shareholder quota", has 45,131 impressions at position 8.0 and 0.22% CTR, while its close variants at the same position get 6 to 8%. We treat it as a search feature or suggestion impression, not a title problem.

**Page indexing:** 1,151 indexed and 610 not indexed (905 and 137 on 24 Oct). Reasons: Crawled, currently not indexed 524 (validation failed); Alternate page with proper canonical 36; Excluded by noindex 24; Not found 10; Discovered, currently not indexed 10; Page with redirect 4; Server error 2. The export has counts only, no URLs, so the 524 are not identified yet. The sitemaps list about 720 URLs (42 pages, 399 analysis, 258 blogs, 21 authors), so roughly 1,000 known URLs sit outside them. Most are the GMP, subscription and listing articles that have redirected since 6 Dec.

**Caveat:** the new titles, the tools pages and the article merge all shipped on 6 Dec 2026, so this export mostly measures the site before them. Compare again around 6 Jan 2027.

## What changed since the last audit

| Date | Change |
| --- | --- |
| 24 Oct | Hindi (`/hi`) and Gujarati (`/gu`), with hreflang, per-language canonicals and translations from the engine |
| 1 to 22 Nov | `/ipos/shareholder-quota` rebuilt as a deadline board, in all three languages |
| 22 Nov | Next.js 16.4.6 |
| 6 Dec | `/tools` and seven tool pages |
| 6 Dec | GMP, subscription and listing articles of an IPO with an analysis page redirect (308) to their section of that page (`lib/blog/merge.ts`); lists and sitemaps leave them out |
| 6 Dec | Titles reworded to match searches: "<Company> IPO GMP Today, Price, Dates, Lot Size & Allotment", quota IPOs lead with the quota and record date |
| 10 Dec | `/sitemap.xml` is a sitemap index with one sitemap per template under `/sitemaps/sitemap/<id>.xml`; the engine sends changed URLs to IndexNow each night |

## Fixed on 10 Dec 2026

- `/blogs/page/4` and `/authors/sneh-shah` answered 500 in all three languages. The post card had no icon for the engine's `shareholder-quota` article kind (`components/blog/PostCard.tsx`), so any list holding that article crashed. Which `/blogs` page that was moved as posts were added.
- The engine no longer writes GMP, subscription or listing articles for an IPO that has an analysis document, since the site redirects them (`ipomilega-engine/src/blogs/topics.js`, `MERGED_TYPES`).
- The analysis page h1 is "<Company> IPO", matching the title.
- The analysis page title carries the live GMP figure until the IPO lists ("<Company> IPO GMP Today +6.17%, Price, ..."), as the pages that rank for GMP searches do.
- The odds block on the analysis page is headed "<Company> IPO allotment chances"; no rival has a page for that search.
- `/api/*` responses carry `X-Robots-Tag: noindex`.
- The article prompt asks for a meta description built from the IPO's own figures. The old ones read "X IPO analysis covering the price band, dates, financials..." for every IPO.

## Search Console export of 18 Dec 2026

- Totals, last 3 months: 2,207 clicks, 146,127 impressions. Daily impressions back to about 3,200 on 14 Dec from 770 at the end of Nov.
- The 629 "Crawled, currently not indexed" URLs are 619 `opengraph-image` and `twitter-image` routes, 6 entity pages, 3 articles and 1 other page. Image routes are not pages, so this needs no fix. Do not press Validate fix again.
- "Page with redirect" went from 4 to 197: the merged GMP, subscription and listing articles (6 Dec). Expected.
- English pages still sit on page 2 for per-IPO searches: entity pages position 12.6, analysis articles 9.4, "<company> IPO subscription status" 20 to 30, "listing date" 25 to 44. Hindi and Gujarati rank 4 to 7.
- "<company> kya kaam karti hai" searches: 66 queries, 2,153 impressions, position 6.9.
- Lighthouse mobile lab, `/analysis/bls-polymers`: performance 84, SEO 100, LCP 3.9 s, CLS 0.02, TBT 110 ms, 603 KB transferred, 123 KB unused JS.

Changed on 18 Dec 2026:

- Analysis articles are now "<Company> IPO Review: What It Does, Financials, Valuation & Risks", so the entity page alone owns "GMP" in its title. The article gets the full AI analysis (business model, objects of the issue, OFS sellers, debt, ratios, peers, management, growth plans) and sections for each; its GMP is a short pointer to the entity page. Articles still due rewrite on their own because the fact fingerprint changed.
- `/ipos` title is "Upcoming IPO List: Mainboard & SME IPO Dates, Price & GMP" and its h1 "IPO list", in all three languages.

## Open, in priority order

1. Identify the 524 "Crawled, currently not indexed" URLs: in Search Console open that reason and export the URL list. Do not press Validate fix again until pages have changed.
2. The analysis article (`/blogs/<slug>-ipo-analysis`) and the entity page (`/analysis/<slug>`) are written from the same facts and split the same queries (English: article position 9.5, entity page 13.2). Decide whether the analysis article should also merge into the entity page.
3. Hindi pages get 31,433 impressions at 0.50% CTR against Gujarati's 2.09%. Re-measure after the 6 Dec title change before changing more.
4. Shareholder quota is 48% of query impressions at position 7 to 8. The page already has what rival lists lack: a dated table, counts and record dates. Queries naming one IPO ("nlc india renewables ipo shareholder quota", about 400 impressions, 0 clicks) have no page of their own before the RHP.
5. FAQPage is still emitted on the quota page (`components/shareholder-quota/guide/Faq.tsx`). Google retired FAQ rich results on 7 May 2026. Harmless, but it earns nothing.
6. Sitemaps still send `priority` and `changefreq`, which Google and Bing ignore.
7. Core Web Vitals field data has not been checked. HTML documents are 350 to 870 KB.
8. An IPO without an analysis document still has no indexable page: its slug shows a `noindex` "Analysis in progress" placeholder. Unknown slugs now return 404.

## Framework and rendering

Next.js 16.4.6 App Router, built as a standalone Node server on Railway. Every public page is server rendered with ISR: 5 minutes for home, `/ipos`, analysis, quota, planner and tool pages, 10 minutes for blog and author pages. The sitemaps render per request from cached reads. Engine writes purge the cache through `/api/revalidate`. Metadata goes in `<head>` for every client (`htmlLimitedBots`).

## Routes

Each route also exists under `/hi` and `/gu`.

| Route | Purpose | Indexed |
| --- | --- | --- |
| `/` | Live, upcoming and listed IPOs | yes |
| `/ipos`, `/ipos/<n>` | Every IPO, paged; filters are client state | yes, self canonical per page |
| `/ipos/shareholder-quota` | Shareholder quota IPOs by stage | yes |
| `/ipos/planner` | Application planner | yes |
| `/tools`, `/tools/<tool>` | Seven calculators and checkers | yes |
| `/analysis/<slug>` | IPO entity page, with GMP, subscription and listing sections | yes when an analysis exists, `noindex` placeholder otherwise, 404 for unknown slugs |
| `/blogs`, `/blogs/page/<n>` | Article list, 12 a page | yes, self canonical per page |
| `/blogs/<slug>` | One article; merged kinds redirect to the entity page | yes when live; drafts 404 |
| `/authors/<slug>` | Writer page with their articles | yes when the writer has a live post |
| `/about` | Data sources and scoring | yes |
| `/sitemap.xml`, `/sitemaps/sitemap/<id>.xml`, `/news-sitemap.xml`, `/robots.txt`, `/llms.txt` | Discovery | n/a |
| `/api/*`, `/ingest/*` | Data API and PostHog proxy | `/api/revalidate`, `/api/subscription` and `/ingest/` disallowed; the rest sends `X-Robots-Tag: noindex` |

`/analysis` redirects to `/ipos`, `/en/*` to the bare path, and the bare domain to `www`.

## Internal linking

Header and footer link the main sections. IPO cards and rows link entity pages. Entity pages link their live articles and the tools, and articles link back to the entity page. Links to a merged article are rewritten to its new section. Internal markdown links stay in the same tab. Visible breadcrumbs with BreadcrumbList sit on entity, article, list, quota, planner and tool pages.
