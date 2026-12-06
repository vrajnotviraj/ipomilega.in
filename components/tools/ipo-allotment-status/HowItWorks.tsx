import { t } from "@/lib/i18n/server";
import { fill, LANG_TAG, type Locale } from "@/lib/i18n/locales";
import { weekdayDate, type StatusRow } from "@/lib/ipo/tools/ipo-allotment-status";
import { TOOL_H2 } from "@/components/tools/styles";
import { Explainer, FigureCard } from "@/components/tools/Explainer";

/** The T+3 rule in sentences, a worked example from today's list, then the PAN steps. Plain text for readers and crawlers. */
export function HowItWorks({ example, lang }: { example: StatusRow | null; lang: Locale }) {
  const { toolAllotmentStatus: d, ipo: words } = t();
  const step = words.lifecycle;
  const day = (raw: string | undefined) => weekdayDate(raw, LANG_TAG[lang]) ?? "";
  const dates = example?.ipo.ipo_dates;
  const close = dates?.ipo_close_date || example?.ipo.closing_date;

  return (
    <div className="mt-14 grid gap-y-12 border-t border-border pt-12">
      <Explainer
        id="how-title"
        title={d.how.title}
        aside={example && dates && (
          <FigureCard
            label={d.how.title}
            title={example.name}
            rows={[
              { label: step.close.name, value: day(close) },
              { label: step.allot.name, value: day(dates.basis_of_allotment) },
              { label: step.demat.name, value: day(dates.credit_to_demat_account) },
              { label: step.list.name, value: day(dates.ipo_listing_date) },
            ].filter((row) => row.value)}
          />
        )}
      >
        <p className="mt-3 text-pretty text-foreground">{d.how.body}</p>
        {example && dates && (
          <p className="mt-2 text-pretty text-muted-foreground">
            {fill(d.how.example, {
              name: example.name,
              close: day(close),
              allot: day(dates.basis_of_allotment),
              refund: day(dates.refunds),
              listing: day(dates.ipo_listing_date),
            })}
          </p>
        )}
      </Explainer>

      <section aria-labelledby="steps-title">
        <h2 id="steps-title" className={TOOL_H2}>{d.steps.title}</h2>
        <ol className="mt-3 max-w-[65ch] list-decimal space-y-1.5 pl-5 text-pretty text-foreground marker:font-mono marker:text-muted-foreground">
          {d.steps.items.map((step) => <li key={step}>{step}</li>)}
        </ol>
      </section>
    </div>
  );
}
