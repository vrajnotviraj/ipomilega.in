"use client";

import { Minus, Plus } from "lucide-react";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { clampWhatIf, MAX_PANS, STAGES, WHAT_IF_DEFAULT, WHAT_IF_MAX, WHAT_IF_MIN, type CategoryKey, type ChanceIpo, type Query } from "@/lib/ipo/tools/ipo-allotment-chances";
import { formatTimes } from "@/lib/ipo/format";
import { useT } from "@/lib/i18n/client";
import { fill } from "@/lib/i18n/locales";

const stepper = "press grid size-11 place-items-center rounded-full border border-border bg-card text-foreground hover:bg-secondary disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

/** The IPO picker and the category. */
export function ChancesPicker({ ipos, q, categories, onIpo, onCategory }: {
  ipos: ChanceIpo[];
  q: Query;
  categories: CategoryKey[];
  onIpo: (slug: string) => void;
  onCategory: (category: CategoryKey) => void;
}) {
  const { ipo: words, toolAllotmentChances: d } = useT();
  return (
    <>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
        <div>
          <label htmlFor="chances-ipo" className="text-sm font-medium text-foreground">{d.form.ipo}</label>
          <select
            id="chances-ipo"
            value={q.slug ?? ""}
            onChange={(event) => onIpo(event.target.value)}
            className="mt-1.5 h-11 w-full rounded-lg border border-input bg-card px-3 text-base text-foreground outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
          >
            <option value="">{d.form.manual}</option>
            {STAGES.map((stage) => {
              const group = ipos.filter((item) => item.stage === stage);
              return group.length === 0 ? null : (
                <optgroup key={stage} label={d.form.groups[stage]}>
                  {group.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
                </optgroup>
              );
            })}
          </select>
        </div>
        <div>
          <span aria-hidden className="text-sm font-medium text-foreground">{d.form.category}</span>
          <SegmentedControl
            label={d.form.category}
            aria-describedby="chances-tiers"
            options={categories.map((key) => ({ value: key, label: words.categories[key] }))}
            value={q.category}
            onChange={onCategory}
            className="mt-1.5 [&>button]:min-h-9"
          />
        </div>
      </div>
      <p id="chances-tiers" className="mt-2 text-xs text-muted-foreground">{d.form.tiers}</p>
    </>
  );
}

/** More options: family PANs and the what-if closing figure. */
export function MoreOptions({ q, open, onToggle, whatIf, liveTimes, hasLive, update }: {
  q: Query;
  open: boolean;
  onToggle: (open: boolean) => void;
  whatIf: number | null;
  liveTimes: number | null;
  hasLive: boolean;
  update: (next: Partial<Query>) => void;
}) {
  const { ipo: words, toolAllotmentChances: d } = useT();
  const category = words.categories[q.category];
  return (
    <details open={open} onToggle={(event) => onToggle(event.currentTarget.open)} className="group mt-6 border-t border-border pt-4">
      <summary className="press inline-flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-full border border-border px-4 text-sm font-medium text-foreground hover:bg-secondary [&::-webkit-details-marker]:hidden">
        <Plus className="size-4 transition-transform group-open:rotate-45" strokeWidth={2} aria-hidden />
        {d.form.more}
      </summary>
      <div className="mt-4 grid gap-6 md:grid-cols-2">
        <div>
          <span id="chances-pans" className="text-sm font-medium text-foreground">{d.form.pans}</span>
          <div role="group" aria-labelledby="chances-pans" className="mt-2 flex items-center gap-3">
            <button type="button" className={stepper} disabled={q.pans <= 1} onClick={() => update({ pans: q.pans - 1 })} aria-label={d.form.fewer}>
              <Minus className="size-4" strokeWidth={2} />
            </button>
            <output aria-live="polite" className="w-8 text-center font-mono text-xl font-medium tabular-nums text-foreground">{q.pans}</output>
            <button type="button" className={stepper} disabled={q.pans >= MAX_PANS} onClick={() => update({ pans: q.pans + 1 })} aria-label={d.form.morePans}>
              <Plus className="size-4" strokeWidth={2} />
            </button>
          </div>
          <p className="mt-2 text-xs text-pretty text-muted-foreground">{d.form.samePan}</p>
        </div>
        <div>
          <div className="flex items-baseline justify-between gap-3">
            <label htmlFor="chances-what-if" className="text-sm font-medium text-foreground">{fill(d.form.whatIf, { category })}</label>
            <span className="font-mono text-sm font-medium tabular-nums text-foreground">{formatTimes(whatIf ?? liveTimes)}</span>
          </div>
          <input
            id="chances-what-if"
            type="range"
            min={WHAT_IF_MIN}
            max={WHAT_IF_MAX}
            step={1}
            value={clampWhatIf(whatIf ?? liveTimes ?? WHAT_IF_DEFAULT)}
            onChange={(event) => update({ whatIf: Number(event.target.value) })}
            className="mt-3 h-11 w-full cursor-pointer accent-primary"
          />
          {q.whatIf !== null && hasLive && (
            <button type="button" onClick={() => update({ whatIf: null })} className="underline-grow mt-1 min-h-11 text-sm font-medium text-primary">
              {d.form.reset}
            </button>
          )}
        </div>
      </div>
    </details>
  );
}
