# SEO audit

State of ipomilega.in as of 24 Dec 2026. `SEO_ARCHITECTURE.md` has the rules pages follow and the official guidance behind them.

## Search Console numbers

Export of 24 Dec 2026, last 3 months, web search. Data runs to 22 Dec.

- Totals: 2,624 clicks and 180,005 impressions (1,798 and 127,869 on 10 Dec). India is 99% of it.
- Mobile: 2,035 clicks, 158,132 impressions, CTR 1.29%, position 7.0. Desktop: 577 clicks, 21,037 impressions, CTR 2.74%, position 9.6.
- Last 7 days: 468 clicks and 35,637 impressions, against 323 and 14,235 in the 7 days before. Daily impressions went from 1,442 on 19 Dec to 11,605 on 22 Dec, and CTR fell to 1%.

| Page group | Pages | Clicks | Impressions | CTR | Position | Position on 10 Dec |
| --- | --- | --- | --- | --- | --- | --- |
| `/ipos/shareholder-quota` (en) | 1 | 1,455 | 81,206 | 1.79% | 7.3 | 7.5 |
| Hindi analysis pages | 139 | 176 | 32,159 | 0.55% | 6.8 | 7.3 |
| Hindi analysis articles | 63 | 84 | 16,580 | 0.51% | 6.9 | 7.2 |
| Hindi GMP articles | 39 | 42 | 7,908 | 0.53% | 6.9 | 6.9 |
| English tools | 8 | 125 | 8,993 | 1.39% | 8.6 | 7.9 |
| English analysis pages | 112 | 43 | 6,132 | 0.70% | 10.3 | 13.2 |
| English analysis articles | 67 | 26 | 5,256 | 0.49% | 8.8 | 9.5 |
| English GMP articles | 41 | 24 | 3,231 | 0.74% | 11.1 | 11.2 |
| Gujarati analysis articles | 50 | 91 | 5,055 | 1.80% | 4.3 | 4.3 |
| Gujarati analysis pages | 83 | 46 | 3,029 | 1.52% | 4.5 | 4.3 |
| Home | 1 | 345 | 1,529 | 22.56% | 6.7 | |

| Language | Clicks | Impressions | CTR |
| --- | --- | --- | --- |
| English | 2,088 | 112,743 | 1.85% |
| Hindi | 347 | 60,588 | 0.57% |
| Gujarati | 196 | 10,566 | 1.86% |

| Query intent (top 1,000 queries) | Queries | Clicks | Impressions | Position |
| --- | --- | --- | --- | --- |
| Shareholder quota | 189 | 1,051 | 63,945 | 7.6 |
| of which Mahanadi Coalfields or Coal India | 28 | 65 | 4,781 | 6.4 |
| GMP (no longer targeted) | 431 | 54 | 8,438 | 9.1 |
| Devanagari | 138 | 24 | 3,626 | 7.0 |
| Hinglish ("kya kaam karti hai") | 73 | 11 | 2,643 | 6.3 |
| Allotment | 72 | 22 | 731 | 22.1 |
| Brand ("ipo milega") | 2 | 256 | 293 | 1.0 |
| Review, good or bad, apply | 3 | 1 | 10 | 7.4 |

The page and query tables hold only the top 1,000 rows each, so group sums differ a little from the totals. "upcoming ipos shareholder quota" has 45,412 impressions at position 8.0 and 0.22% CTR, while its close variants at the same position get 6 to 9%. We treat it as a search feature or suggestion impression, not a title problem.

**Page indexing:** 1,102 indexed and 2,279 not indexed on 21 Dec (1,151 and 610 in the 10 Dec export).

| Reason | 10 Dec | 18 Dec | 24 Dec |
| --- | --- | --- | --- |
| Crawled, currently not indexed | 524 | 629 | 1,695 |
| Page with redirect | 4 | 197 | 282 |
| Alternate page with proper canonical | 36 | | 258 |
| Not found | 10 | | 24 |
| Excluded by noindex | 24 | | 12 |
| Discovered, currently not indexed | 10 | | 5 |
| Server error | 2 | | 2 |
| Google chose a different canonical | | | 1 |

