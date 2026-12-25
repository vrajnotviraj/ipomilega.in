"use client";

import { getBidCall } from "@/lib/ipo/listing-call/bid-call";
import { useT } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";
import { BID_CALL_LOOK } from "@/components/ipo-shared/listing-call/bid-call-look";

type BidCallPillProps = { ipo: Parameters<typeof getBidCall>[0]; className?: string };

/** Apply, Avoid or Wait as an icon and a word. Nothing once the IPO lists or while its closing date is unknown. */
export function BidCallPill({ ipo, className }: BidCallPillProps) {
  const words = useT().ipo.bidCall;
  const call = getBidCall(ipo)?.call;
  if (!call) return null;

  const { Icon, text, tint } = BID_CALL_LOOK[call];
  return (
    <span data-tour="bid-call" className={cn("inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium", tint, text, className)}>
      <Icon aria-hidden className="size-3.5" strokeWidth={2.5} />
      <span className="sr-only">{words.label}</span> {words[call]}
    </span>
  );
}
