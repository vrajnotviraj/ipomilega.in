import type { ReactNode } from "react";
import { TOOL_PATH } from "@/components/layout/nav-links";
import { ProgressLink } from "@/components/progress/ProgressLink";
import { ToolFaq } from "@/components/tools/ToolFaq";
import { fill } from "@/lib/i18n/locales";
import { t } from "@/lib/i18n/server";
import { APPLY_FROM } from "@/lib/ipo/listing-call/bid-call";
import { stepOf } from "@/components/ipos/model/query";
import type { Row, Stage } from "@/components/ipos/model/types";

const MAX_NAMES = 10;

/** Questions on the list, answered with today's IPOs where the answer changes, each with a link to go further. */
export function ListQuestions({ rows }: { rows: Row[] }) {
  const { ipos: { questions: w }, tools: { cards } } = t();
  const rowsAt = (stage: Stage) => rows.filter((row) => row.stage === stage).slice(0, MAX_NAMES);
  const linkTo = (tool: "planner" | "lotCalculator" | "allotmentStatus") => <TextLink href={TOOL_PATH[tool]}>{cards[tool].name}</TextLink>;

  return (
    <ToolFaq
      id="ipos-questions"
      title={w.title}
      items={[
        { q: w.open.q, a: <DatedNames rows={rowsAt("Open")} step="Close" dated={w.closes} none={w.open.none} /> },
        { q: w.next.q, a: <DatedNames rows={rowsAt("Upcoming")} step="Open" dated={w.opens} none={w.next.none} /> },
        { q: w.call.q, a: fill(w.call.a, { times: APPLY_FROM }) },
        { q: w.score.q, a: w.score.a },
        { q: w.money.q, a: <>{w.money.a} {linkTo("lotCalculator")}, {linkTo("planner")}</> },
        { q: w.allotment.q, a: <>{w.allotment.a} {linkTo("allotmentStatus")}</> },
        { q: w.updated.q, a: w.updated.a },
      ]}
    />
  );
}

/** "Asha Steel (closes 26 Dec), Bela Foods (closes 27 Dec)", each linked to its analysis. */
function DatedNames({ rows, step, dated, none }: { rows: Row[]; step: "Open" | "Close"; dated: string; none: string }) {
  if (rows.length === 0) return none;
  return rows.map((row, index) => (
    <span key={row.id}>
      {index > 0 && ", "}
      {row.slug ? <TextLink href={`/analysis/${row.slug}`}>{`${row.name} IPO`}</TextLink> : `${row.name} IPO`} ({fill(dated, { date: stepOf(row, step)?.date ?? "" })})
    </span>
  ));
}

const TextLink = ({ href, children }: { href: string; children: ReactNode }) => (
  <ProgressLink href={href} className="font-medium text-foreground underline underline-offset-4 hover:decoration-2">{children}</ProgressLink>
);
