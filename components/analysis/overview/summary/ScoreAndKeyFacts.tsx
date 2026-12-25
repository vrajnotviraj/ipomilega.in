import type { IpoComprehensiveAnalysis } from "@/types/ipo-comprehensive-analysis";
import type { Ipo } from "@/types/ipo";
import { applyQibAdjustment, describeQibAdjustment, getQibSignal, getRiskTextColor, scoreBand, scoreOf } from "@/lib/ipo/score";
import { cn } from "@/lib/utils";
import { t } from "@/lib/i18n/server";
import { fill } from "@/lib/i18n/locales";
import { formatMinInvestment, getIssueSize, getLotShares, getVerdict, priceBandText } from "@/components/analysis/analysis-facts";
import { Eyebrow } from "@/components/analysis/primitives";

/** The overall score with the same QIB nudge the home cards apply, and a note when the nudge moved it. */
export function ScoreVerdict({ analysis, ipo }: { analysis: IpoComprehensiveAnalysis; ipo: Ipo }) {
  const d = t();
  const baseScore = scoreOf({ analysis });
  const qibSignal = getQibSignal(ipo);
  const verdict = getVerdict(analysis);
  const score = applyQibAdjustment(baseScore, qibSignal);
  const qibNote = describeQibAdjustment(baseScore, qibSignal, d.common.score);
  return (
    <div>
      <Eyebrow>{d.analysis.summary.ourScore}</Eyebrow>
      <div className="mt-2 flex items-baseline gap-2">
        <span className={cn("font-display text-7xl font-bold leading-none tracking-[-0.035em] tabular-nums", getRiskTextColor(score))}>
          {score.toFixed(1)}
        </span>
        <span className="font-mono text-lg tabular-nums text-muted-foreground">/10</span>
        <span className={cn("ml-1 text-sm font-medium", getRiskTextColor(score))}>{d.common.scoreWord[scoreBand(score)]}</span>
      </div>
      {qibNote && <p className="mt-2 text-xs text-muted-foreground">{qibNote}</p>}
      {verdict && <p className="mt-4 max-w-[48ch] text-pretty text-base text-muted-foreground">{verdict}</p>}
    </div>
  );
}

/** Price band, lot, cost of one lot and issue size, without the ones the headline figures already show. */
export function KeyFacts({ analysis, ipo, alreadyShown }: { analysis: IpoComprehensiveAnalysis; ipo: Ipo; alreadyShown: string[] }) {
  const { common, analysis: words } = t();
  const lotShares = getLotShares(analysis);
  const priceBand = priceBandText(analysis, ipo);
  const placeholders: Record<string, string> = { "N/A": common.na, "Price TBA": common.priceTba };
  const facts = [
    { label: common.priceBand, value: placeholders[priceBand] ?? priceBand },
    { label: words.lotSize, value: lotShares ? fill(words.summary.shares, { count: lotShares }) : common.na },
    { label: words.summary.minInvestment, value: formatMinInvestment(analysis, ipo, common.na) },
    { label: common.issueSize, value: getIssueSize(analysis, ipo) ?? common.na },
  ].filter((fact) => !alreadyShown.includes(fact.label));

  return (
    <dl className="grid grid-cols-2 gap-4 border-t border-border pt-5 sm:gap-x-6">
      {facts.map(({ label, value }) => (
        <div key={label} className="min-w-0">
          <dt>
            <Eyebrow>{label}</Eyebrow>
          </dt>
          <dd className="mt-1 break-words font-mono text-base font-medium tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
