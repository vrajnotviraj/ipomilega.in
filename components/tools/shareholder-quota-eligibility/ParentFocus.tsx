"use client";

import { useEffect } from "react";

/**
 * Opens the section a shared link points at: ?parent=coal-india, or ?ipo=<slug> mapped to its parent. Read in the
 * browser so the page stays cached; jumping to the #anchor scrolls there and lights the section through :target.
 */
export function ParentFocus({ ipoParents }: { ipoParents: Record<string, string> }) {
  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const slug = query.get("parent") ?? ipoParents[query.get("ipo") ?? ""];
    if (slug && !window.location.hash && document.getElementById(slug)) window.location.replace(`#${slug}`);
  }, [ipoParents]);
  return null;
}
