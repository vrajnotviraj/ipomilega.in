import { useT } from "@/lib/i18n/client";
import type { FestivePart } from "./Festive";
import type { Season } from "./season";

const INK = "var(--primary)";
const CHALK = "var(--background)";
const SNOW = "var(--secondary)"; // a shade off the page, so the window keeps its edge
const GOLD = "var(--brand-accent)";
const CRANBERRY = "#9E1B32"; // on chalk only
const BERRY = "#E0566B"; // on ink only
const PINE = "#3E9A6B";
const FAR_PINE = "#236149";

// Kept out of globals.css, which every page inlines. All motion ends within 5 seconds, so it needs no pause button (WCAG 2.2.2).
const CSS = `
.festive-string, .festive-window, .festive-greeting { position: absolute; pointer-events: none; }
.festive-string { inset: 64px 0 auto; height: 24px; z-index: 10; }
.festive-string > * { position: absolute; inset: 0; width: 100%; height: 100%; }
.festive-window { right: 0; bottom: 0; width: min(100vw - 208px, 200px); height: 72px; overflow: hidden; border-radius: 12px 12px 0 0; background: ${INK}; container-type: size; }
.festive-window svg { display: block; width: 100%; height: 100%; }
.festive-greeting { bottom: 100%; display: flex; align-items: flex-end; gap: 12px; }
.festive-flake { position: absolute; top: -6px; width: 4px; height: 4px; border-radius: 50%; background: ${CHALK}; opacity: 0; }
.festive-flake:nth-of-type(even) { width: 3px; height: 3px; }
@media (max-width: 1023px) { .festive-flake:nth-of-type(n + 7) { display: none; } }
@media (min-width: 1024px) { .festive-window { top: 36px; width: min(440px, 100% - 600px); height: auto; border-radius: 18px 18px 0 0; } }
/* Phones: a slightly smaller string, so it clears the title. */
@media (max-width: 639px) { .festive-string { right: auto; width: calc(100% / 0.85); transform: scale(0.85); transform-origin: 0 0; } }
/* The narrowest phones have room for the first firework only. */
@container (max-width: 140px) { g + g > .festive-burst { display: none; } }
@media (prefers-reduced-motion: no-preference) {
  .festive-string, .festive-window, .festive-greeting { animation: festive-in 250ms var(--ease-out); }
  .festive-glow { animation: festive-glow 1.1s ease-in-out 4; }
  .festive-glow + .festive-glow { animation-delay: 500ms; }
  .festive-flake { animation: festive-fall 3.4s linear; }
  .festive-flame { transform-box: fill-box; transform-origin: 50% 100%; animation: festive-flicker 800ms ease-in-out 5; }
  .festive-burst { transform-box: fill-box; transform-origin: 50% 50%; animation: festive-burst 1.4s var(--ease-out) 3; }
}
@keyframes festive-in { from { opacity: 0; } }
@keyframes festive-glow { 50% { opacity: 0.25; } }
@keyframes festive-fall { 10%, 80% { opacity: 0.95; } to { opacity: 0; transform: translateY(100cqh); } }
@keyframes festive-flicker { 50% { transform: scaleY(0.88); } }
@keyframes festive-burst { 30% { opacity: 0; transform: none; } 31% { opacity: 0; transform: scale(0.9); } 70% { opacity: 1; transform: none; } }
`;

const TILE = 192;
// One tile of the string: where each bulb or pennant hangs and its colour. Odd and even ones twinkle in turn.
const HANGERS = [24, 48, 72, 120, 144, 168].map((x, i) => ({ x, y: x % 96 === 48 ? 7 : 5.5, color: [CRANBERRY, GOLD, PINE][i % 3] }));

const glow = (odd: number) => ({
  backgroundImage: HANGERS.filter((_, i) => i % 2 === odd)
    .map(({ x, y, color }) => `radial-gradient(circle at ${x}px ${y + 7}px, color-mix(in srgb, ${color} 55%, transparent), transparent 11px)`)
    .join(),
  backgroundSize: `${TILE}px 100%`,
});

