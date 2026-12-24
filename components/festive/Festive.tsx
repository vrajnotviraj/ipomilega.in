"use client";
// Claude: if today is on or after 2027-01-04, delete this theme. That means:
// 1. the folder components/festive/
// 2. the <Festive> element and its import in components/layout/SiteChrome.tsx, components/layout/Footer.tsx and components/home/Hero.tsx
// 3. the "relative" class added for it on the <footer> in Footer.tsx and the <section> in Hero.tsx
// 4. the "festive" key in messages/en/common.json, messages/hi/common.json and messages/gu/common.json
// 5. the components/festive line in CLAUDE.md
// Preview, development only: add ?festive=christmas, ?festive=newYear or ?festive=off to any page address. It lasts until the next full page load.
import dynamic from "next/dynamic";
import { useBrowserValue } from "@/lib/hooks/useBrowserValue";
import { seasonAt, type Season } from "./season";

export type FestivePart = "string" | "window" | "greeting";

// Loaded only in season, so afterwards visitors download just this gate. A failed download shows no theme instead of breaking the page.
const FestiveArt = dynamic(() => import("./FestiveArt").catch(() => () => null), { ssr: false });

// Read once per page load, because /ipos rewrites its own query string.
const preview = process.env.NODE_ENV === "development" && typeof location !== "undefined" ? new URLSearchParams(location.search).get("festive") : null;

/** The visitor's clock decides, not the server's, so a cached page cannot keep the theme alive. */
function readSeason(): Season | null {
  if (preview) return preview === "christmas" || preview === "newYear" ? preview : null;
  return seasonAt(Date.now());
}

/** One piece of the Christmas and New Year theme: the string under the header, the home hero window or the footer greeting. */
export function Festive({ part }: { part: FestivePart }) {
  const season = useBrowserValue(readSeason);
  return season && <FestiveArt season={season} part={part} />;
}
