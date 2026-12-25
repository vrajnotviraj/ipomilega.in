"use client";

import { getBidCall, type BidCall } from "@/lib/ipo/listing-call/bid-call";
import { useT } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";
import { BID_CALL_LOOK } from "@/components/ipo-shared/listing-call/bid-call-look";

type BidCallPillProps = { ipo: Parameters<typeof getBidCall>[0]; className?: string };

/** An IPO's call. Nothing once it lists or while its closing date is unknown. */
export const BidCallPill = ({ ipo, className }: BidCallPillProps) => <CallPill call={getBidCall(ipo)?.call ?? null} className={className} />;

/** Apply, Avoid or Wait as an icon and a word. */
export function CallPill({ call, className }: { call: BidCall | null; className?: string }) {
  const words = useT().ipo.bidCall;
  if (!call) return null;

  const { Icon, text, tint } = BID_CALL_LOOK[call];
  return (
    <span data-tour="bid-call" className={cn("inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium", tint, text, className)}>
      <Icon aria-hidden className="size-3.5" strokeWidth={2.5} />
      <span className="sr-only">{words.label}</span> {words[call]}
    </span>
  );
}
