import { Metadata } from "next";
import { ChartNoAxesColumn } from "lucide-react";
import { SITE_URL, toolMetadata } from "@/lib/seo/share";
import { collectionJsonLd, JsonLd } from "@/lib/seo/json-ld";
import { setLocale, t } from "@/lib/i18n/server";
import { fill, localePath, plural } from "@/lib/i18n/locales";
import { formatRupees, newestTimestamp } from "@/lib/ipo/format";
import { adjustedScoreOf } from "@/lib/ipo/score";
import {
  biggestListingGain, bySubscription, dateText, gainText, gmpRowsOf, oneDecimal, summaryByBoard, summaryOf, type Summary,
} from "@/lib/ipo/tools/gmp-accuracy";
import { getIpoBuckets } from "@/lib/queries/ipos";
import type { HomePageIpoProps } from "@/types/ipo-with-analysis";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { TOOL_PATH } from "@/components/layout/nav-links";
import { Disclaimer } from "@/components/ui/Disclaimer";
import { EmptyState } from "@/components/ui/EmptyState";
import { OtherTools } from "@/components/tools/OtherTools";
import { ToolFaq } from "@/components/tools/ToolFaq";
import { ToolHeader } from "@/components/tools/ToolHeader";
import { TOOL_H2 } from "@/components/tools/styles";
import { BoardTable } from "@/components/tools/gmp-accuracy/BoardTable";
import { GmpTable } from "@/components/tools/gmp-accuracy/GmpTable";
import { HitRateCard } from "@/components/tools/gmp-accuracy/HitRateCard";
import { SubscriptionTable } from "@/components/tools/gmp-accuracy/SubscriptionTable";

export const revalidate = 300;

const path = TOOL_PATH.gmpAccuracy;

type Params = { params: Promise<{ lang: string }> };

async function load() {
  const { past } = await getIpoBuckets();
  const rows = gmpRowsOf(past, (item) => adjustedScoreOf(item as HomePageIpoProps));
  return { rows, summary: summaryOf(rows, past.length) };
}

/** One finding: a heading, its answer in a sentence, then any table under it. */
function Finding({ id, title, body, children }: { id?: string; title: string; body: string; children?: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <h2 id={id} className={TOOL_H2}>{title}</h2>
      <p className="mt-4 max-w-[65ch] text-pretty text-foreground">{body}</p>
      {children}
    </div>
  );
}

/** The headline as quotable sentences: count, period, hit rate, typical miss, losers. Null when nothing has a GMP. */
function summarySentence(s: Summary) {
  if (!s.withGmp) return null;
  return fill(t().toolGmpAccuracy.answer.summary, {
    withGmp: s.withGmp, from: dateText(s.from), to: dateText(s.to), hits: s.hits, miss: oneDecimal(s.medianMiss), below: s.below, belowWithGain: s.belowWithGain,
  });
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const lang = setLocale((await params).lang);
  const { title, description } = t().toolGmpAccuracy.meta;
  return toolMetadata(lang, path, title, summarySentence((await load()).summary) ?? description);
}

