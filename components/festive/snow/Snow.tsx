import type { Season } from "../season/season";
import "./snow.css";

const FLAKE_COUNT = 40;
const SIZES = [4, 3, 6, 3, 8, 4, 3, 5, 4, 10];

/** One flake's place, size and timing. Bigger flakes look nearer, so they fall faster and sway wider. */
function flakeStyle(index: number) {
  const size = SIZES[index % SIZES.length];
  const fallSeconds = 36 - size * 2;
  const swaySeconds = 4.5 + (index % 7) * 0.5;
  const alreadyFallen = ((index * 57) % 100) / 100;
  const direction = index % 2 ? -1 : 1;
  return {
    left: `${(index * 75.5) % 100}%`,
    width: size,
    height: size,
    "--sway": `${direction * (6 + size * 1.5)}px`,
    animationDuration: `${fallSeconds}s, ${swaySeconds}s`,
    animationDelay: `${-fallSeconds * alreadyFallen}s, ${-index % swaySeconds}s`,
  } as React.CSSProperties;
}

const FLAKES = Array.from({ length: FLAKE_COUNT }, (_, index) => flakeStyle(index));

/** Snow falling behind the whole page. */
export function Snow({ season }: { season: Season }) {
  return (
    <div className="snow" data-season={season} aria-hidden="true">
      {FLAKES.map((style, index) => (
        <i key={index} style={style} />
      ))}
    </div>
  );
}
