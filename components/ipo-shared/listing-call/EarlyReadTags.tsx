"use client";

import type { Ipo } from "@/types/ipo";
import { getBidCall } from "@/lib/ipo/listing-call/bid-call";
import { getEarlyRead } from "@/lib/ipo/listing-call/early-read";
import { useT } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";
import { EARLY_READ_LOOK, wordingOf } from "@/components/ipo-shared/listing-call/early-read-look";

const PILL = "inline-flex items-center gap-1 rounded-full border border-border px-2 py-0.5 text-xs";

/** An SME IPO's early read and its top reason, shown only while the bid call is still Wait. */
export function EarlyReadTags({ ipo }: { ipo: Ipo | null }) {
  const words = useT().ipo.earlyRead;
  const read = getBidCall(ipo)?.call === "wait" ? getEarlyRead(ipo?.early_read_inputs) : null;
  if (!read) return null;

  const { Icon, text } = EARLY_READ_LOOK[read.call];
  return (
    <p data-tour="early-read" className="flex flex-wrap items-center gap-1.5 text-xs">
      <span className="mr-0.5 text-muted-foreground">{words.label}</span>
      <span className={cn(PILL, "whitespace-nowrap font-medium", text)}>
        <Icon aria-hidden className="size-3.5" strokeWidth={2.5} />
        {words.calls[read.call]}
      </span>
      {read.reasons[0] && <span className={PILL}>{wordingOf(read.reasons[0], words.tags)}</span>}
    </p>
  );
}
