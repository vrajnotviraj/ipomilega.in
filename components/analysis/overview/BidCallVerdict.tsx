import type { Ipo } from "@/types/ipo";
import { APPLY_FROM, BID_CALL_RECORD, type BidCallResult } from "@/lib/ipo/bid-call";
import { formatIpoDate, getIpoType } from "@/lib/ipo/format";
import { locale, t } from "@/lib/i18n/server";
import { fill } from "@/lib/i18n/locales";
import type { Dictionary } from "@/messages";
import { cn } from "@/lib/utils";
import { BID_CALL_LOOK } from "@/components/ipo-shared/bid-call-look";
import { Eyebrow } from "@/components/analysis/primitives";

/** Apply, Avoid or Wait in large type, why, what to do next, what it covers and how the rule has done. */
export function BidCallVerdict({ result, ipo }: { result: BidCallResult; ipo: Ipo }) {
  const { analysis, ipo: ipoWords } = t();
  const d = analysis.bidCall;
  const { Icon, text, tint } = BID_CALL_LOOK[result.call];
  const { apply, avoid, ipos } = BID_CALL_RECORD;
  const closing = formatIpoDate(ipo.ipo_dates?.ipo_close_date || ipo.closing_date) ?? "";

  return (
    <section aria-labelledby="bid-call-title" className={cn("rounded-xl p-5 sm:p-6", tint)}>
      {/* Hindi and Gujarati words are longer, so they are smaller on phones to stay on one line. */}
      <h2 id="bid-call-title" className={cn(locale() === "en" ? "text-5xl" : "text-[40px]", "font-bold leading-none tracking-[-0.035em] sm:text-7xl")}>
        <Eyebrow className="font-sans">{d.title}</Eyebrow>
        <span className={cn("mt-2 flex items-center gap-3", text)}>
          <Icon aria-hidden className="size-[0.75em] shrink-0" strokeWidth={3} />
          {ipoWords.bidCall[result.call]}
        </span>
      </h2>
      <p className="mt-4 max-w-[56ch] text-pretty text-base font-medium">{whyOf(result, d.why)}</p>
      <p className="mt-1 max-w-[56ch] text-pretty text-base">{fill(result.final ? d.next.closed : d.next[result.call], { date: closing, from: APPLY_FROM })}</p>
      <div className="mt-4 max-w-[65ch] space-y-1.5 text-pretty text-xs text-muted-foreground">
        <p>{d.scope}</p>
        <p>
          {fill(d.record, {
            ipos, from: APPLY_FROM, applyUp: apply.listedUp, applyGain: apply.averageGain, avoidUp: avoid.listedUp, avoidGain: avoid.averageGain,
          })}
        </p>
        {/sme/i.test(getIpoType(ipo)) && <p>{d.sme}</p>}
      </div>
    </section>
  );
}

/** The sentence for the call's reason, worded as so far or in all for the figures that can still move. */
export function whyOf({ reason, final, total }: BidCallResult, why: Dictionary["analysis"]["bidCall"]["why"]) {
  const template = final && reason === "strong" ? why.strongFinal : final && reason === "thin" ? why.thinFinal : why[reason];
  return fill(template, { total: total ?? "", from: APPLY_FROM });
}
