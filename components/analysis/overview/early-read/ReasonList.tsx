import type { EarlyReadInputs } from "@/types/ipo";
import type { EarlyReadReason } from "@/lib/ipo/listing-call/early-read";
import { t } from "@/lib/i18n/server";
import { cn } from "@/lib/utils";
import { formatCrores } from "@/components/analysis/sections/financials/financial-figures";
import { wordingOf } from "@/components/ipo-shared/listing-call/early-read-look";
import { TONE_LOOK } from "@/components/analysis/overview/tone-look";
import { Filled } from "@/components/tools/Filled";
import { Disclosure } from "@/components/ui/Disclosure";

const REASON_LOOK = {
  for: { ...TONE_LOOK.clear, bar: "bg-score-good" },
  against: { ...TONE_LOOK.look, bar: "bg-score-mid" },
};

/** Every reason as a tag with a for or against mark and a bar for its pull, strongest first. Each opens to its fact and one sentence on it. */
export function ReasonList({ reasons, inputs }: { reasons: EarlyReadReason[]; inputs: EarlyReadInputs }) {
  const { analysis, ipo } = t();
  const d = analysis.earlyRead;
  const facts = {
    wins: inputs.lm_wins ?? "",
    count: inputs.lm_n ?? "",
    value: formatCrores(Math.round(inputs.market_cap_cr ?? 0)),
    percent: (inputs.float_pct ?? 0).toFixed(2),
  };

  return (
    <>
      <h4 className="font-sans text-sm font-medium">{d.why}</h4>
      <p className="text-pretty text-xs text-muted-foreground">{d.whyHint}</p>
      <ul className="mt-2 divide-y divide-border border-t border-border">
        {reasons.map((reason) => (
          <li key={reason.key}>
            <Disclosure label={<ReasonLabel reason={reason} strongest={reasons[0].weight} tag={wordingOf(reason, ipo.earlyRead.tags)} side={d[reason.direction]} />}>
              <div className="max-w-[60ch] space-y-1 text-pretty pl-7 text-sm">
                <p><Filled template={d.facts[reason.key]} values={facts} /></p>
                <p className="text-muted-foreground">{wordingOf(reason, d.reasons)}</p>
              </div>
            </Disclosure>
          </li>
        ))}
      </ul>
    </>
  );
}

function ReasonLabel({ reason, strongest, tag, side }: { reason: EarlyReadReason; strongest: number; tag: string; side: string }) {
  const { Icon, text, bar } = REASON_LOOK[reason.direction];
  return (
    <span className="flex items-start gap-3">
      <Icon aria-hidden className={cn("mt-0.5 size-4 shrink-0", text)} strokeWidth={2} />
      <span className="grid min-w-0 flex-1 gap-1 sm:grid-cols-[1fr_12rem] sm:items-center sm:gap-4">
        <span>{tag}</span>
        <span className="flex items-center gap-2">
          <span className={cn("w-16 shrink-0 text-xs", text)}>{side}</span>
          <span aria-hidden className="h-1.5 flex-1 rounded-full bg-secondary">
            <span className={cn("block h-full min-w-1.5 rounded-full", bar)} style={{ width: `${(reason.weight / strongest) * 100}%` }} />
          </span>
        </span>
      </span>
    </span>
  );
}
