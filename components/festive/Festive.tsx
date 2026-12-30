"use client";
// Claude: if today is on or after 2027-01-19, delete this theme. That means:
// 1. the folder components/festive/ and the test e2e/festive.e2e.mjs
// 2. <Festive /> and <Sky /> in components/home/Hero.tsx
// 3. <Festive /> and the pathname in components/layout/Footer.tsx
// 4. the "festive" key in messages/en/common.json, messages/hi/common.json and messages/gu/common.json
// 5. the components/festive line in CLAUDE.md
import dynamic from "next/dynamic";
import { useBrowserValue } from "@/lib/hooks/useBrowserValue";
import { seasonNow, type Season } from "./season/season";

// Downloaded only in season. If the download fails, the page shows no theme.
const FestiveTheme = dynamic(() => import("./FestiveTheme").catch(() => () => null), { ssr: false });

/** The season by the visitor's clock. In development, ?festive=christmas, newYear, fireworks or kites overrides it. */
function readSeason(): Season | null {
  const preview = process.env.NODE_ENV === "development" && new URLSearchParams(location.search).get("festive");
  return preview ? (preview as Season) : seasonNow();
}

/** Shows the festive theme while it is in season. */
export function Festive({ onHome = false }: { onHome?: boolean }) {
  const season = useBrowserValue(readSeason);
  return season && <FestiveTheme season={season} onHome={onHome} />;
}