/** Fairy lights with pine sprigs, or bunting for New Year, along the bottom edge of the header. */
function HeaderString({ season }: { season: Season }) {
  const lights = season === "christmas";
  return (
    <div className="festive-string" aria-hidden="true">
      {lights && <div className="festive-glow" style={glow(0)} />}
      {lights && <div className="festive-glow" style={glow(1)} />}
      <svg>
        {/* Taller than the string, so the next row of tiles cannot bleed into its bottom edge. */}
        <pattern id="festive-tile" width={TILE} height={48} patternUnits="userSpaceOnUse">
          <path d="M0 0Q48 14 96 0Q144 14 192 0" fill="none" stroke={INK} strokeWidth={1.5} />
          {HANGERS.map(({ x, y, color }, i) =>
            lights ? (
              <g key={x} transform={`translate(${x} ${y})`}>
                <path d="M0 2C5 4 5 11 0 13.5C-5 11 -5 4 0 2Z" fill={color} stroke={INK} strokeWidth={color === GOLD ? 0.75 : 0} />
                <rect x={-2.25} y={-1} width={4.5} height={4} rx={1} fill={INK} />
              </g>
            ) : (
              <path key={x} transform={`translate(${x} ${y - 1})`} d="M-7 0H7L0 13Z" fill={[GOLD, "var(--border)", INK][i % 3]} stroke={INK} strokeWidth={1.25} strokeLinejoin="round" />
            ),
          )}
          {lights &&
            [0, 96, 192].map((x) => (
              <g key={x} transform={`translate(${x} 0)`}>
                <path d="M0 0L-13 4M0 0L-9 9M0 0L0 12M0 0L9 9M0 0L13 4" stroke={PINE} strokeWidth={3} strokeLinecap="round" />
                <circle cx={-2.5} cy={3} r={2.5} fill={CRANBERRY} />
                <circle cx={2.5} cy={3.5} r={2.5} fill={CRANBERRY} />
              </g>
            ))}
        </pattern>
        <rect width="100%" height="24" fill="url(#festive-tile)" />
      </svg>
    </div>
  );
}

const TIERS = [
  { top: -76, base: -12, half: 44 },
  { top: -100, base: -42, half: 35 },
  { top: -120, base: -70, half: 25 },
];

const BAUBLES = [
  [-24, -20, BERRY], [2, -26, GOLD], [25, -19, BERRY], [-12, -49, GOLD], [15, -51, BERRY], [0, -77, GOLD],
] as const;

const STAR = "M0 -11L3 -3.6L10.5 -3.4L4.6 1.4L6.5 8.9L0 4.6L-6.5 8.9L-4.6 1.4L-10.5 -3.4L-3 -3.6Z";

/** A cut-paper pine with its foot at 0,0 and 132 units tall: snow on every tier, a shaded right side, baubles and a star. */
function Pine() {
  return (
    <g strokeLinejoin="round">
      <rect x={-6} y={-14} width={12} height={18} fill="var(--score-mid)" />
      {TIERS.map(({ top, base, half }) => (
        <g key={top}>
          <path d={`M0 ${top}L${half} ${base}H${-half}Z`} fill={PINE} stroke={PINE} strokeWidth={6} />
          <path d={`M0 ${top}L${half} ${base}H0Z`} fill={INK} opacity={0.2} />
          <path d={`M${-half} ${base}${`q${half / 4} 9 ${half / 2} 0`.repeat(4)}`} fill={CHALK} stroke={CHALK} strokeWidth={3.5} />
        </g>
      ))}
      {BAUBLES.map(([x, y, color]) => (
        <circle key={`${x}`} cx={x} cy={y} r={4.5} fill={color} />
      ))}
      <path d={STAR} transform="translate(0 -124)" fill={GOLD} stroke={GOLD} strokeWidth={2} />
    </g>
  );
}

/** A lit candle in the logo's candlestick proportions, its foot at 0,0. */
function Candle({ x, height, delay }: { x: number; height: number; delay: number }) {
  return (
    <g transform={`translate(${x} ${-height})`}>
      <circle cy={-11} r={22} fill={GOLD} opacity={0.12} />
      <circle cy={-11} r={13} fill={GOLD} opacity={0.2} />
      <rect x={-6.5} width={13} height={height} rx={3} fill={CHALK} />
      <path d="M0 0V-5" stroke={CHALK} strokeWidth={2} />
      <path className="festive-flame" style={{ animationDelay: `${delay}ms` }} d="M0 -3C7 -7 4.5 -14 0 -21C-4.5 -14 -7 -7 0 -3Z" fill={GOLD} />
    </g>
  );
}

/** A firework whose rays are small candle bodies. */
function Burst({ x, y, size, color, delay }: { x: number; y: number; size: number; color: string; delay: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="festive-burst" style={{ animationDelay: `${delay}ms` }}>
        {Array.from({ length: 12 }, (_, i) => (
          <g key={i} transform={`rotate(${i * 30}) scale(${size})`} fill={color}>
            <rect x={-1.75} y={i % 2 ? -24 : -30} width={3.5} height={i % 2 ? 11 : 17} rx={1.75} />
            {i % 2 === 1 && <circle cy={-30} r={1.75} />}
          </g>
        ))}
      </g>
    </g>
  );
}

