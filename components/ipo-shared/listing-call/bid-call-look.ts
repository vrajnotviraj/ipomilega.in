import { Check, Clock, X } from "lucide-react";
import type { BidCall } from "@/lib/ipo/listing-call/bid-call";

/** Each call's icon and colours. The tints are opaque, so the text keeps its contrast on any background. */
export const BID_CALL_LOOK: Record<BidCall, { Icon: typeof Check; text: string; tint: string }> = {
  apply: { Icon: Check, text: "text-score-good", tint: "bg-[color-mix(in_oklab,var(--score-good)_8%,var(--card))]" },
  avoid: { Icon: X, text: "text-score-bad", tint: "bg-[color-mix(in_oklab,var(--score-bad)_8%,var(--card))]" },
  wait: { Icon: Clock, text: "text-foreground", tint: "bg-secondary" },
};
