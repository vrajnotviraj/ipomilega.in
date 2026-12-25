import { CircleHelp } from "lucide-react";
import type { ProspectusFacts } from "@/types/ipo";
import { QUESTIONS, readProspectus, type FactTone, type ProspectusFact } from "@/lib/ipo/company/prospectus-facts";
import { fill, plural } from "@/lib/i18n/locales";
import { t } from "@/lib/i18n/server";
import { cn } from "@/lib/utils";
import { Filled } from "@/components/tools/Filled";
import { Disclosure } from "@/components/ui/Disclosure";
import { FactRows } from "./FactRows";
import { PageStrip } from "./PageStrip";
import { TONE_LOOK } from "./tone-look";

// A handful is as much as a reader takes in at once; the rest open on request.
const POINTS_SHOWN = 5;

/** "What the prospectus says": the counts, where the facts sit, the points to look at, then everything else by topic. Nothing until the prospectus has been read. */
export function ProspectusPanel({ facts }: { facts?: ProspectusFacts }) {
  const reading = readProspectus(facts);
  if (!facts || !reading) return null;

  const d = t().analysis.prospectus;
  const { points, topics, counts } = reading;
  const more = points.slice(POINTS_SHOWN);
  // The home cards link here, and the browser jumps before the sticky header has set the page's scroll padding.
  return (
    <section id="prospectus" aria-labelledby="prospectus-title" className="scroll-mt-48 rounded-[18px] border border-border bg-card p-5 sm:p-8">
      <h2 id="prospectus-title" className="font-display text-2xl font-bold tracking-[-0.02em] text-balance sm:text-3xl">{d.title}</h2>
      <p className="mt-2 max-w-[65ch] text-pretty text-muted-foreground"><Filled template={d.intro} values={{ pages: facts.pages, questions: Object.keys(QUESTIONS).length }} /></p>

      <ul className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
        <Count tone="look" className="w-full font-display text-lg font-bold tracking-[-0.015em] sm:w-auto sm:text-xl">{plural(d.counts.look, counts.look)}</Count>
        <Count tone="clear"><Filled template={d.counts.clear} values={{ count: counts.clear }} /></Count>
        <Count tone="note"><Filled template={d.counts.note} values={{ count: counts.note }} /></Count>
        {counts.missing > 0 && <Count tone="missing"><Filled template={d.counts.missing} values={{ count: counts.missing }} /></Count>}
      </ul>
      <PageStrip facts={[...points, ...topics.flatMap((topic) => topic.facts)]} pages={facts.pages} />

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-2 lg:gap-12">
        <div className="min-w-0">
          <h3 className="font-display text-lg font-bold tracking-[-0.015em]">{d.lookFirst}</h3>
          {points.length === 0 && <p className="mt-2 text-pretty text-sm text-muted-foreground">{d.lookNone}</p>}
          <FactRows facts={points.slice(0, POINTS_SHOWN)} className="mt-2" />
          {more.length > 0 && (
            <Disclosure label={plural(d.more, more.length)} className="border-t border-border">
              <FactRows facts={more} />
            </Disclosure>
          )}
        </div>
        <div className="min-w-0">
          <h3 className="font-display text-lg font-bold tracking-[-0.015em]">{d.rest}</h3>
          <ul className="mt-2 divide-y divide-border">
            {topics.map(({ group, facts: topicFacts }) => (
              <li key={group}>
                <Disclosure label={<TopicLabel name={d.groups[group]} facts={topicFacts} />}>
                  <FactRows facts={topicFacts} className="border-l-2 border-border pl-3 sm:pl-4" />
                </Disclosure>
              </li>
            ))}
          </ul>
          {counts.missing > 0 && <p className="border-t border-border py-3 text-pretty text-xs text-muted-foreground"><Filled template={d.missing} values={{ count: counts.missing }} /></p>}
        </div>
      </div>

      <div className="mt-6 border-t border-border pt-4">
        <p className="max-w-[75ch] text-pretty text-sm text-muted-foreground">{d.limits}</p>
      </div>
    </section>
  );
}

function Count({ tone, className, children }: { tone: FactTone | "missing"; className?: string; children: React.ReactNode }) {
  const { Icon, text } = tone === "missing" ? { Icon: CircleHelp, text: "text-muted-foreground" } : TONE_LOOK[tone];
  return (
    <li className={cn("flex items-center gap-1.5", className)}>
      <Icon aria-hidden className={cn("size-[1.15em] shrink-0", text)} strokeWidth={2} />
      <span>{children}</span>
    </li>
  );
}

/** A topic's name with how many of its facts are clear and good to know. */
function TopicLabel({ name, facts }: { name: string; facts: ProspectusFact[] }) {
  const { counts } = t().analysis.prospectus;
  const parts = (["clear", "note"] as const)
    .map((tone) => ({ tone, count: facts.filter((fact) => fact.tone === tone).length }))
    .filter(({ count }) => count > 0);
  return (
    <span className="grid gap-x-4 sm:grid-cols-[1fr_auto] sm:items-baseline">
      <span>{name}</span>
      <span className="text-xs font-normal text-muted-foreground">{parts.map(({ tone, count }) => fill(counts[tone], { count })).join(", ")}</span>
    </span>
  );
}
