import Image from "next/image";
import { Blog } from "@/types/ipo";
import type { IpoLink } from "@/lib/queries/ipos";
import { modifiedAtOf, publishedAtOf } from "@/lib/seo/news-sitemap";
import { RESEARCH_AUTHOR } from "@/lib/seo/json-ld";
import { SITE_URL } from "@/lib/seo/share";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { ProgressLink } from "@/components/progress/ProgressLink";
import { IpoArticleLinks } from "@/components/blog/IpoArticleLinks";
import { ArrowLink } from "@/components/ui/ArrowLink";
import MarkdownRenderer from "@/components/blog/MarkDown";
import { RelatedIpoCard } from "@/components/blog/RelatedIpoCard";
import { ShareLinks } from "@/components/blog/ShareLinks";
import { ShareButton } from "@/components/ui/ShareButton";
import { categoryLabel, formatBlogDate, readTimeOf } from "@/lib/blog/format";
import { headingsOf } from "@/components/blog/headings";
import { fill, localePath } from "@/lib/i18n/locales";
import { locale, t } from "@/lib/i18n/server";

type Heading = { id: string; text: string };

const LABEL = "mb-3 text-xs font-medium uppercase tracking-[0.04em] text-muted-foreground";

/** A writer's own page, the research desk's /about, or null for a byline with no page. */
function authorHrefOf(blog: Blog): string | null {
  if (blog.author_slug) return `/authors/${blog.author_slug}`;
  if (blog.author === RESEARCH_AUTHOR) return "/about";
  return null;
}

/** Author, publish and update dates and read time. A writer links to their page, the research desk to /about. */
function Byline({ blog }: { blog: Blog }) {
  const d = t().blog;
  const published = publishedAtOf(blog);
  const modified = modifiedAtOf(blog);
  const updated = formatBlogDate(modified) !== formatBlogDate(published) ? modified : null;
  const href = authorHrefOf(blog);
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-y border-border py-4">
      <div className="text-sm text-muted-foreground">
        <p className="font-medium text-foreground">
          {d.post.by}{" "}
          {href ? (
            <ProgressLink
              href={href}
              className="underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground"
            >
              {blog.author}
            </ProgressLink>
          ) : (
            blog.author
          )}
        </p>
        <p className="mt-1">
          <time dateTime={published} className="font-mono tabular-nums">{formatBlogDate(published)}</time>
          {updated && (
            <>
              , {d.post.updated} <time dateTime={updated} className="font-mono tabular-nums">{formatBlogDate(updated)}</time>
            </>
          )}
          {" · "}
          <span className="font-mono tabular-nums">{readTimeOf(blog)}</span> {d.minRead}
        </p>
      </div>
      {/* The phone share sheet; from lg the sidebar carries the share links. */}
      <div className="lg:hidden">
        <ShareButton title={blog.title} text={blog.excerpt} url />
      </div>
    </div>
  );
}

function HeadingLinks({ headings }: { headings: Heading[] }) {
  return (
    <ol className="space-y-2 text-sm">
      {headings.map((heading) => (
        <li key={heading.id}>
          <a href={`#${heading.id}`} className="text-muted-foreground transition-colors hover:text-foreground hover:underline hover:underline-offset-4">
            {heading.text}
          </a>
        </li>
      ))}
    </ol>
  );
}

/** The article column on phones: IPO card and a collapsed "On this page". From lg these move to the sidebar. */
function InlineAside({ ipo, headings }: { ipo: IpoLink | null; headings: Heading[] }) {
  const d = t().blog.post;
  if (!ipo && !headings.length) return null;
  return (
    <div className="mt-8 space-y-4 lg:hidden">
      {ipo && <RelatedIpoCard ipo={ipo} />}
      {headings.length > 0 && (
        <nav aria-label={d.onThisPage}>
          <details className="rounded-xl bg-secondary px-5 py-4">
            <summary className="cursor-pointer text-sm font-medium text-foreground">
              {d.onThisPage} <span className="font-mono tabular-nums text-muted-foreground">({headings.length})</span>
            </summary>
            <div className="mt-4">
              <HeadingLinks headings={headings} />
            </div>
          </details>
        </nav>
      )}
    </div>
  );
}

/** The lg sidebar, sticky beside the article from its first line: the IPO, the section links and the share links. */
function Sidebar({ ipo, headings, url, title }: { ipo: IpoLink | null; headings: Heading[]; url: string; title: string }) {
  const d = t().blog.post;
  return (
    <aside className="hidden lg:block">
      <div className="sticky top-24 max-h-[calc(100dvh-7rem)] space-y-8 overflow-y-auto pb-4">
        {ipo && <RelatedIpoCard ipo={ipo} />}
        {headings.length > 0 && (
          <nav aria-label={d.onThisPage}>
            <p className={LABEL}>{d.onThisPage}</p>
            <HeadingLinks headings={headings} />
          </nav>
        )}
        <section aria-label={d.share}>
          <p className={LABEL}>{d.share}</p>
          <ShareLinks url={url} title={title} />
        </section>
      </div>
    </aside>
  );
}

