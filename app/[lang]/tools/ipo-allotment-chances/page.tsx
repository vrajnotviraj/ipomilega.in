import { Metadata } from "next";
import { toolMetadata } from "@/lib/seo/share";
import { collectionJsonLd, JsonLd } from "@/lib/seo/json-ld";
import { setLocale, t } from "@/lib/i18n/server";
import { fill } from "@/lib/i18n/locales";
import { formatIstTimestamp, formatTimes, newestTimestamp } from "@/lib/ipo/format";
import { atLeastOne, chanceIposOf, defaultIpo, mostSubscribed, oddsFor, oddsText, percentText, WHAT_IF_DEFAULT, type ChanceIpo } from "@/lib/ipo/tools/ipo-allotment-chances";
import { shortName } from "@/lib/ipo/tools/shareholder-quota-eligibility";
import { getIpoBuckets } from "@/lib/queries/ipos";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { TOOL_PATH } from "@/components/layout/nav-links";
import { ArrowLink } from "@/components/ui/ArrowLink";
import { Disclaimer } from "@/components/ui/Disclaimer";
import { Filled } from "@/components/tools/Filled";
import { OtherTools } from "@/components/tools/OtherTools";
import { ToolFaq } from "@/components/tools/ToolFaq";
import { ToolHeader } from "@/components/tools/ToolHeader";
import { TOOL_H2 } from "@/components/tools/styles";
import { Explainer, FigureCard } from "@/components/tools/Explainer";
import { Calculator } from "@/components/tools/ipo-allotment-chances/Calculator";
import { ChancesTable } from "@/components/tools/ipo-allotment-chances/ChancesTable";

export const revalidate = 300;

const path = TOOL_PATH.allotmentChances;

type Params = { params: Promise<{ lang: string }> };

/** "Retail odds: X IPO 1 in 2.8, Y IPO 1 in 7.7." for the first two open or closed IPOs with a retail figure, then what the page does. */
function pageDescription(ipos: ChanceIpo[]) {
  const { common, toolAllotmentChances: d } = t();
  const list = ipos
    .map((ipo) => ({ name: shortName(ipo.name), odds: oddsFor(ipo, "retail", 1) }))
    .filter(({ odds }) => odds.p !== null)
    .slice(0, 2)
    .map(({ name, odds }) => `${name} IPO ${oddsText(odds, { ...common, allIn: d.result.allIn })}`);
  return [list.length > 0 && fill(d.meta.odds, { list: list.join(", ") }), d.meta.description].filter(Boolean).join(" ");
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const lang = setLocale((await params).lang);
  const ipos = chanceIposOf(await getIpoBuckets());
  return toolMetadata(lang, path, t().toolAllotmentChances.meta.title, pageDescription(ipos));
}

/**
 * /tools/ipo-allotment-chances: the calculator, a worked example, the odds table, the draw rules, questions and the next
 * step. The query is read on the client, so the page stays static and the canonical stays the bare URL.
 */
export default async function AllotmentChancesPage({ params }: Params) {
  const lang = setLocale((await params).lang);
  const { common: c, tools, toolAllotmentChances: d } = t();
  const ipos = chanceIposOf(await getIpoBuckets());
  const updatedAt = newestTimestamp(ipos.map((ipo) => ipo.subscription_captured_at));
  const top = mostSubscribed(ipos);
  // With no oversubscribed open IPO the example uses the what-if default.
  const exampleTimes = top?.retail ?? WHAT_IF_DEFAULT;
  const exampleP = 1 / exampleTimes;
  const example = {
    name: top?.name ?? "",
    times: formatTimes(exampleTimes),
    time: formatIstTimestamp(top?.subscription_captured_at) ?? "",
    percent: percentText(exampleP),
    family: percentText(atLeastOne(exampleP, 3)),
  };
  const toolJsonLd = collectionJsonLd({
    lang,
    path,
    name: d.table.title,
    description: d.meta.description,
    items: ipos.map((ipo) => ({ name: `${ipo.name} IPO`, href: ipo.hasAnalysis ? `/analysis/${ipo.slug}` : path })),
  });

  return (
    <div className="app-container pt-24 pb-16 sm:pt-28">
      <JsonLd data={{ ...toolJsonLd, ...(updatedAt && { dateModified: updatedAt }) }} />
      <Breadcrumbs crumbs={[{ name: c.nav.home, href: "/" }, { name: c.nav.tools, href: "/tools" }, { name: tools.cards.allotmentChances.name, href: path }]} />
      <ToolHeader title={d.hero.title} lede={d.hero.lede} updatedLabel={d.updated} updatedAt={updatedAt} />

      <div className="mt-8">
        <Calculator ipos={ipos} defaultSlug={defaultIpo(ipos)?.slug ?? null} />
      </div>
      <p className="mt-3 text-xs text-muted-foreground">{d.result.advice}</p>

      <Explainer
        id="chances-example"
        title={d.example.title}
        className="mt-14"
        aside={
          <FigureCard
            label={d.example.title}
            title={top?.name}
            rows={[
              { label: d.example.figures.subscribed, value: example.times },
              { label: d.example.figures.one, value: example.percent },
              { label: d.example.figures.three, value: example.family },
            ]}
          >
            <p className="mt-4 border-t border-border pt-4 text-sm text-pretty text-muted-foreground">{d.example.formula}</p>
          </FigureCard>
        }
      >
        <p className="mt-4 text-lg text-pretty text-foreground">
          <Filled template={top ? d.example.live : d.example.sample} values={example} />
        </p>
        <p className="mt-3 text-sm text-pretty text-muted-foreground">{d.example.floor}</p>
      </Explainer>

      <ChancesTable ipos={ipos} />
      <section aria-labelledby="chances-rules" className="mt-14 border-t border-border pt-12">
        <h2 id="chances-rules" className={TOOL_H2}>{d.rules.title}</h2>
        <div className="mt-6 grid gap-x-12 gap-y-6 lg:grid-cols-2">
          {d.rules.items.map((rule) => (
            <div key={rule.h}>
              <h3 className="font-display text-lg font-bold tracking-[-0.015em] text-balance text-foreground sm:text-xl">{rule.h}</h3>
              <p className="mt-1.5 max-w-[65ch] text-pretty text-foreground">{rule.p}</p>
            </div>
          ))}
        </div>
      </section>
      <ToolFaq id="chances-faq" title={d.faq.title} items={d.faq.items} className="mt-14" />

      <section aria-labelledby="chances-next" className="mt-14 rounded-[18px] bg-secondary p-5 sm:p-8">
        <h2 id="chances-next" className={TOOL_H2}>{d.next.title}</h2>
        <p className="mt-3 max-w-[60ch] text-pretty text-foreground">{d.next.body}</p>
        <ArrowLink href={TOOL_PATH.planner} className="mt-5">{d.next.cta}</ArrowLink>
      </section>
      <OtherTools id="chances-others" title={d.next.others} current={path} />

      <Disclaimer className="mt-10 max-w-[75ch] text-pretty" />
    </div>
  );
}
