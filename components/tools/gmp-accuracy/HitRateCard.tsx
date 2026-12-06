import { t } from "@/lib/i18n/server";
import { fill, plural } from "@/lib/i18n/locales";
import { oneDecimal, type Summary } from "@/lib/ipo/tools/gmp-accuracy";
import { CopyStat } from "@/components/tools/gmp-accuracy/CopyStat";

/** The answer: the hit rate as a big figure, the summary sentence with a copy button, then the miss, over and below counts. */
export function HitRateCard({ s, sentence, url }: { s: Summary; sentence: string; url: string }) {
  const d = t().toolGmpAccuracy.answer;
  const figures = [
    { label: d.missLabel, value: `${oneDecimal(s.medianMiss)} ${d.missUnit}`, hint: null },
    { label: d.overLabel, value: `${s.over}/${s.withGmp}`, hint: d.overHint },
    { label: d.belowLabel, value: `${s.below}/${s.listed}`, hint: fill(d.belowHint, { count: s.belowWithGain }) },
  ];
  return (
    <section aria-label={d.rateLabel} className="mt-10 rounded-[18px] border border-border bg-card p-5 sm:p-6">
      <div className="grid gap-5 lg:grid-cols-[auto_1fr] lg:gap-10">
        <p className="flex flex-col">
          <span className="font-mono text-[56px] font-medium leading-none tabular-nums text-foreground sm:text-[72px]">{s.hitRate}%</span>
          <span className="mt-2 max-w-[22ch] text-sm text-muted-foreground">{d.rateLabel}</span>
        </p>
        <div className="min-w-0">
          <p className="max-w-[65ch] text-pretty text-foreground">{sentence}</p>
          <div className="mt-4"><CopyStat text={sentence} url={url} /></div>
        </div>
      </div>
      <dl className="mt-6 grid border-t border-border sm:grid-cols-3 sm:divide-x sm:divide-border">
        {figures.map((figure) => (
          <div key={figure.label} className="border-b border-border py-4 sm:border-b-0 sm:px-5 sm:first:pl-0">
            <dt className="text-xs font-medium uppercase tracking-[0.04em] text-muted-foreground">{figure.label}</dt>
            <dd className="mt-1 font-mono text-lg font-medium tabular-nums text-foreground">{figure.value}</dd>
            {figure.hint && <dd className="mt-0.5 text-xs text-muted-foreground">{figure.hint}</dd>}
          </div>
        ))}
      </dl>
      {s.leftOut > 0 && <p className="mt-2 text-xs text-muted-foreground">{plural(d.leftOut, s.leftOut)}</p>}
    </section>
  );
}
