import { Minus, TrendingDown, TrendingUp } from "lucide-react";
import type { EarlyReadCall, EarlyReadReason } from "@/lib/ipo/listing-call/early-read";
import type { Dictionary } from "@/messages";

/** Each read's icon and colour. None is shared with the bid call's Apply, Avoid and Wait, and Weak is amber because red means Avoid. */
export const EARLY_READ_LOOK: Record<EarlyReadCall, { Icon: typeof Minus; text: string }> = {
  strong: { Icon: TrendingUp, text: "text-score-good" },
  unclear: { Icon: Minus, text: "text-foreground" },
  weak: { Icon: TrendingDown, text: "text-score-mid" },
};

/** A reason's wording: one phrase for an anchor state, one per direction for the rest. */
export const wordingOf = ({ key, direction }: EarlyReadReason, words: Dictionary["ipo"]["earlyRead"]["tags"]) => {
  const wording = words[key];
  return typeof wording === "string" ? wording : wording[direction];
};