/** The IPO's entity page (or the IPO list until it has one), then its analysis-page subscription and listing sections. */
function entityLinks(ipo: IpoLink, moved: Record<string, string>) {
  if (!ipo.slug) return [{ href: "/ipos", label: t().blog.post.allIposLink }];
  const s = t().analysis.signals;
  const titles: Record<string, string> = { subscription: s.subscriptionTitle, listing: s.listingTitle };
  const page = `/analysis/${ipo.slug}`;
  // Two posts of one kind (subscription day 1 and day 2) point at the same section.
  const sections = [...new Set(Object.values(moved))]
    .filter((path) => path.startsWith(`${page}#`))
    .map((href) => ({ href, label: fill(titles[href.slice(page.length + 1)] ?? "", { name: ipo.name }) }));
  return [{ href: page, label: fill(t().blog.post.entityLink, { name: ipo.name }) }, ...sections];
}

/** A single blog post: the article with its byline, cover and body, a sidebar from lg, then more on the same IPO and reviews of others. */
export default function BlogDisplay({ blog, ipo, articles, otherReviews, moved, translated }: { blog: Blog; ipo: IpoLink | null; articles: Blog[]; otherReviews: Blog[]; moved: Record<string, string>; translated: boolean }) {
  const { common, blog: d } = t();
  const all = headingsOf(blog.content);
  const headings = all.length >= 3 ? all : [];
  const url = `${SITE_URL}${localePath(locale(), `/blogs/${blog.slug}`)}`;

  return (
    <div className="app-container min-h-screen pt-24 pb-16">
      <Breadcrumbs crumbs={[{ name: common.nav.home, href: "/" }, { name: d.crumb, href: "/blogs" }, { name: blog.title, href: `/blogs/${blog.slug}` }]} />

      <div className="mt-8 lg:grid lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-16 xl:gap-20">
        <div className="min-w-0">
          <article>
            <header>
              {blog.category && (
                <p className="mb-4">
                  <span className="rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground">{categoryLabel(d.categories, blog.category)}</span>
                </p>
              )}
              <h1 className="mb-4 max-w-[24ch] font-display text-[32px] font-bold leading-[1.05] tracking-[-0.03em] text-balance sm:text-5xl">{blog.title}</h1>
              {blog.excerpt && <p className="mb-6 max-w-[70ch] text-lg text-pretty text-muted-foreground">{blog.excerpt}</p>}
              <Byline blog={blog} />
              {/* Shows the AI note only on engine articles; an admin save sets generated_by to "admin" and those skip the figure checks. */}
              {blog.generated_by === "engine" && (
                <p className="mt-3 max-w-[70ch] text-xs text-muted-foreground">
                  {d.post.aiNote}{" "}
                  <ProgressLink href="/about#how-content-is-made" className="underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground">
                    {d.post.howContentIsMade}
                  </ProgressLink>
                </p>
              )}
              {translated && <p className="mt-3 max-w-[70ch] text-xs text-muted-foreground">{d.post.translatedNote}</p>}
            </header>

            {blog.image_url && (
              <div className="mt-8 overflow-hidden rounded-[18px] border border-border bg-secondary">
                <Image
                  src={blog.image_url}
                  alt={blog.title}
                  width={1200}
                  height={630}
                  priority
                  sizes="(min-width: 1280px) 836px, (min-width: 1024px) calc(100vw - 428px), calc(100vw - 32px)"
                  className="h-auto w-full"
                />
              </div>
            )}

            <InlineAside ipo={ipo} headings={headings} />

            <div className="mt-10">
              <MarkdownRenderer content={blog.content} moved={moved} />
            </div>

            <footer className="mt-12 space-y-6 border-t border-border pt-6">
              {blog.tags.length > 0 && (
                <ul aria-label={d.post.tags} className="flex flex-wrap gap-2">
                  {blog.tags.map((tag) => (
                    <li key={tag} className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground">{tag}</li>
                  ))}
                </ul>
              )}
              <section aria-label={d.post.share} className="lg:hidden">
                <p className={LABEL}>{d.post.share}</p>
                <ShareLinks url={url} title={blog.title} />
              </section>
            </footer>
          </article>

          <div className="mt-12 space-y-6">
            {ipo && <IpoArticleLinks title={fill(d.post.moreOn, { name: ipo.name })} leads={entityLinks(ipo, moved)} blogs={articles} />}
            <IpoArticleLinks title={d.post.otherReviews} blogs={otherReviews} />

            <section className="flex flex-col items-start gap-4 rounded-[18px] bg-secondary p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
              <p className="text-lg font-medium text-pretty text-foreground">{d.post.cta}</p>
              <ArrowLink href="/ipos" className="shrink-0">{common.seeAllIpos}</ArrowLink>
            </section>
          </div>
        </div>

        <Sidebar ipo={ipo} headings={headings} url={url} title={blog.title} />
      </div>
    </div>
  );
}
