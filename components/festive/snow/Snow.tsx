import type { Season } from "../season/season";
import { FLAKES } from "./flakes";
import { FlakeShapes } from "./FlakeShapes";
import "./snow.css";

/** Snowflakes falling behind the whole page, each melting at its own height. */
export function Snow({ season }: { season: Season }) {
  return (
    <div className="snow" data-season={season} aria-hidden="true">
      {FLAKES.map(({ shape, style }, index) => (
        <svg key={index} className="flake" viewBox="-12 -12 24 24" style={style}>
          <use href={`#flake-${shape}`} />
        </svg>
      ))}
      <FlakeShapes />
    </div>
  );
}
