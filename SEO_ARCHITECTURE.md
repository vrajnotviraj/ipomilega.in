# SEO architecture

How ipomilega.in is laid out for search, and the rules new pages follow. `SEO_AUDIT.md` has the current state and open gaps. "Official rules we follow" at the end lists the Google and IndexNow guidance behind these rules. The rules for writing articles live in `CONTENT_RULES.md` in the engine repo.

## URL architecture

| Page | URL | Owns |
| --- | --- | --- |
| Home | `/` | IPO Milega, live IPOs |
| IPO list | `/ipos` | "upcoming IPO list", open and closed IPOs |
| Listed IPOs | `/ipos/<n>` from 2 | listed IPOs and their gains, 10 a page |
| IPO entity page | `/analysis/<ipo slug>` | "<Company> IPO", "apply or avoid", and its facts: price, dates, lot size, subscription, allotment, listing |
| Shareholder quota | `/ipos/shareholder-quota` | which parent shares qualify, and by when to buy |
| Planner and tools | `/ipos/planner`, `/tools`, `/tools/<tool>` | one calculator or checker each |
| Article | `/blogs/<ipo slug>-ipo-<type>` | one search intent per IPO (see below) |
| Blog index | `/blogs`, `/blogs/page/<n>` | the list of articles, 12 a page |
| Author | `/authors/<slug>` | one writer and their articles |
| About | `/about` | who publishes the site |

URLs never change once live. If one has to move, add a permanent redirect in `next.config.ts` to the closest page, never to the home page.

## Languages

English is the reference and lives at the bare path. Hindi is the same path under `/hi/` and Gujarati under `/gu/`; slugs are shared, so a page's URL only ever gains a prefix. `/en` is the internal route name and redirects to the bare path.

- `<html lang>` is `en-IN`, `hi-IN` or `gu-IN`. Every page sets its canonical and an hreflang set (each language it exists in plus `x-default`, the English page) through `alternatesFor` in `lib/seo/share.ts`. The sitemap repeats the same set as `xhtml:link`.
- UI words come from `messages/<lang>/*.json`. Analysis documents and articles are translated once by the engine's `translate` job into the `translations` collection and laid over the English document when the page is read, so a translation costs one model call and is then served from the cache like everything else.
- A Hindi or Gujarati entity or article page with no stored translation yet shows the English text with `noindex` (no canonical, since a canonical to another URL on top of `noindex` is a mixed signal), and stays out of both sitemaps and every hreflang set, until the translation lands.
- Company names, exchange names, IPO, RHP and every number, date and currency stay in Latin script. Finance terms use the transliterated words readers search for (प्राइस बैंड, લોટ સાઇઝ), never purist coinages.
- Open Graph images and `/api/*` stay English. The news sitemap lists each fresh article once per language it is translated into, with that language's `news:language`. Translated articles say so under the byline and name the English version as the reference.
- No redirect by browser language. The header switcher links each page to its other versions, so users and crawlers choose.

## Page types and intents

Each IPO has one entity page and a few articles. Each article owns a different question:

| Type | Slug suffix | Question |
| --- | --- | --- |
| analysis | `-ipo-analysis` | Is this IPO worth a look? Business, financials, valuation, risks |
| subscription | `-ipo-subscription` | How much demand is there, by category and by day? |
| allotment | `-ipo-allotment` | When is allotment and how do I check it? |
| listing | `-ipo-listing` | How did it list against the issue price? |

Subscription and listing are sections of the entity page (`#subscription`, `#listing`) once the IPO has an analysis document. Their old article URLs redirect permanently to that section (`lib/blog/merge.ts`), lists and sitemaps leave them out, and the engine no longer writes them. Only an IPO with no analysis document gets them as articles.

The site shows no grey market premium (GMP) figures anywhere. The word appears only in the questions section of each entity page (`components/analysis/questions/`), which answers "<company> IPO GMP" searches by saying we publish no figure and linking to our call or the listing result. It stays out of titles, descriptions, other headings, JSON-LD, sitemaps, articles and every other page, and the section has no FAQPage markup. Old `-ipo-gmp` articles redirect to the entity page, or to `/ipos` when there is none, and `/tools/gmp-accuracy` redirects to `/tools`.

