import type { IpoComprehensiveAnalysis } from "@/types/ipo-comprehensive-analysis";
import { cn } from "@/lib/utils";
import { getScoreAxes } from "@/components/analysis/analysis-facts";
import { overallScoreOf, scoreColorOnInk } from "@/lib/ipo/score";
import { DotScale } from "@/components/analysis/primitives";
import { t } from "@/lib/i18n/server";

type Axis = { label: string; score: number };

/** The page's one ink panel: the radar of section scores, each score spelled out on a dot scale. */
export function ScoreBreakdown({ analysis }: { analysis: IpoComprehensiveAnalysis }) {
  const d = t().analysis;
  const axes = getScoreAxes(analysis, d.sections);

  return (
    <div className="grid grid-cols-1 items-center gap-6 rounded-[18px] bg-primary p-5 text-primary-foreground sm:grid-cols-[auto_1fr] sm:gap-10 sm:p-8">
      <div className="justify-self-center">
        <ScoreRadar axes={axes} overallScore={overallScoreOf(analysis)} />
      </div>
      <div className="min-w-0">
        <h3 className="font-display text-lg font-bold tracking-[-0.015em] sm:text-xl">{d.scoreBreakdown.title}</h3>
        <p className="mt-1 text-sm text-primary-foreground/70">{d.scoreBreakdown.note}</p>
        {/* The radar has no axis labels, so the scores behind it are listed here. */}
        <ul className="reveal-stagger mt-5 divide-y divide-primary-foreground/10">
          {axes.map((axis) => (
            <li key={axis.label} className={cn("grid grid-cols-[6.5rem_1fr_auto] items-center gap-3 py-2.5 text-sm", scoreColorOnInk(axis.score))}>
              <span className="text-primary-foreground/75">{axis.label}</span>
              <DotScale score={axis.score} />
              <span className="font-mono text-base font-medium tabular-nums">{axis.score.toFixed(1)}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

const SIZE = 240;
const CENTER = SIZE / 2;
const GRID_RADIUS = 104;
const GRID_LEVELS = [0.33, 0.66, 1];
const CHALK = "var(--primary-foreground)";

/** Pentagon radar of the section scores, with the overall score in the middle. */
function ScoreRadar({ axes, overallScore }: { axes: Axis[]; overallScore: number }) {
  const pointAt = (index: number, radius: number) => {
    const angle = ((-90 + index * (360 / axes.length)) * Math.PI) / 180;
    return { x: CENTER + radius * Math.cos(angle), y: CENTER + radius * Math.sin(angle) };
  };
  const polygonAt = (radiusOf: (index: number) => number) =>
    axes.map((_, i) => pointAt(i, radiusOf(i))).map((p) => `${p.x},${p.y}`).join(" ");

  const scorePoints = axes.map((axis, i) => pointAt(i, (GRID_RADIUS * Math.min(axis.score, 10)) / 10));

  return (
    <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} className="bloom max-w-full" aria-hidden="true">
      {GRID_LEVELS.map((level) => (
        <polygon key={level} points={polygonAt(() => GRID_RADIUS * level)} fill="none" stroke={CHALK} strokeOpacity={0.15} />
      ))}
      {axes.map((axis, i) => {
        const end = pointAt(i, GRID_RADIUS);
        return <line key={axis.label} x1={CENTER} y1={CENTER} x2={end.x} y2={end.y} stroke={CHALK} strokeOpacity={0.15} />;
      })}

      <polygon points={scorePoints.map((p) => `${p.x},${p.y}`).join(" ")} fill={CHALK} fillOpacity={0.1} stroke={CHALK} strokeWidth={2} />
      {axes.map((axis, i) => (
        <circle
          key={axis.label}
          cx={scorePoints[i].x}
          cy={scorePoints[i].y}
          r={4}
          className={cn("fill-current", scoreColorOnInk(axis.score))}
          stroke="var(--primary)"
          strokeWidth={1.5}
        />
      ))}

      <text x={CENTER} y={CENTER - 6} textAnchor="middle" fill={CHALK} fillOpacity={0.7} style={{ fontSize: 12, letterSpacing: 1, fontWeight: 500 }}>
        {t().analysis.scoreBreakdown.overall}
      </text>
      <text x={CENTER} y={CENTER + 22} textAnchor="middle" fill={CHALK} style={{ fontSize: 34, fontWeight: 700, fontFamily: "var(--font-display)" }}>
        {overallScore.toFixed(1)}
      </text>
      <text x={CENTER} y={CENTER + 38} textAnchor="middle" fill={CHALK} fillOpacity={0.7} style={{ fontSize: 12, fontFamily: "var(--font-mono)" }}>
        / 10
      </text>
    </svg>
  );
}
