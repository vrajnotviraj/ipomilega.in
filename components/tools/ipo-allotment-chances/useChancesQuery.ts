"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { categoriesFor, oddsFor, parseQuery, queryOf, type ChanceIpo, type Query } from "@/lib/ipo/tools/ipo-allotment-chances";
import { localePath, type Locale } from "@/lib/i18n/locales";
import { TOOL_PATH } from "@/components/layout/nav-links";

/** No live odds for this pick, so the what-if figure is the input and More options should open. */
const needsWhatIf = (ipo: ChanceIpo | null, q: Pick<Query, "category">) => oddsFor(ipo, q.category, 1).p === null;

/**
 * The calculator's state and its address-bar sync: `onParams` reads a query (on load and when a link on the page changes
 * it) and every change is written back with replaceState. More options opens whenever the pick needs it.
 */
export function useChancesQuery(ipos: ChanceIpo[], defaultSlug: string | null, locale: Locale) {
  const [q, setQ] = useState<Query>({ slug: defaultSlug, category: "retail", pans: 1, whatIf: null });
  const fallback = ipos.find((item) => item.slug === defaultSlug) ?? null;
  const [moreOpen, setMoreOpen] = useState(() => needsWhatIf(fallback, { category: "retail" }));
  const find = useCallback((slug: string | null) => ipos.find((item) => item.slug === slug) ?? null, [ipos]);

  const lastQuery = useRef("");
  const onParams = useCallback((params: URLSearchParams) => {
    // Skips the query this calculator just wrote itself.
    if (params.toString() === lastQuery.current) return;
    lastQuery.current = params.toString();
    const next = parseQuery(params, ipos, fallback);
    setQ(next);
    if (next.pans > 1 || next.whatIf !== null || needsWhatIf(find(next.slug), next)) setMoreOpen(true);
  }, [ipos, fallback, find]);

  const query = queryOf(q, defaultSlug !== null);
  const isFirstRun = useRef(true);
  useEffect(() => {
    if (isFirstRun.current) {
      isFirstRun.current = false;
      return;
    }
    if (query === lastQuery.current) return;
    lastQuery.current = query;
    window.history.replaceState(null, "", `${localePath(locale, TOOL_PATH.allotmentChances)}${query ? `?${query}` : ""}`);
  }, [query, locale]);

  const update = (next: Partial<Query>) => setQ((prev) => ({ ...prev, ...next }));
  /** A new IPO keeps the category when it has one, else retail, and drops the what-if figure. */
  const pickIpo = (slug: string) => {
    const next = find(slug);
    const category = categoriesFor(next).includes(q.category) ? q.category : "retail";
    update({ slug: next?.slug ?? null, whatIf: null, category });
    if (needsWhatIf(next, { category })) setMoreOpen(true);
  };

  return { q, ipo: find(q.slug), update, pickIpo, moreOpen, setMoreOpen, onParams };
}