There are no per-day or per-hour pages. A new subscription figure updates the entity page or the existing subscription article.

## Canonical and indexing rules

- Every indexable page sets a self canonical through `alternates.canonical`.
- Query strings (`/ipos?status=open`, filters, sorting) canonicalise to the bare path.
- Paged lists (`/ipos/<n>`, `/blogs/page/<n>`) each have a self canonical, never one to page 1.
- `robots.ts` blocks `/api/revalidate`, `/api/subscription` and `/ingest/`. Every `/api/*` response sends `X-Robots-Tag: noindex`, and the rest stay crawlable so crawlers can read that header.
- An unknown IPO slug or a draft article returns 404. An IPO whose analysis is pending gets a `noindex` placeholder, never a thin indexed page.

## Metadata rules

- Titles are unique and say what the page answers in the words people search: "<Company> IPO: Apply or Avoid? Price, Dates, Subscription & Allotment" for the entity page, and the article type's fixed title for articles.
- Entity page titles drop "Limited". Once the IPO lists, the title is "<Company> IPO: Listing Price, Gain, Subscription & Analysis" (`meta.listedTitle`), since the page then drops the Apply or Avoid call. Hindi titles ask what the company does ("कंपनी क्या काम करती है") before the Apply or Avoid or listing part, the largest question those pages rank for. A shareholder quota IPO leads with the quota and record date until it moves to Recently listed.
- Descriptions give the answer with the page's own figures or dates. The entity page's (`buildShareDescription` in `lib/seo/share.ts`, at most 160 characters in English and 260 in Hindi and Gujarati) leads with the IPO's figures in English, and with what the company does in Hindi and Gujarati, for "<company> kya kaam karti hai" searches. The allotment chances tool's leads with the retail odds of two open or closed IPOs. No topic lists, no keyword lists and no `keywords` meta.
- Titles stay within 70 characters, the length Bing Webmaster's Site Scan warns above. `titleFor` in `lib/seo/share.ts` fits them: a longer title drops "Limited", then its last comma or colon part.
- `/ipos` puts the current month in its title and names two open and two upcoming IPOs in its description, both from live data. `/ipos/<n>` has its own title, H1 and description about listed IPOs. A number past the last page redirects to the last page.
- One H1 per page, matching the title's intent. The entity page H1 is "<Company> IPO".
- OpenGraph and Twitter tags on every article and entity page.
- One preview image per page, at `<bare path>/opengraph-image`, shared by all three languages, og:image, twitter:image and JSON-LD. `/twitter-image` and the `/hi` and `/gu` image URLs redirect to it. Never block or `noindex` it: Discover and image previews use it.

## Internal linking rules

- Every article links to its IPO entity page (or `/ipos` until one exists) and to the other articles about the same IPO, under "More on <Company> IPO".
- Every article also links to the analysis articles of 4 other IPOs published closest to it, under "Reviews of other IPOs" (`lib/blog/reviews.ts`). The newest and oldest articles get links this way too.
- The IPO card beside an article shows the price band and bidding dates from the IPO's current record, so an older article sits next to up-to-date facts.
- The entity page lists every published article for that IPO under "Latest on <Company> IPO".
- A link to a merged article is rewritten to its section of the entity page, so no internal link goes through a redirect.
- `/blogs` pages link to every other page of the list by number, so no article is more than a few clicks deep.
- Anchor text is the page title or a plain description, never "click here".
- Visible breadcrumbs: Home / IPOs / <Company> IPO, and Home / Blog / <title>.

## Page weight

`/ipos` sends the browser one small row per IPO (`components/ipos/model/to-rows.ts`). All four stages are in the HTML with the unchosen ones `hidden`, which Google indexes; never load a stage on click.

## Structured data rules

- Root layout: one Organization and one WebSite node.
- Entity page: Article about the Corporation, plus BreadcrumbList. No FAQPage.
- Article page: BlogPosting with headline, description, image, datePublished, dateModified, author and publisher, plus BreadcrumbList.
- Author page: ProfilePage. Blog list: a collection of its posts. The IPO list, tool and quota pages: a CollectionPage and BreadcrumbList, with questions in visible text and no FAQPage.
- A list item gets a `url` only when it has a page of its own.
- A post by "IPO Milega Research" names the Organization as author; any other post names its writer as a Person. The engine credits new articles to the research desk; older ones keep their writer (`CONTENT_RULES.md` there).
- Structured data only repeats what the page shows. No schema is added for rich results Google no longer shows.

