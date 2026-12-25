"use client";

import { ChevronRight, FileText } from "lucide-react";
import type { Ipo } from "@/types/ipo";
import { plural } from "@/lib/i18n/locales";
import { useT } from "@/lib/i18n/client";
import { ProgressLink } from "@/components/progress/ProgressLink";

/** A quiet line on a home card with how many points to look at the prospectus holds, linking to them. Nothing at zero, which could read as an all-clear. */
export function ProspectusPoints({ ipo, hasAnalysis }: { ipo: Ipo | null; hasAnalysis: boolean }) {
  const words = useT().ipo.prospectusPoints;
  if (!ipo?.prospectus_points || !ipo.slug || !hasAnalysis) return null;

  return (
    <ProgressLink
      href={`/analysis/${ipo.slug}#prospectus`}
      className="group -my-3 flex min-h-11 items-center gap-1.5 rounded-lg text-xs text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <FileText aria-hidden className="size-3.5 shrink-0" strokeWidth={2} />
      {plural(words, ipo.prospectus_points)}
      <ChevronRight aria-hidden className="size-3.5 shrink-0 transition-transform group-hover:translate-x-0.5" strokeWidth={2} />
    </ProgressLink>
  );
}
