"use client";

import { useState, type ReactNode } from "react";
import { Minus, Plus } from "lucide-react";
import { CopyLinkButton } from "@/components/ui/CopyLinkButton";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { useLocale, useT } from "@/lib/i18n/client";
import { useBrowserValue } from "@/lib/hooks/useBrowserValue";
import { fill, localePath } from "@/lib/i18n/locales";
import { formatIstTimestamp, formatRupees } from "@/lib/ipo/format";
import { parseFields, PROFIT_RULES, profitOf, type ProfitFields, type ProfitRow, type ProfitStage } from "@/lib/ipo/tools/ipo-profit-calculator";
import { SITE_URL } from "@/lib/seo/share";
import { TOOL_PATH } from "@/components/layout/nav-links";
import { TOOL_H2 } from "@/components/tools/styles";
import { Receipt } from "@/components/tools/ipo-profit-calculator/Receipt";

const MAX_LOTS = 100;
const STAGES: ProfitStage[] = ["closed", "live", "listed"];
const LABEL = "text-xs font-medium uppercase tracking-[0.04em] text-muted-foreground";
const HINT = "mt-1.5 text-xs text-pretty text-muted-foreground";
const FIELD =
  "h-12 w-full rounded-lg border border-input bg-card px-3 font-mono text-base tabular-nums text-foreground outline-none transition-[border-color,box-shadow] focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive";

type Fields = ProfitFields & { slug: string | null };

const fromRow = (row: ProfitRow) => ({ slug: row.slug, issue: String(row.issue), lotShares: String(row.lotShares), lots: row.lots, sell: String(row.sell) });
const readSearch = () => window.location.search;

/** The starting inputs: the IPO and lots from a copied link (?ipo=<slug>&lots=<n>), else the first row. */
function startFields(rows: ProfitRow[], search: string | null): Fields {
  const params = new URLSearchParams(search ?? "");
  const row = rows.find((candidate) => candidate.slug && candidate.slug === params.get("ipo")) ?? rows[0];
  const lots = Number(params.get("lots"));
  return {
    ...(row ? fromRow(row) : { slug: null, issue: "", lotShares: "", lots: 1, sell: "" }),
    ...(Number.isInteger(lots) && lots >= 1 && lots <= MAX_LOTS && { lots }),
    longTerm: false, brokerage: "0", dp: String(PROFIT_RULES.dpCharge), exempt: false, otherIncome: "0",
  };
}

/** Where the IPO's own sell price came from, for the note under the receipt. */
function priceNote(row: ProfitRow, words: { listingNote: string; gmpNote: string }) {
  if (row.source === "listing") return fill(words.listingNote, { price: formatRupees(row.sell) });
  const date = formatIstTimestamp(row.gmpAt);
  if (row.gmp === null || !date) return null;
  return fill(words.gmpNote, { gmp: formatRupees(row.gmp), date });
}