## Sitemap rules

- `/sitemap.xml` is a sitemap index. It lists one sitemap per page template at `/sitemaps/sitemap/<id>.xml`: `pages`, `analysis`, `blogs` and `authors`, so Search Console's Pages report can be filtered by template.
- They list only canonical, indexable URLs, with `lastModified` from the real update time where there is one. No `priority` or `changefreq`, which Google ignores.
- An entity page last changed at its analysis edit, its last subscription reading or its listing, whichever is latest (`lib/seo/entity-modified.ts`), never at a render or a price tick. The queries in `lib/queries/ipos.ts` apply it, so the byline, `dateModified`, `article:modified_time` and the sitemap give the same date. The sitemap alone uses `IPO_PAGES_CHANGED_AT` (`app/sitemaps/sitemap.ts`) when that is later: the day a release changed the title and content of every entity page. Set it to the day that release goes live, and never for a smaller change. A new logo or a re-link in the engine does not count as an edit.
- `/ipos` last changed when the newest entity page did.
- `/news-sitemap.xml` lists engine articles other than analysis first published in the last 48 hours, as Google News requires, in English and in every language they are translated into.
- Drafts, 404s, redirects (merged articles included) and filter URLs are never listed.
- The engine's `indexnow` job sends the sitemap URLs whose `lastModified` falls in the last day to IndexNow each night at 00:05 IST.

## IPO lifecycle

The engine derives a stage from the IPO's dates: UPCOMING, OPEN, FINAL_DAY, CLOSED, ALLOTMENT, LISTED. The stage decides which article is due next. An IPO page is never deleted after listing. It keeps its price, subscription and listing figures as a permanent record.

## Content lifecycle

1. The engine reads IPO data from Mongo and builds a fact sheet.
2. It picks the IPO's next due article from its stage and an internal interest tier (high, normal, low).
3. The OpenAI Batch API writes the article from the fact sheet only.
4. Validation checks every number, link and phrase against the fact sheet. Articles that pass are published; the rest stay in draft for an editor.
5. The site is revalidated, so the sitemap, entity page links and news sitemap pick the article up.

An article's `updated_at` changes only when its text changes. Live figures on the page do not touch it.

## Article creation rules

- With an analysis document: analysis and allotment only. Subscription and listing live on the entity page.
- Without one, high interest: subscription (refreshed once per bidding day and once with the final figures), allotment, listing.
- Without one, normal: subscription with the final figures, allotment, listing.
- Low interest (small SME with little demand): no subscription article, and an analysis article only once an AI analysis exists.
- If a page already owns the intent, update it or skip. A hand-written analysis post for an IPO blocks an engine analysis for it. `CONTENT_RULES.md` in the engine has the exact timing.

## AEO principles

Answer engines use the same signals as search. So there is no separate AI content and no question stuffing. `public/llms.txt` exists as a short site summary, but Google ignores it. Each page answers its question in the first paragraph, uses clear headings and tables, names its sources and keeps the facts consistent with the entity page.

## Historical data strategy

Subscription (`subscription_snapshots`) readings are stored as time series and never overwritten. Listing prices are kept on the IPO. These records feed the entity page's day-wise table and the articles. Later they can support subscription history and listing performance pages, once there is enough data to make those pages useful.

## Official rules we follow

Checked 24 Dec 2026. One line per rule, with its source.

