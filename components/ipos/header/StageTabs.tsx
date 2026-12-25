import type { KeyboardEvent } from "react";
import { useT } from "@/lib/i18n/client";
import { STAGES, type Stage } from "@/components/ipos/model/types";

export const tabId = (stage: Stage) => `ipos-tab-${stage}`;
export const panelId = (stage: Stage) => `ipos-panel-${stage}`;

const ARROW_STEP: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1 };

/** A tab per stage with its number of IPOs. Arrow keys move between them. */
export function StageTabs({ value, countOf, onChange }: { value: Stage; countOf: (stage: Stage) => number; onChange: (stage: Stage) => void }) {
  const d = useT();
  const { upcoming, closed, listed } = d.common.status;
  const names: Record<Stage, string> = { Open: d.ipos.stages.open, Upcoming: upcoming, Closed: closed, Listed: listed };
  const moveWithArrows = (event: KeyboardEvent) => {
    const step = ARROW_STEP[event.key];
    if (!step) return;
    const next = STAGES[(STAGES.indexOf(value) + step + STAGES.length) % STAGES.length];
    onChange(next);
    document.getElementById(tabId(next))?.focus();
  };

  return (
    <div role="tablist" aria-label={d.ipos.stages.label} onKeyDown={moveWithArrows} className="mt-6 flex justify-between border-b border-border sm:justify-start sm:gap-8">
      {STAGES.map((stage) => (
        <button
          key={stage}
          type="button"
          role="tab"
          id={tabId(stage)}
          aria-controls={panelId(stage)}
          aria-selected={stage === value}
          tabIndex={stage === value ? 0 : -1}
          onClick={() => onChange(stage)}
          className="underline-grow flex flex-col-reverse items-start py-2.5 font-display text-[15px] font-bold tracking-[-0.015em] text-muted-foreground hover:text-foreground aria-selected:text-foreground sm:flex-row sm:items-baseline sm:gap-2 sm:text-xl"
        >
          {names[stage]}
          <span className="font-mono text-lg font-medium leading-tight tabular-nums sm:text-sm">{countOf(stage)}</span>
        </button>
      ))}
    </div>
  );
}
