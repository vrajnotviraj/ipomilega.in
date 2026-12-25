"use client";
import { Bar, BarChart, Cell, LabelList, ReferenceLine, ResponsiveContainer, XAxis, YAxis } from "recharts";
import type { FinancialReport } from "@/types/ipo";
import { periodLabel } from "@/components/analysis/sections/financials/financial-figures";
import { parseGainValue } from "@/lib/ipo/format";
import { useT } from "@/lib/i18n/client";

const FIGURE = { fontSize: 12, fontFamily: "var(--font-mono)" };

/** Whole crores from 100 up, so two labels fit side by side on a phone; one decimal below. */
const formatFigure = (value: number) => value.toLocaleString("en-IN", { maximumFractionDigits: Math.abs(value) >= 100 ? 0 : 1 });

type Period = { period: string; revenue: number | null; expense: number | null; profit: number | null };
type Series = { key: "revenue" | "expense" | "profit"; name: string; color: string };

/**
 * Revenue and expense per period, then profit after tax on its own scale, since beside revenue it is too small to compare.
 * A figure the source does not state has no bar, and expense is left out when no period states it.
 */
export default function FinancialBars({ reports }: { reports: FinancialReport[] }) {
  const d = useT().analysis.financials;
  const data = reports.map((report) => ({
    period: periodLabel(report.period_ended || ""),
    revenue: parseGainValue(report.revenue),
    expense: parseGainValue(report.expense),
    profit: parseGainValue(report.profit_after_tax),
  }));
  const revenue: Series = { key: "revenue", name: d.revenue, color: "var(--chart-1)" };
  const expense: Series = { key: "expense", name: d.expense, color: "var(--chart-5)" };
  const profit: Series = { key: "profit", name: d.profitAfterTax, color: "var(--score-good)" };

  return (
    <div className="flex h-[26rem] flex-col gap-5">
      <BarPanel data={data} series={data.some((row) => row.expense !== null) ? [revenue, expense] : [revenue]} />
      <BarPanel data={data} series={[profit]} />
    </div>
  );
}

/** One chart under the names of its series, with every bar's figure printed on it. A bar below zero is loss red. */
function BarPanel({ data, series }: { data: Period[]; series: Series[] }) {
  const hasLoss = data.some((row) => series.some(({ key }) => (row[key] ?? 0) < 0));
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-wrap gap-x-4 text-sm font-medium">
        {series.map(({ key, name, color }) => (
          <span key={key} className="inline-flex items-center gap-2">
            <span aria-hidden className="size-2 shrink-0 rounded-full" style={{ backgroundColor: color }} />
            {name}
          </span>
        ))}
      </div>
      <div className="min-h-0 flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 0, right: 0, left: 0, bottom: 0 }} barGap={4}>
            <XAxis dataKey="period" interval={0} tick={{ ...FIGURE, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} />
            <YAxis hide domain={[(min: number) => Math.min(0, min), (max: number) => Math.max(0, max)]} padding={{ top: 24, bottom: hasLoss ? 24 : 0 }} />
            <ReferenceLine y={0} stroke="var(--border)" />
            {series.map(({ key, color }) => (
              <Bar key={key} dataKey={key} fill={color} maxBarSize={56} radius={[4, 4, 0, 0]} isAnimationActive={false}>
                {data.map((row, i) => (
                  <Cell key={i} fill={(row[key] ?? 0) < 0 ? "var(--score-bad)" : color} />
                ))}
                <LabelList dataKey={key} position="top" formatter={(value) => (typeof value === "number" ? formatFigure(value) : "")} style={{ ...FIGURE, fill: "var(--foreground)" }} />
              </Bar>
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
