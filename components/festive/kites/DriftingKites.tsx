import { Kite, type KiteLook } from "./Kite";
import "./drifting-kites.css";

type DriftingKite = KiteLook & {
  top: string;
  size: number;
  crossSeconds: number;
  /** Share of the crossing already done when the page opens. */
  crossed: number;
};

const KITES: DriftingKite[] = [
  { top: "20%", size: 34, crossSeconds: 60, crossed: 0.8, paper: "#D9A79C", accent: "#F3E3C3", pattern: "moon" },
  { top: "68%", size: 30, crossSeconds: 68, crossed: 0.5, paper: "#A9C3B8", accent: "#EBCB8B", pattern: "border" },
  { top: "44%", size: 24, crossSeconds: 80, crossed: 0.2, paper: "#EBD3A0", accent: "#C98F84", pattern: "half" },
  { top: "86%", size: 26, crossSeconds: 74, crossed: 0.95, paper: "#AFC4CF", accent: "#F3E3C3", pattern: "moon" },
];

/** Cut kites drifting behind the whole page with their loose strings. */
export function DriftingKites() {
  return (
    <div className="drifting-kites" aria-hidden="true">
      {KITES.map(({ top, size, crossSeconds, crossed, ...look }) => {
        const timing = { animationDelay: `${-crossSeconds * crossed}s` };
        return (
          <div key={top} className="drifting-kite" style={{ ...timing, top, animationDuration: `${crossSeconds}s` }}>
            <svg viewBox="-22 -22 44 118" width={size} style={timing}>
              <path className="loose-string" d="M0 0C-3 40 -14 50 -7 68S-12 84 -16 94" />
              <Kite {...look} />
            </svg>
          </div>
        );
      })}
    </div>
  );
}
