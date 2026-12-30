import type { FlakeShape } from "./FlakeShapes";

const FLAKE_COUNT = 16;
const SIZES = [14, 10, 20, 12, 26, 11, 16, 10, 22, 13];

/** How far flakes fall before they melt, in % of the screen height. */
const FALL_DISTANCES = [96, 48, 90, 70, 99, 36, 93, 60, 80, 97, 54];

/** Small flakes get the plain shape, because fine branches blur at that size. */
function pickShape(index: number, size: number): FlakeShape {
  if (size < 14) return "plain";
  return index % 4 ? "star" : "fern";
}

/** One flake's shape, place, size and timing. Bigger flakes fall faster and sway wider, so they look nearer. */
function makeFlake(index: number) {
  const size = SIZES[index % SIZES.length];
  const distance = FALL_DISTANCES[index % FALL_DISTANCES.length];
  const fallSeconds = ((34 - size * 0.7) * distance) / 100;
  const swaySeconds = 4.5 + (index % 7) * 0.5;
  const alreadyFallen = ((index * 57) % 100) / 100;
  const direction = index % 2 ? -1 : 1;
  const style = {
    left: `${(index * 61.8) % 100}%`,
    width: size,
    height: size,
    "--fall": `${distance}vh`,
    "--sway": `${direction * (6 + size * 0.6)}px`,
    "--turn": `${direction * (20 + (index % 5) * 10)}deg`,
    animationDuration: `${fallSeconds}s, ${swaySeconds}s`,
    animationDelay: `${-fallSeconds * alreadyFallen}s, ${-index}s`,
  } as React.CSSProperties;
  return { shape: pickShape(index, size), style };
}

export const FLAKES = Array.from({ length: FLAKE_COUNT }, (_, index) => makeFlake(index));
