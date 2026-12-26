import { BID_CALL_LOOK } from "@/components/ipo-shared/listing-call/bid-call-look";
import type { BidCall } from "@/lib/ipo/listing-call/bid-call";
import { t } from "@/lib/i18n/server";
import { cn } from "@/lib/utils";

const FILL: Record<BidCall, string> = {
  apply: "border-score-good bg-score-good text-card",
  avoid: "border-score-bad bg-score-bad text-card",
  wait: "border-border bg-card text-foreground",
};

/** Our call as a solid chip. Every chip is at least as wide as "Apply", so they line up down a list. */
export function CallChip({ call, className }: { call: BidCall; className?: string }) {
  const words = t().ipo.bidCall;
  const { Icon } = BID_CALL_LOOK[call];
  return (
    <span className={cn("inline-flex min-w-[72px] shrink-0 [html:not(:lang(en))_&]:min-w-[92px] items-center justify-center gap-1 whitespace-nowrap rounded-full border px-1.5 py-[3px] text-[13px] font-semibold leading-[1.3]", FILL[call], className)}>
      <Icon aria-hidden className="size-3.5" strokeWidth={3} />
      <span className="sr-only">{words.label}</span>
      {words[call]}
    </span>
  );
}
