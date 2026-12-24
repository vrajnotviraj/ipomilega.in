const INK = "var(--primary)";
const HARNESS = "#9E1B32";

/** The near or far pair of legs. Each leg swings from the hip and folds at the knee. */
function Legs({ far = false }: { far?: boolean }) {
  return (
    <g opacity={far ? 0.6 : 1} transform={far ? "translate(4 -1)" : undefined} className={far ? "far" : undefined}>
      <g className="hind">
        <path d="M18 41L34 44Q30 54 27 62H23Q23 52 18 41Z" />
        <path className="shin" d="M23 60H27.4L25 77L27.5 81H22.5Z" />
      </g>
      <g className="fore">
        <path d="M60 44L73 42Q71 53 69 62H65.5Q65 53 60 44Z" />
        <path className="shin" d="M65.3 60H69.2L67.5 77L70 81H65Z" />
      </g>
    </g>
  );
}

/** A galloping reindeer facing right, about 100 units wide. `beat` shifts its stride so the team runs out of step. */
export function Reindeer({ x, y, beat }: { x: number; y: number; beat: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="deer" style={{ "--beat": `${beat}s` } as React.CSSProperties}>
        <Legs far />
        <path d="M20 40C24 33 36 33 46 35C56 36 62 33 67 27C71 21 74 15 78 11L74 5L82 8C87 8 91 13 97 17C99 19 98 22 95 22C90 22 87 21 84 22C81 27 79 33 76 40C74 48 67 51 60 50C50 50 44 47 36 48C30 52 22 52 19 47L10 38Q15 35 20 40Z" />
        <path d="M80 9C77 2 70 -2 70 -13M75 0C70 0 66 -3 64 -8M71 -6C74 -8 76 -12 76 -16M82 8C83 0 81 -6 86 -15M82 0C87 -2 89 -6 90 -11M81 6C85 5 88 3 90 0" fill="none" stroke={INK} strokeWidth={1.8} strokeLinecap="round" />
        <path d="M66 28Q71 38 70 49M44 35Q46 42 44 48" fill="none" stroke={HARNESS} strokeWidth={2.4} />
        <Legs />
      </g>
    </g>
  );
}
