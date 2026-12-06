"use client";

import { Suspense, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { categoriesFor, oddsFor, WHAT_IF_DEFAULT, type ChanceIpo } from "@/lib/ipo/tools/ipo-allotment-chances";
import { useLocale, useT } from "@/lib/i18n/client";
import { useChancesQuery } from "@/components/tools/ipo-allotment-chances/useChancesQuery";
import { ChancesPicker, MoreOptions } from "@/components/tools/ipo-allotment-chances/ChancesForm";
import { ChancesVerdict } from "@/components/tools/ipo-allotment-chances/ChancesVerdict";
import { ShareRow } from "@/components/tools/ipo-allotment-chances/ShareRow";

/** Reads the address bar into the calculator: on load and when a link on the page changes the query. Renders nothing. */
function QuerySync({ onParams }: { onParams: (params: URLSearchParams) => void }) {
  const searchParams = useSearchParams();
  useEffect(() => onParams(searchParams), [searchParams, onParams]);
  return null;
}

/**
 * The calculator: IPO, category, then the verdict. PANs and the what-if figure sit under More options.
 * The server renders it with the default IPO, so the first paint already shows real odds.
 */
export function Calculator({ ipos, defaultSlug }: { ipos: ChanceIpo[]; defaultSlug: string | null }) {
  const d = useT().toolAllotmentChances;
  const { q, ipo, update, pickIpo, moreOpen, setMoreOpen, onParams } = useChancesQuery(ipos, defaultSlug, useLocale());
  const live = oddsFor(ipo, q.category, q.pans);
  const hasLive = live.p !== null;
  // Without live figures the what-if figure is the input.
  const whatIf = q.whatIf ?? (hasLive ? null : WHAT_IF_DEFAULT);
  const odds = whatIf === null ? live : oddsFor(ipo, q.category, q.pans, whatIf);

  return (
    <section id="calculator" aria-label={d.result.label} className="scroll-mt-24 rounded-[18px] border border-border bg-card p-4 sm:p-6">
      <Suspense fallback={null}>
        <QuerySync onParams={onParams} />
      </Suspense>
      <ChancesPicker ipos={ipos} q={q} categories={categoriesFor(ipo)} onIpo={pickIpo} onCategory={(category) => update({ category })} />
      <ChancesVerdict ipo={ipo} q={q} odds={odds} whatIf={whatIf} hasLive={hasLive} />
      <MoreOptions q={q} open={moreOpen} onToggle={setMoreOpen} whatIf={whatIf} liveTimes={live.subscription} hasLive={hasLive} update={update} />
      <ShareRow ipo={ipo} q={q} odds={odds} canShare={hasLive && whatIf === null} />
    </section>
  );
}
