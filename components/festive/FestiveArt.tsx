import { useState } from "react";
import { Pause, Play } from "lucide-react";
import { useT } from "@/lib/i18n/client";
import type { Season } from "./season";

// Kept out of globals.css, which every page inlines. White snow needs the pale wash behind it to show on a light page.
const CSS = `
.snow, .snow-note { animation: snow-in 400ms var(--ease-out); }
.snow { position: absolute; z-index: -1; inset: 64px 0 auto; height: 208px; overflow: hidden; pointer-events: none; background: linear-gradient(#D3E1DC, #E4ECE7 30%, #EFF3EE 65%, var(--background)); }
.snow i { position: absolute; top: -12px; border-radius: 50%; background: radial-gradient(closest-side, #fff 60%, transparent); animation: snow-fall linear infinite, snow-sway ease-in-out infinite alternate; }
/* New Year: three of the small flakes turn gold. */
.snow[data-season="newYear"] i:nth-child(-n + 16):nth-child(6n + 4) { background: radial-gradient(closest-side, var(--brand-accent) 60%, transparent); }
/* Sits on the tour button's row and adds no height. Only the button takes clicks. */
.snow-note { display: flex; justify-content: flex-end; align-items: center; gap: 8px; height: 38px; margin-top: -38px; pointer-events: none; font-size: 12px; font-weight: 500; line-height: 1.3; color: var(--muted-foreground); }
.snow-note button { display: grid; place-items: center; width: 44px; height: 44px; margin: 0 -16px; border-radius: 50%; pointer-events: auto; cursor: pointer; }
.snow-note button:hover { color: var(--foreground); }
.snow-note button:focus-visible { outline-offset: -12px; }
.snow-note svg { width: 12px; height: 12px; fill: currentColor; }
@keyframes snow-in { from { opacity: 0; } }
@keyframes snow-fall { 65% { opacity: 1; } to { opacity: 0; translate: 0 220px; } }
@keyframes snow-sway { from { transform: translateX(calc(var(--sway) * -1)); } to { transform: translateX(var(--sway)); } }
@media (max-width: 767px) { .snow i:nth-child(n + 15) { display: none; } }
@media (prefers-reduced-motion: reduce) { .snow, .snow-note { animation: none; } .snow i, .snow-note button { display: none; } }
`;

// Left %, size px, seconds to fall, % already fallen, sway px, seconds per sway. Phones show the first 14, so the order matters.
const FLAKES = [
  [7, 4, 16, 12, 9, 5.5], [25, 3, 19, 34, 8, 4.7], [49, 5, 13.9, 55, -8, 5.1], [57, 4, 16.6, 7, 15, 6.1], [70, 9, 9.4, 44, 18, 7.6], [76, 4, 16.4, 19, -9, 5.7],
  [82, 6, 12.1, 84, 13, 6.6], [88, 3, 18.6, 41, -10, 5.3], [93, 5, 14.6, 63, 11, 7.3], [64, 4, 15.8, 70, 10, 4.9], [97, 3, 19.2, 3, -7, 4.6], [12, 3, 20.2, 74, 7, 5.9],
  [53, 7, 11.2, 36, -16, 7], [41, 3, 18.3, 88, 8, 5.4], [3, 5, 13.9, 47, 10, 6.3], [60, 4, 16.2, 31, 9, 4.8], [66.5, 5, 14.4, 16, -12, 6.5], [73, 3, 20.2, 64, 8, 5.2],
  [79, 4, 17.3, 55, -8, 5.6], [85, 8, 10.3, 11, -17, 6.9], [90.5, 3, 20.6, 24, 9, 5], [95, 6, 12.6, 33, -13, 6.3], [74.5, 6, 12.9, 76, 14, 7.4], [99, 7, 11.4, 72, -15, 7.2],
];

const flakeStyle = ([left, size, fall, start, sway, swing]: number[]) =>
  ({
    left: `${left}%`,
    width: size,
    height: size,
    "--sway": `${sway}px`,
    animationDuration: `${fall}s, ${swing}s`,
    animationDelay: `${(-fall * start) / 100}s, ${(-swing * start) / 100}s`,
  }) as React.CSSProperties;

const STORAGE_KEY = "snow";

/** Whether this visitor left the snow on. Blocked storage counts as on. */
function readOn() {
  try {
    return localStorage.getItem(STORAGE_KEY) !== "off";
  } catch {
    return true;
  }
}

/** Quiet snow behind the home hero, with the season's greeting and a button that stops the snow and remembers it. */
export default function FestiveArt({ season }: { season: Season }) {
  const d = useT().common.festive;
  const [on, setOn] = useState(readOn);
  const label = on ? d.stopSnow : d.startSnow;
  const Icon = on ? Pause : Play;

  const toggle = () => {
    setOn(!on);
    try {
      if (on) localStorage.setItem(STORAGE_KEY, "off");
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Storage is blocked: the choice lasts until the next page load.
    }
  };

  return (
    <>
      <style href="festive" precedence="default">
        {CSS}
      </style>
      <div className="snow" data-season={season} aria-hidden="true">
        {on && FLAKES.map((flake) => <i key={flake[0]} style={flakeStyle(flake)} />)}
      </div>
      <div className="snow-note">
        <span>{d[season]}</span>
        <button type="button" onClick={toggle} aria-label={label} title={label}>
          <Icon aria-hidden />
        </button>
      </div>
    </>
  );
}