- **Crawled, currently not indexed.** Of the 1,000 URLs in the 24 Dec export (Search Console's limit), 994 are `opengraph-image` and `twitter-image` addresses and two are a font and an icon. They are no loss in search. New pages now name one image address each. An old address with a hash (`twitter-image?d37e...`) redirects but keeps the hash, so the count will fall slowly.
- The other four are pages, and none has a technical fault. `/hi` and `/gu/analysis/conceptia-technologies` were crawled the day their analysis was published, `/analysis/veritas-finance` had just moved from `/analysis/veritas-finance-1`, and `/hi/ipos/19` is a deep list page with little search value.
- **Alternate page with proper canonical.** 256 of the 258 are links with `?ipo=` (245) or `?filter=` (11), each canonical to the bare page. Google asks for no action.
- **Not found.** 24 URLs: author and blog pages past the last page, an archived InvIT, retired addresses and junk (`/$`, `/&`, `/10`). Five old IPO addresses now redirect to their analysis page; 404 is right for the rest.
- **Page with redirect.** The merged articles. It will rise again as the remaining GMP articles redirect.

**Caveats:** the December core update ended on 18 Dec, two days before the impression jump, so the jump cannot be credited to site changes. Compare from 25 Dec at the earliest. GMP searches were 8,438 impressions and 54 clicks, so expect impressions to drop with little loss of clicks.

## What changed since 24 Oct

| Date | Change |
| --- | --- |
| 24 Oct | Hindi (`/hi`) and Gujarati (`/gu`), with hreflang, per-language canonicals and translations from the engine |
| 1 to 22 Nov | `/ipos/shareholder-quota` rebuilt as a deadline board, in all three languages |
| 22 Nov | Next.js 16.4.6 |
| 6 Dec | `/tools` and seven tool pages |
| 6 Dec | GMP, subscription and listing articles of an IPO with an analysis page redirect (308) to their section of that page (`lib/blog/merge.ts`); lists and sitemaps leave them out |
| 6 Dec | Titles reworded to match searches: "<Company> IPO GMP Today, Price, Dates, Lot Size & Allotment", quota IPOs lead with the quota and record date |
| 10 Dec | `/sitemap.xml` is a sitemap index with one sitemap per template under `/sitemaps/sitemap/<id>.xml`; the engine sends changed URLs to IndexNow each night |
| 18 Dec | Analysis articles retitled "<Company> IPO Review: ..." and given the full AI analysis; `/ipos` title and h1 lead with "Upcoming IPO List" and "IPO list" |
| 24 Dec | GMP removed from the whole site; entity pages show an Apply, Avoid or Wait call |

## Fixed on 10 Dec 2026

- `/blogs/page/4` and `/authors/sneh-shah` answered 500 in all three languages. The post card had no icon for the engine's `shareholder-quota` article kind (`components/blog/PostCard.tsx`), so any list holding that article crashed. Which `/blogs` page that was moved as posts were added.
- The engine no longer writes GMP, subscription or listing articles for an IPO that has an analysis document, since the site redirects them (`ipomilega-engine/src/blogs/topics.js`, `MERGED_TYPES`).
- The analysis page h1 is "<Company> IPO", matching the title.
- The odds block on the analysis page is headed "<Company> IPO allotment chances"; no rival has a page for that search.
- `/api/*` responses carry `X-Robots-Tag: noindex`.
- The article prompt asks for a meta description built from the IPO's own figures. The old ones read "X IPO analysis covering the price band, dates, financials..." for every IPO.

## Changed on 24 Dec 2026

- `/tools/gmp-accuracy` redirects (308) to `/tools` in each language.
- Every `/twitter-image` address and every `/hi`, `/gu` or `/en` preview image redirects to the page's one `/opengraph-image`, and article JSON-LD names that address in every language.
- Sitemaps no longer send `priority` or `changefreq`.
- The quota page description names three IPOs and says how many more there are; it used to say 4 and name 3.
- The quota table tells readers to buy before the RHP is filed when a draft is filed or approved. Rumoured IPOs still say only that dates are not announced.
- Closed and recently listed quota IPOs show how many times the shareholder and retail pools were subscribed, and a new question covers whether the quota improves the odds.
- FAQPage is gone from the quota page; the questions stay. List items without their own page no longer repeat the list's URL in JSON-LD.
- Hindi and Gujarati analysis descriptions lead with what the company does, and the heading above that text names the company.
- Listed IPOs have their own title, without "Apply or Avoid".
- The byline, `dateModified` and sitemap `lastmod` of an entity page use one date: its last edit, subscription reading or listing.
- A closed or listed IPO no longer says "subscribed so far", and a quota whose last day to buy has passed says so.
- The allotment chances table includes IPOs that closed but have not listed.
- Hindi entity titles ask what the company does. Hindi and Gujarati descriptions have room for the whole business sentence: with the current content 6 Hindi and 2 Gujarati ones are still cut, from 86 and 102.
- The allotment chances description leads with the live retail odds of two IPOs.
- `/blogs` pages link to every page number. It used to take up to eight clicks through "Next" to reach the last page.
- The sitemap gives every entity page the release date as its `lastmod`, unless it changed later.

## Open, in priority order

1. After release, check `/analysis/veritas-finance` and the two Conceptia pages with URL Inspection in about two weeks. Request indexing only for one that is still missing. Do not press Validate fix on the image group before the image change is live.
2. Hindi pages get 60,588 impressions at 0.57% CTR. The business question now leads their titles and descriptions; compare CTR on "<company> kya kaam karti hai" searches after four weeks (baseline: 1,034 impressions and 4 clicks in 7 days).
3. The analysis article and the entity page both stay, with no redirect or canonical between them. Outside GMP they share 53 listed queries: 482 of the entity pages' 3,667 impressions and 425 of the articles' 897, with 3 clicks each. Gujarati articles also earn more clicks than Gujarati entity pages (91 against 46). To look again, export the queries of one IPO's two pages four weeks after the title change.
4. Allotment searches sit at position 22. The site never names the registrar, which rivals do.
5. Shareholder quota searches are the biggest group, at position 7.6. The title promises record dates while no upcoming IPO has one. Left alone because the page earns 55% of all clicks; if it changes, change it once and compare after four weeks.
6. NLC India Renewables shows "Filed on 23 Nov"; another site reported 19 Nov. Check the date against the offer document.
7. Core Web Vitals field data has not been checked. Lighthouse mobile on 24 Dec, one run each: LCP 1.6 to 1.7 s and performance 93 to 99 on home, the quota page and `/analysis/bls-polymers`. The 3.9 s of 18 Dec did not repeat.
8. No entity page links to another entity page. 36 of 154 hang off a single `/ipos/<n>` page, up to 17 clicks from home, because that pager only has Previous and Next.
9. Analysis articles written during bidding still say the IPO "is open" after it closes. The fix is in the engine's article prompt, then a one-off rewrite.
10. About nine entity pages have a business sentence that says the data is missing. Fill `fundamentals.business_model` from the RHP in the engine admin.
11. An IPO without an analysis document has no indexable page: its slug shows a `noindex` "Analysis in progress" placeholder.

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
| `/tools`, `/tools/<tool>` | Calculators and checkers | yes |
| `/analysis/<slug>` | IPO entity page, with subscription and listing sections | yes when an analysis exists, `noindex` placeholder otherwise, 404 for unknown slugs |
| `/blogs`, `/blogs/page/<n>` | Article list, 12 a page | yes, self canonical per page |
| `/blogs/<slug>` | One article; merged kinds redirect to the entity page | yes when live; drafts 404 |
| `/authors/<slug>` | Writer page with their articles | yes when the writer has a live post |
| `/about` | Data sources and scoring | yes |
| `/sitemap.xml`, `/sitemaps/sitemap/<id>.xml`, `/news-sitemap.xml`, `/robots.txt`, `/llms.txt` | Discovery | n/a |
| `/api/*`, `/ingest/*` | Data API and PostHog proxy | `/api/revalidate`, `/api/subscription` and `/ingest/` disallowed; the rest sends `X-Robots-Tag: noindex` |

`/analysis` redirects to `/ipos`, `/tools/gmp-accuracy` to `/tools`, `/en/*` to the bare path, and the bare domain to `www`.

## Internal linking

Header and footer link the main sections. IPO cards and rows link entity pages. Entity pages link their live articles and the tools, and articles link back to the entity page. Links to a merged article are rewritten to its new section. Internal markdown links stay in the same tab. Visible breadcrumbs with BreadcrumbList sit on entity, article, list, quota, planner and tool pages.
