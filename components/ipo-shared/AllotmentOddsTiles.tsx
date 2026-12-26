"use client";

import { useState } from "react";
import { ChevronRight, Landmark, User, UserCheck, Users } from "lucide-react";
import type { Ipo } from "@/types/ipo";
import { AllotmentPredictorModal } from "@/components/ipo-shared/AllotmentPredictorModal";
import {
  allotmentCategoriesOf,
  allotmentOddsN,
  getAllotmentProbability,
  getAllotmentRatio,
  getProbabilityColor,
  type AllotmentCategoryDef,
} from "@/lib/ipo/format";
import { useT } from "@/lib/i18n/client";
import { fill } from "@/lib/i18n/locales";
import { cn } from "@/lib/utils";

const CATEGORY_ICONS: Record<AllotmentCategoryDef["key"], typeof User> = { retail: User, shni: Users, bhni: Landmark, shareholder: UserCheck };

/**
 * One odds tile per investor category, each opening the allotment predictor on its category.
 * Until subscription numbers come in it shows a one-line hint instead. The caption shows only with odds.
 */
export function AllotmentOddsTiles({
  ipo,
  companyName,
  heading,
  caption,
}: {
  ipo: Ipo | null;
  companyName: string;
  heading: string;
  caption?: string;
}) {
  const [openCategory, setOpenCategory] = useState<AllotmentCategoryDef["key"] | null>(null);
  const d = useT();
  const c = d.common;

  const categories = allotmentCategoriesOf(ipo).map((category) => {
    const { lottery } = getAllotmentRatio(ipo, category);
    const n = allotmentOddsN(lottery);
    return {
      ...category,
      Icon: CATEGORY_ICONS[category.key],
      odds: n === null ? null : fill(c.oneIn, { n }),
      oddsColor: getProbabilityColor(getAllotmentProbability(lottery)),
    };
  });

  if (categories.every((category) => category.odds === null)) {
    return <p className="text-xs text-muted-foreground">{d.ipo.odds.later}</p>;
  }

  return (
    <div>
      <h3 className="mb-3 text-xs font-medium uppercase tracking-[0.04em] text-muted-foreground">{heading}</h3>
      <div className={cn("grid gap-2 sm:gap-3", categories.length === 4 ? "grid-cols-4" : "grid-cols-3")}>
        {categories.map(({ key, Icon, odds, oddsColor }) => (
          <button
            key={key}
            type="button"
            onClick={() => setOpenCategory(key)}
            className="card-lift group relative flex flex-col items-center gap-1 rounded-xl border border-border bg-card py-3 text-center active:scale-[0.98]"
          >
            <ChevronRight
              className="absolute right-1.5 top-1.5 size-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5"
              strokeWidth={2}
            />
            <Icon className="size-3.5 text-muted-foreground" strokeWidth={2} />
            <span className={cn("whitespace-nowrap font-mono text-base font-medium tabular-nums sm:text-lg", oddsColor)}>{odds ?? c.na}</span>
            <span className="text-xs font-medium uppercase leading-tight tracking-[0.04em] text-muted-foreground">{d.ipo.categories[key]}</span>
            <span className="sr-only">{d.ipo.odds.showDetails}</span>
          </button>
        ))}
      </div>
      {caption && <p className="mt-2 text-xs text-muted-foreground">{caption}</p>}

      <AllotmentPredictorModal ipo={ipo} companyName={companyName} initialCategory={openCategory} onClose={() => setOpenCategory(null)} />
    </div>
  );
}
