"use client";

import { useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { useLocale } from "@/lib/i18n/client";
import { localePath } from "@/lib/i18n/locales";

/** Keeps the address bar and the filters the same: a link calls `onLink` with its query, a new `path` rewrites the address. Renders nothing. */
export function FilterUrlSync({ path, onLink }: { path: string; onLink: (params: URLSearchParams) => void }) {
  const searchParams = useSearchParams();
  const locale = useLocale();
  const lastQuery = useRef("");
  const isFirstRun = useRef(true);

  useEffect(() => {
    const query = searchParams.toString();
    if (query === lastQuery.current) return;
    lastQuery.current = query;
    onLink(searchParams);
  }, [searchParams, onLink]);

  useEffect(() => {
    if (isFirstRun.current) {
      isFirstRun.current = false;
      return;
    }
    lastQuery.current = path.split("?")[1] ?? "";
    window.history.replaceState(null, "", localePath(locale, path));
  }, [path, locale]);

  return null;
}
