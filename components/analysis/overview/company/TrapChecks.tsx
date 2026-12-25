import { Check, TriangleAlert } from "lucide-react";
import type { IpoComprehensiveAnalysis } from "@/types/ipo-comprehensive-analysis";
import type { Ipo } from "@/types/ipo";
import { fill } from "@/lib/i18n/locales";
import { t } from "@/lib/i18n/server";
import { getAnalysisBySlug } from "@/lib/queries/ipos";
import { getTrapChecks, type TrapCheck } from "@/lib/ipo/company/trap-checks";
import { formatCrores } from "@/components/analysis/sections/financials/financial-figures";
import { cn } from "@/lib/utils";

type Row = { id: string; status: "flag" | "clear"; title: string; finding: string };

/** What each check on the company found. Checks with nothing to go on are left out. */
export async function checkRowsOf(analysis: IpoComprehensiveAnalysis, ipo: Ipo): Promise<Row[]> {
  const d = t().analysis.trapChecks;
  // The checks match English words, so they read the untranslated documents.
  const english = await getAnalysisBySlug(ipo.slug ?? "", "en");
  const fromFigures = english ? getTrapChecks(english.ipo, english.ipos_analysis) : [];
  return [
    ...fromFigures.map((check) => ({ id: check.id, status: check.status, title: d.titles[check.id], finding: fill(d.findings[check.finding], figuresOf(check)) })),
    ...(analysis.trap_checks ?? []).flatMap(({ id, status, finding }) =>
      (status === "flag" || status === "clear") && finding && d.titles[id] ? [{ id, status, title: d.titles[id], finding }] : []
    ),
  ];
}

/** "Before you hold it": the checks on the company, flags first. */
export async function TrapChecks({ analysis, ipo }: { analysis: IpoComprehensiveAnalysis; ipo: Ipo }) {
  const d = t().analysis.trapChecks;
  const rows = await checkRowsOf(analysis, ipo);
  if (rows.length === 0) return null;

  const flagsFirst = [...rows.filter((row) => row.status === "flag"), ...rows.filter((row) => row.status === "clear")];
  return (
    <section aria-labelledby="trap-checks-title" className="rounded-[18px] border border-border bg-card p-5 sm:p-8">
      <h2 id="trap-checks-title" className="font-display text-2xl font-bold tracking-[-0.02em] text-balance sm:text-3xl">{d.title}</h2>
      <p className="mt-2 max-w-[65ch] text-pretty text-muted-foreground">{d.scope}</p>
      <ul className="mt-5 grid grid-cols-1 gap-x-10 md:grid-cols-2">
        {flagsFirst.map((row) => (
          <CheckRow key={row.id} row={row} />
        ))}
      </ul>
    </section>
  );
}

function CheckRow({ row }: { row: Row }) {
  const words = t().analysis.trapChecks.status;
  const isFlag = row.status === "flag";
  const Icon = isFlag ? TriangleAlert : Check;
  return (
    <li className="flex items-start gap-3 border-t border-border py-4 text-sm">
      <Icon aria-hidden className={cn("mt-0.5 size-4 shrink-0", isFlag ? "text-score-mid" : "text-score-good")} strokeWidth={2} />
      <div className="min-w-0 flex-1">
        <h3 className="font-sans font-medium">{row.title}</h3>
        <p className="mt-0.5 text-pretty text-muted-foreground">{row.finding}</p>
      </div>
      <span className={cn("shrink-0 text-xs font-medium", isFlag ? "text-score-mid" : "text-score-good")}>{words[row.status]}</span>
    </li>
  );
}

/** A check's figures as text: percents whole, profits and amounts in crores, years as FY26. */
function figuresOf({ values }: TrapCheck): Record<string, string> {
  const { percent, times, ratio, year, ...amounts } = values;
  return {
    ...Object.fromEntries(Object.entries(amounts).map(([key, crores]) => [key, formatCrores(crores)])),
    ...(percent !== undefined && { percent: String(Math.round(percent)) }),
    ...(times !== undefined && { times: times.toFixed(1) }),
    ...(ratio !== undefined && { ratio: ratio.toFixed(2) }),
    ...(year !== undefined && { year: `FY${String(year).slice(2)}` }),
  };
}
