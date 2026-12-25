import type { FinancialReport } from "@/types/ipo";
import type { IpoComprehensiveAnalysis } from "@/types/ipo-comprehensive-analysis";
import { gainColor, gainMotion, parseGainValue } from "@/lib/ipo/format";
import { debtToEquity, returnsOnNetWorth, revenueCagr } from "@/lib/ipo/company/financial-years";
import { cn } from "@/lib/utils";
import { Eyebrow } from "@/components/analysis/primitives";
import { t } from "@/lib/i18n/server";
import type { FinancialHighlight } from "@/components/analysis/sections/financials/financial-figures";

type Fundamentals = IpoComprehensiveAnalysis["fundamentals"];

/** The latest year's figures as large mono tiles, each with its signed change on the year before. */
export function Highlights({ highlights, period, previousPeriod }: { highlights: FinancialHighlight[]; period: string; previousPeriod: string | null }) {
  const d = t().analysis.financials;
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <Eyebrow>
          {d.periodEnded} <span className="font-mono tabular-nums">{period}</span>
        </Eyebrow>
        {previousPeriod && (
          <span className="text-xs text-muted-foreground">
            {d.changeAgainst} <span className="font-mono tabular-nums">{previousPeriod}</span>
          </span>
        )}
      </div>
      <dl className="reveal-stagger grid grid-cols-2 gap-3 lg:grid-cols-4">
        {highlights.map((highlight) => (
          <HighlightTile key={highlight.label} highlight={highlight} />
        ))}
      </dl>
    </div>
  );
}

function HighlightTile({ highlight: { label, value, change, isLoss } }: { highlight: FinancialHighlight }) {
  return (
    <div className="min-w-0 rounded-xl border border-border bg-card p-4">
      <dt>
        <Eyebrow className="truncate">{label}</Eyebrow>
      </dt>
      <dd className={cn("mt-1.5 break-words font-mono text-lg font-medium tabular-nums sm:text-3xl", isLoss && "text-score-bad")}>{value}</dd>
      <dd className={cn("mt-1 font-mono text-sm tabular-nums", change ? cn(gainColor(change.value), gainMotion(change.value)) : "text-muted-foreground")}>
        {change ? change.text : t().analysis.financials.noPriorYear}
      </dd>
    </div>
  );
}

/** A ratio from the feed with its unit, or null when it has no digit in it ("-%", "N/A", "null"). */
function ratioText(value: string | number | null | undefined, unit = ""): string | null {
  const text = String(value ?? "").trim();
  if (!/\d/.test(text)) return null;
  return text.includes(unit) ? text : `${text}${unit}`;
}

const percentText = (value: number | null) => (value === null ? null : `${value.toFixed(1)}%`);

/** The scraped ROCE, unless the scraped return on net worth is far from the full year's: then both cover a part year. */
function fullYearRoce(valuation: Record<string, string> | undefined, returnOnNetWorth: number | null) {
  const scraped = parseGainValue(valuation?.return_on_net_worth_ronw);
  const coversPartYear = scraped !== null && returnOnNetWorth !== null && Math.abs(scraped - returnOnNetWorth) > 3;
  return coversPartYear ? null : ratioText(valuation?.roce);
}

/**
 * Ratios as a small mono list, worked out from the full years in the reports where they can be,
 * else as the source or the analysis gives them. Missing ones are left out, and so is the analysis's own
 * growth rate when the page shows two or more periods that do not support one.
 */
export function RatioList({ fundamentals, reports, valuation }: { fundamentals: Fundamentals; reports: FinancialReport[]; valuation?: Record<string, string> }) {
  const d = t().analysis.financials;
  const { financial_ratios: stated, revenue_details: statedRevenue } = fundamentals;
  const returns = returnsOnNetWorth(reports);
  const debt = debtToEquity(reports, valuation?.debt_to_equity_ratio, fundamentals.assets_and_liabilities?.debt_to_equity_ratio);
  const growth = revenueCagr(reports);
  const statedGrowth = reports.length < 2 ? ratioText(statedRevenue?.revenue_cagr || null, "%") : null;
  const ratios = [
    { label: d.returnOnEquity, value: percentText(returns.onAverage) ?? ratioText(valuation?.roe, "%") ?? ratioText(stated?.return_on_equity, "%") },
    { label: d.debtToEquity, value: ratioText(debt?.toFixed(2)) },
    { label: d.currentRatio, value: ratioText(stated?.current_ratio) },
    { label: d.revenueCagr, value: percentText(growth) ?? statedGrowth },
    { label: "ROCE", value: fullYearRoce(valuation, returns.onClosing) },
    { label: d.returnOnNetWorth, value: percentText(returns.onClosing) ?? ratioText(valuation?.return_on_net_worth_ronw, "%") },
    { label: d.navPerShare, value: ratioText(valuation?.net_asset_value_nav) },
    { label: d.priceToBook, value: ratioText(valuation?.price_to_book_value) },
  ].filter((ratio) => ratio.value);
  if (ratios.length === 0) return null;

  return (
    <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
      {ratios.map(({ label, value }) => (
        <div key={label} className="min-w-0">
          <dt>
            <Eyebrow>{label}</Eyebrow>
          </dt>
          <dd className="mt-0.5 break-words font-mono text-base font-medium tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