/** Inputs on the left, the receipt on the right from lg. The server renders the first row, so the default result is in the HTML. */
export function ProfitCalculator({ rows }: { rows: ProfitRow[] }) {
  const { toolProfitCalculator: d } = useT();
  const f = d.form;
  const locale = useLocale();
  const search = useBrowserValue(readSearch);
  const [edited, setEdited] = useState<Fields | null>(null);
  const fields = edited ?? startFields(rows, search);
  const set = (change: Partial<Fields>) => setEdited({ ...fields, ...change });
  const row = rows.find((candidate) => candidate.slug && candidate.slug === fields.slug) ?? null;

  const { invalid, sell, input } = parseFields(fields);
  const result = input && profitOf(input);
  const sellFromIpo = row !== null && sell === row.sell;

  const pick = (slug: string) => {
    const next = rows.find((candidate) => candidate.slug === slug);
    set(next ? fromRow(next) : { slug: null });
  };
  const shareUrl = `${SITE_URL}${localePath(locale, TOOL_PATH.profitCalculator)}${row?.slug ? `?ipo=${encodeURIComponent(row.slug)}&lots=${fields.lots}` : ""}`;

  return (
    <section aria-labelledby="calc-title">
      <h2 id="calc-title" className={TOOL_H2}>
        {row ? fill(d.calcTitle, { name: row.name }) : d.calcTitleManual}
      </h2>

      <div className="mt-5 grid items-start gap-5 lg:grid-cols-2 lg:gap-6">
        <form aria-label={f.label} onSubmit={(event) => event.preventDefault()} className="rounded-[18px] border border-border bg-card p-5">
          <label htmlFor="pc-ipo" className={LABEL}>{f.ipo}</label>
          <select
            id="pc-ipo"
            value={fields.slug ?? ""}
            onChange={(event) => pick(event.target.value)}
            className="mt-2 h-12 w-full rounded-lg border border-input bg-card px-3 text-base text-foreground outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
          >
            {STAGES.map((stage) => {
              const inStage = rows.filter((candidate) => candidate.stage === stage && candidate.slug);
              return inStage.length > 0 && (
                <optgroup key={stage} label={f.groups[stage]}>
                  {inStage.map((candidate) => <option key={candidate.slug} value={candidate.slug!}>{candidate.name}</option>)}
                </optgroup>
              );
            })}
            <option value="">{f.manual}</option>
          </select>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <NumberField id="pc-issue" label={f.issue} rupee value={fields.issue} invalid={invalid.issue} error={f.invalid} onChange={(issue) => set({ issue, slug: null })} />
            <NumberField id="pc-shares" label={f.lotShares} value={fields.lotShares} invalid={invalid.lotShares} error={f.invalid} numeric onChange={(lotShares) => set({ lotShares, slug: null })} />
          </div>

          <div id="pc-lots" className={`mt-5 ${LABEL}`}>{f.lots}</div>
          <div role="group" aria-labelledby="pc-lots" className="mt-2 flex items-center gap-3">
            <StepButton label={f.oneFewer} disabled={fields.lots <= 1} onClick={() => set({ lots: fields.lots - 1 })}><Minus className="size-4" strokeWidth={2.25} /></StepButton>
            <output aria-live="polite" className="min-w-10 text-center font-mono text-2xl font-medium tabular-nums text-foreground">{fields.lots}</output>
            <StepButton label={f.oneMore} disabled={fields.lots >= MAX_LOTS} onClick={() => set({ lots: fields.lots + 1 })}><Plus className="size-4" strokeWidth={2.25} /></StepButton>
          </div>

          <div className="mt-5">
            <NumberField id="pc-sell" label={f.sell} rupee value={fields.sell} invalid={invalid.sell} error={f.invalid} onChange={(sell) => set({ sell })}
              hint={sellFromIpo ? (row.source === "listing" ? f.sellListing : f.sellGmp) : undefined} />
          </div>

          <details className="mt-5 border-t border-border pt-4">
            <summary className="flex min-h-11 cursor-pointer items-center text-sm font-medium text-foreground">{f.more}</summary>
            <div className={`mt-3 ${LABEL}`}>{f.holding}</div>
            <SegmentedControl
              label={f.holding}
              options={[{ value: "short", label: f.short }, { value: "long", label: f.long }]}
              value={fields.longTerm ? "long" : "short"}
              onChange={(value) => set({ longTerm: value === "long" })}
              className="mt-2 [&>button]:min-h-11 [&>button]:flex-1"
            />
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <NumberField id="pc-brokerage" label={f.brokerage} rupee value={fields.brokerage} invalid={invalid.brokerage} error={f.invalid} onChange={(brokerage) => set({ brokerage })} />
              <NumberField id="pc-dp" label={f.dp} rupee value={fields.dp} invalid={invalid.dp} error={f.invalid} hint={f.dpHint} onChange={(dp) => set({ dp })} />
            </div>
            <label className="mt-5 flex cursor-pointer items-start gap-3">
              <input type="checkbox" checked={fields.exempt} onChange={(event) => set({ exempt: event.target.checked })} className="mt-0.5 size-5 shrink-0 cursor-pointer accent-primary" />
              <span>
                <span className="block text-sm font-medium text-foreground">{f.exempt}</span>
                <span className="mt-0.5 block text-xs text-pretty text-muted-foreground">{fill(f.exemptHint, { limit: formatRupees(PROFIT_RULES.basicExemption) })}</span>
              </span>
            </label>
            {fields.exempt && (
              <div className="mt-4">
                <NumberField id="pc-income" label={f.otherIncome} rupee numeric value={fields.otherIncome} invalid={invalid.otherIncome} error={f.invalid} onChange={(otherIncome) => set({ otherIncome })} />
              </div>
            )}
          </details>
        </form>

        <div aria-live="polite" className="rounded-[18px] border border-border bg-card p-5 lg:sticky lg:top-24">
          <Receipt result={result} lots={fields.lots} longTerm={fields.longTerm} note={sellFromIpo ? priceNote(row, d.receipt) : null} />
          <CopyLinkButton
            url={shareUrl}
            className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-medium text-foreground press hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          />
        </div>
      </div>
    </section>
  );
}

function NumberField({ id, label, value, onChange, invalid, error, hint, rupee, numeric }: {
  id: string; label: string; value: string; onChange: (value: string) => void; invalid: boolean; error: string; hint?: string; rupee?: boolean; numeric?: boolean;
}) {
  const [touched, setTouched] = useState(false);
  const showError = touched && invalid;
  const described = [hint && `${id}-hint`, showError && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div>
      <label htmlFor={id} className={LABEL}>{label}</label>
      <div className="relative mt-2">
        {rupee && <span aria-hidden className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-muted-foreground">₹</span>}
        <input
          id={id}
          inputMode={numeric ? "numeric" : "decimal"}
          autoComplete="off"
          value={value}
          onChange={(event) => onChange(event.target.value.replace(numeric ? /[^\d,]/g : /[^\d.,]/g, ""))}
          onBlur={() => setTouched(true)}
          aria-invalid={showError || undefined}
          aria-describedby={described}
          className={`${FIELD} ${rupee ? "pl-8" : ""}`}
        />
      </div>
      {hint && <p id={`${id}-hint`} className={HINT}>{hint}</p>}
      {showError && <p id={`${id}-error`} className="mt-1.5 text-xs text-destructive">{error}</p>}
    </div>
  );
}

function StepButton({ label, disabled, onClick, children }: { label: string; disabled: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-11 place-items-center rounded-full border border-border bg-card text-foreground press hover:bg-secondary disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      {children}
    </button>
  );
}
