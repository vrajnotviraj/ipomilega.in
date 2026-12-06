import { t } from "@/lib/i18n/server";
import { TOOL_H2 } from "@/components/tools/styles";

/** The eligibility rule in sentences, then its three steps as numbered tiles. */
export function RuleSteps() {
  const d = t().toolShareholderQuotaEligibility.rule;
  return (
    <section aria-labelledby="rule-title" className="mt-12 border-t border-border pt-10">
      <h2 id="rule-title" className={TOOL_H2}>{d.title}</h2>
      <div className="mt-3 grid max-w-[70ch] gap-2 text-pretty text-foreground">
        {d.lines.map((line) => <p key={line}>{line}</p>)}
      </div>
      <ol className="mt-5 grid gap-3 sm:grid-cols-3">
        {d.steps.map((step, index) => (
          <li key={step} className="flex items-start gap-3 rounded-lg bg-secondary p-4">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary font-mono text-sm text-primary-foreground">{index + 1}</span>
            <span className="text-pretty font-medium text-foreground">{step}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