| Rule | Source |
| --- | --- |
| "Crawled, currently not indexed" is Google's choice and has no direct fix; a failed validation means enough pages still show it. "Alternate page with proper canonical" needs no action. | [Page indexing report](https://support.google.com/webmasters/answer/7440203) |
| Crawl budget guidance is for sites over about 10,000 fast-changing pages. Do not use noindex to save crawl budget. | [Crawl budget](https://developers.google.com/crawling/docs/crawl-budget) |
| Scaled content abuse: many pages made mainly to rank, including generative AI pages or automated translations without added value. Doorway abuse: many similar pages for similar queries. | [Spam policies](https://developers.google.com/search/docs/essentials/spam-policies) |
| AI content is allowed. Fact-check and review it before publishing, including titles, meta descriptions and structured data. | [Generative AI content](https://developers.google.com/search/docs/fundamentals/using-gen-ai-content) |
| Machine translation is not spam in itself (the old blocking advice was removed on 11 Jun 2025). Translated pages are duplicates only when the main content stays untranslated. | [Updates](https://developers.google.com/search/updates), [localized versions](https://developers.google.com/search/docs/specialty/international/localized-versions) |
| People-first content, trust first; finance is YMYL. Show who wrote it, how it was made and why, and disclose automation. | [Helpful content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content) |
| Title links come from `<title>`, the h1, og:title and more. Google rewrites boilerplate, stale or mismatched titles. The title uses the page's language and script. There is no length limit. | [Title links](https://developers.google.com/search/docs/appearance/title-link) |
| Snippets come mostly from page text. A meta description is used when it describes the page better; keep each one unique. | [Snippets](https://developers.google.com/search/docs/appearance/snippet) |
| Canonical signals: redirect, then rel=canonical, then sitemap. With hreflang the canonical stays in the same language. Never choose a canonical with robots.txt or noindex. | [Duplicate URLs](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls) |
| Filter and parameter URLs: canonicalise or block in robots.txt, not both. | [Faceted navigation](https://developers.google.com/crawling/docs/faceted-navigation) |
| Pagination: each page has its own URL and self canonical, linked with `<a href>`. Never canonical to page 1. | [Pagination](https://developers.google.com/search/docs/specialty/ecommerce/pagination-and-incremental-page-loading) |
| hreflang: every version lists itself and all others, return links are required, URLs are full, x-default is the fallback. No redirect by language. | [Localized versions](https://developers.google.com/search/docs/specialty/international/localized-versions) |
| Google may machine-translate a title and snippet for the searcher. Opt out with the `notranslate` robots value. | [Translated results](https://developers.google.com/search/docs/appearance/translated-results) |
| Sitemaps: lastmod is the last significant change, with a timezone. priority and changefreq are ignored. No nested index. | [Build a sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) |
| News sitemap: only articles from the last two days, with publication name, language, date and title. Google News asks for clear dates, bylines, author and publisher information and contact details. | [News sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/news-sitemap), [Google News policies](https://support.google.com/news/publisher-center/answer/6204050) |
| Structured data must match what the page shows. FAQ rich results ended 7 May 2026. QAPage is only for user-submitted answers. SoftwareApplication needs a price and ratings. Dataset is used only by Dataset Search. Breadcrumbs show on desktop only. Article, BreadcrumbList, Organization and ProfilePage remain useful. | [Search gallery](https://developers.google.com/search/docs/appearance/structured-data/search-gallery), [policies](https://developers.google.com/search/docs/appearance/structured-data/sd-policies) |
| Discover: max-image-preview:large and an image at least 1200 px wide. No clickbait. | [Discover](https://developers.google.com/search/docs/appearance/google-discover) |
| AI Overviews and AI Mode need no special markup. Google ignores llms.txt. nosnippet, max-snippet and data-nosnippet limit use. | [AI features](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) |
| Core Web Vitals: LCP 2.5 s or less, INP under 200 ms, CLS under 0.1. A ranking input, behind relevance. | [Core Web Vitals](https://developers.google.com/search/docs/appearance/core-web-vitals) |
| Links: only `<a href>` is followed. Use descriptive anchor text. Every important page has an internal link. | [Crawlable links](https://developers.google.com/search/docs/crawling-indexing/links-crawlable) |
| IndexNow: send only added, changed or deleted URLs, at most 10,000 a POST, never the whole site. Google does not read it. | [Documentation](https://www.indexnow.org/documentation), [FAQ](https://www.indexnow.org/faq) |
| Google updates in the second half of 2026: spam updates 18 to 21 Aug, 24 Sep to 8 Oct and 8 to 9 Dec; core updates 10 to 24 Nov and 2 to 18 Dec, with another announced on 16 Dec for January 2027. Wait a full week after a core update ends before comparing numbers. | [Status history](https://status.search.google.com/products/rGHU1u87FJnkP6W2GwMi/history) |
