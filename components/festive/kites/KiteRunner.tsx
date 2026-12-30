import { Kite } from "./Kite";
import "./kite-runner.css";

/** One leg, hanging from the hip at 0, -29. The shin bends at the knee. */
function Leg({ side }: { side: "near" | "far" }) {
  return (
    <g className={`runner-thigh ${side}-leg`}>
      <path d="M0 -29V-15" />
      <path className="runner-shin" d="M0 -15V0H3" />
    </g>
  );
}

/** A stick figure running across the home hero, pulling a kite behind. */
export function KiteRunner() {
  return (
    <div className="kite-runner-lane" aria-hidden="true">
      <svg className="kite-runner" viewBox="-146 -156 180 160">
        <g className="towed-kite">
          <path className="tow-string" d="M-9 -64Q-62 -74 -112 -126" />
          <g transform="translate(-112 -126) rotate(-24)">
            <Kite paper="#D9A79C" accent="#F3E3C3" pattern="moon" />
          </g>
        </g>
        <Leg side="far" />
        <path d="M0 -29L5 -49M4.5 -47L-3 -54L-9 -64" />
        <path className="runner-arm" d="M4.5 -47L7 -37L16 -40" />
        <circle cx="8.5" cy="-57" r="5" />
        <Leg side="near" />
      </svg>
    </div>
  );
}