// Still snow, so the scene reads as winter after the falling flakes land: x, y and radius.
const DOTS = [[18, 34, 2], [52, 74, 1.5], [70, 22, 2.5], [112, 46, 1.5], [150, 18, 2], [186, 58, 2], [204, 26, 1.5], [312, 30, 2], [330, 72, 1.5], [366, 20, 2.5], [398, 58, 2], [424, 26, 1.5]];
const FAR_TREES = [[62, 0.62], [98, 0.42], [352, 0.6], [392, 0.8]];
// Candlestick towers: x, height and width.
const TOWERS = [[14, 40, 24], [46, 62, 20], [74, 34, 26], [108, 50, 20], [136, 28, 26], [170, 42, 22], [200, 30, 26], [234, 46, 20], [262, 32, 26], [296, 56, 22], [326, 38, 26], [360, 66, 22], [390, 44, 24], [420, 56, 20]];

/** The home hero's night window: a snowy Christmas eve, or fireworks over a candlestick skyline. */
function NightWindow({ season }: { season: Season }) {
  return (
    <div className="festive-window" aria-hidden="true">
      <svg viewBox="0 0 440 176" preserveAspectRatio="xMidYMax slice">
        {season === "christmas" ? (
          <>
            <g fill={CHALK} opacity={0.75}>
              {DOTS.map(([x, y, r]) => (
                <circle key={x} cx={x} cy={y} r={r} />
              ))}
            </g>
            {FAR_TREES.map(([x, scale]) => (
              <path key={x} transform={`translate(${x} 150) scale(${scale})`} d="M0 -100L24 -58H14L34 -20H20L40 14H-40L-20 -20H-34L-14 -58H-24Z" fill={FAR_PINE} stroke={FAR_PINE} strokeWidth={6} strokeLinejoin="round" />
            ))}
            <path d="M0 146Q90 116 210 142T440 134V176H0Z" fill={CHALK} opacity={0.35} />
            <g transform="translate(262 158)">
              <Pine />
            </g>
            <g transform="translate(0 160)">
              <Candle x={136} height={40} delay={0} />
              <Candle x={160} height={60} delay={200} />
              <Candle x={184} height={28} delay={400} />
            </g>
            <g transform="translate(318 136)">
              <rect width={34} height={28} rx={3} fill={BERRY} />
              <path d="M17 0V28M17 0C6 -14 0 -2 17 0C34 -2 28 -14 17 0" fill="none" stroke={CHALK} strokeWidth={4} strokeLinejoin="round" />
            </g>
            <path d="M0 162Q110 142 230 156T440 152V176H0Z" fill={SNOW} />
          </>
        ) : (
          <>
            <Burst x={220} y={37} size={0.6} color={BERRY} delay={200} />
            <Burst x={71} y={54} size={1.25} color={GOLD} delay={0} />
            <Burst x={374} y={56} size={1.3} color={GOLD} delay={400} />
            <g fill={FAR_PINE} stroke={FAR_PINE}>
              {TOWERS.map(([x, height, width]) => (
                <g key={x}>
                  <path d={`M${x} 176V${166 - height}`} strokeWidth={2.5} strokeLinecap="round" />
                  <rect x={x - width / 2} y={176 - height} width={width} height={height + 8} rx={5} stroke="none" />
                  <path d={`M${x - 4} ${186 - height}v5m8 4v5`} stroke={GOLD} strokeWidth={3.5} />
                </g>
              ))}
            </g>
            <text x={220} y={122} textAnchor="middle" fill={CHALK} stroke={INK} strokeWidth={8} paintOrder="stroke" className="font-display font-black" fontSize={88} letterSpacing={-3}>
              2027
            </text>
          </>
        )}
      </svg>
      {season === "christmas" && Array.from({ length: 12 }, (_, i) => <span key={i} className="festive-flake" style={{ left: `${(i * 37 + 6) % 97}%`, animationDelay: `${(i * 380) % 1300}ms` }} />)}
    </div>
  );
}

/** The season's greeting in the gap above the footer. */
function Greeting({ season }: { season: Season }) {
  const words = useT().common.festive;
  return (
    <div className="festive-greeting">
      {season === "christmas" ? (
        <svg viewBox="0 0 100 140" width={34} height={48} aria-hidden="true">
          <g transform="translate(50 137)">
            <Pine />
          </g>
        </svg>
      ) : (
        <svg viewBox="0 0 150 104" width={64} height={44} aria-hidden="true">
          <Burst x={46} y={52} size={1.4} color={GOLD} delay={0} />
          <Burst x={118} y={36} size={0.95} color={PINE} delay={200} />
        </svg>
      )}
      <p className="mb-2 font-display text-lg font-bold">{words[season]}</p>
    </div>
  );
}

const PARTS = { string: HeaderString, window: NightWindow, greeting: Greeting };

/** The drawings and their styles. React keeps one copy of the <style> however many parts are on the page. */
export default function FestiveArt({ season, part }: { season: Season; part: FestivePart }) {
  const Part = PARTS[part];
  return (
    <>
      <style href="festive" precedence="default">
        {CSS}
      </style>
      <Part season={season} />
    </>
  );
}
