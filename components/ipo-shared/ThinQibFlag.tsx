"use client";

import { Flag } from "lucide-react";
import { useT } from "@/lib/i18n/client";
import { fill } from "@/lib/i18n/locales";

/** A red flag on an IPO that sets very little aside for QIBs. Nothing when `percent` is null. */
export function ThinQibFlag({ percent }: { percent: number | null }) {
  const words = useT().ipo.thinQib;
  if (percent === null) return null;
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-[color-mix(in_oklab,var(--score-bad)_8%,var(--card))] px-2 py-0.5 text-xs font-medium text-score-bad">
      <Flag aria-hidden className="size-3.5" strokeWidth={2.5} />
      {fill(words.label, { percent })}
    </span>
  );
}