/** /tools/gmp-accuracy: the hit rate, the IPO-by-IPO table, the questions it answers, the method, then the FAQ. */
export default async function GmpAccuracyPage({ params }: Params) {
  const lang = setLocale((await params).lang);
  const { common: c, tools, toolGmpAccuracy: d } = t();
  const { rows, summary: s } = await load();
  const sentence = summarySentence(s);
  const updatedAt = newestTimestamp(rows.map((row) => row.gmpAt));
  const boards = summaryByBoard(rows);
  const [main, sme] = boards.map((b) => b.s);
  const bands = bySubscription(rows);
  const [low, , , high] = bands;
  const top = biggestListingGain(rows);
  const analysed = rows.filter((row) => row.hasAnalysis && row.slug);
  const toolJsonLd = collectionJsonLd({
    lang,
    path,
    name: d.table.title,
    description: d.table.caption,
    items: analysed.map((row) => ({ name: `${row.name} IPO`, href: `/analysis/${row.slug}` })),
    newestFirst: true,
  });
  const methodNotes = [
    d.method.source,
    s.late > 0 && fill(d.method.late, { late: s.late, withGmp: s.withGmp }),
    d.method.zero,
    s.leftOut > 0 && plural(d.answer.leftOut, s.leftOut),
    d.method.score,
  ].filter((note) => typeof note === "string");
  const topFaq = top && {
    q: d.faq.topQ,
    a: fill(d.faq.topA, { name: top.name, gain: gainText(top.listPct), issue: formatRupees(top.issue), date: dateText(top.listedOn), gmp: top.gmpPct === null ? d.table.noGmp : gainText(top.gmpPct) }),
  };

  return (
    <div className="app-container pt-24 sm:pt-28">
      <JsonLd data={{ ...toolJsonLd, description: sentence ?? d.meta.description, ...(updatedAt && { dateModified: updatedAt }) }} />
      <Breadcrumbs crumbs={[{ name: c.nav.home, href: "/" }, { name: c.nav.tools, href: "/tools" }, { name: tools.cards.gmpAccuracy.name, href: path }]} />
      <ToolHeader title={d.hero.title} lede={d.hero.lede} updatedLabel={d.updated} updatedAt={updatedAt} />

      {!sentence ? (
        <div className="mt-10"><EmptyState icon={ChartNoAxesColumn} title={d.table.emptyTitle} hint={d.table.emptyHint} /></div>
      ) : (
        <>
          <HitRateCard s={s} sentence={sentence} url={`${SITE_URL}${localePath(lang, path)}`} />

          <section aria-labelledby="ga-table" className="mt-14">
            <h2 id="ga-table" className={TOOL_H2}>{d.table.title}</h2>
            <GmpTable rows={rows} />
          </section>

          <section aria-labelledby="ga-reliable" className="mt-14 grid gap-10 lg:grid-cols-2">
            <Finding
              id="ga-reliable"
              title={d.reliable.title}
              body={fill(d.reliable.body, { rate: s.hitRate ?? 0, miss: oneDecimal(s.medianMiss), over: s.over, withGmp: s.withGmp })}
            />
            <Finding
              title={d.below.title}
              body={fill(d.below.body, { below: s.below, listed: s.listed, share: Math.round((s.below / s.listed) * 100), belowWithGain: s.belowWithGain })}
            />
          </section>

          <section aria-labelledby="ga-boards" className="mt-14 grid gap-10 lg:grid-cols-2">
            <Finding
              id="ga-boards"
              title={d.boards.title}
              body={fill(d.boards.body, { main: main.hitRate ?? 0, sme: sme.hitRate ?? 0, mainMiss: oneDecimal(main.medianMiss), smeMiss: oneDecimal(sme.medianMiss) })}
            >
              <BoardTable boards={boards} />
            </Finding>
            <Finding
              title={d.subscription.title}
              body={fill(d.subscription.body, { high: gainText(high.medianGain), low: gainText(low.medianGain), highBelow: high.below, highCount: high.count })}
            >
              <SubscriptionTable bands={bands} />
            </Finding>
          </section>

          <section aria-labelledby="ga-method" className="mt-14 max-w-[65ch]">
            <h2 id="ga-method" className={TOOL_H2}>{d.method.title}</h2>
            <p className="mt-4 text-pretty text-foreground">{d.method.formula}</p>
            {methodNotes.map((note) => <p key={note} className="mt-4 text-pretty text-muted-foreground">{note}</p>)}
          </section>
        </>
      )}

      <ToolFaq id="ga-faq" title={d.faq.title} items={topFaq ? [topFaq, ...d.faq.items] : d.faq.items} className="mt-14 border-t border-border pt-12" />
      <OtherTools
        id="ga-links"
        title={d.links.title}
        current={path}
        extra={analysed.slice(0, 4).map((row) => ({ href: `/analysis/${row.slug}`, label: fill(d.links.analysis, { name: row.name }) }))}
        className="mt-12"
      />

      <p className="mt-10 max-w-[75ch] text-xs text-pretty text-muted-foreground">{d.note}</p>
      <Disclaimer className="mt-2 max-w-[75ch] text-pretty" />
    </div>
  );
}
