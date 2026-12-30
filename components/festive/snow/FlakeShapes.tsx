/** One arm of each snowflake, drawn upwards from the centre. */
const ARMS = {
  plain: "M0 0V-10M0 -6L-3 -9M0 -6L3 -9",
  fern: "M0 0V-11M0 -3.5L-2.5 -6M0 -3.5L2.5 -6M0 -6.5L-3 -9.5M0 -6.5L3 -9.5",
  star: "M0 0V-11M0 -7.5L-2.5 -10M0 -7.5L2.5 -10M0 -5L2.5 -3.57",
};
const TURNS = [0, 60, 120, 180, 240, 300];

export type FlakeShape = keyof typeof ARMS;

/** The snowflake drawings, six turned arms each. Every flake reuses one through `<use href="#flake-<shape>">`. */
export function FlakeShapes() {
  return (
    <svg width="0" height="0">
      <defs>
        {Object.entries(ARMS).map(([shape, arm]) => (
          <g key={shape} id={`flake-${shape}`}>
            {TURNS.map((turn) => (
              <path key={turn} d={arm} transform={`rotate(${turn})`} />
            ))}
          </g>
        ))}
      </defs>
    </svg>
  );
}
