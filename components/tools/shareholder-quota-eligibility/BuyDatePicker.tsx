"use client";

import { useEffect, useRef, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { useLocale, useT } from "@/lib/i18n/client";
import { LANG_TAG } from "@/lib/i18n/locales";
import { addDays, addMonths, monthWeeks } from "@/lib/ipo/tools/shareholder-quota-eligibility";
import { cn } from "@/lib/utils";

const MONDAY = "2024-01-01";
const utc = (iso: string) => new Date(`${iso}T00:00:00Z`);

/**
 * The buy-date field: a button that opens a month calendar marking what decides eligibility. The last day to buy is
 * marigold, the record date carries an ink dot, today is outlined, and days after the last day to buy are tinted red.
 * Arrow keys move a day or a week, Page Up and Down a month, Home and End the week's ends, Enter picks, Escape closes;
 * focus goes back to the button either way. Days after today can be looked at but not picked.
 */
export function BuyDatePicker({ id, labelId, describedBy, value, onChange, today, lastBuy, record }: {
  id: string;
  labelId: string;
  describedBy: string;
  value: string;
  onChange: (iso: string) => void;
  today: string;
  lastBuy: string[];
  record: string[];
}) {
  const d = useT().toolShareholderQuotaEligibility.check.picker;
  const tag = LANG_TAG[useLocale()];
  const [open, setOpen] = useState(false);
  const deadlines = [...lastBuy].sort();
  // The first deadline on or before today is where a holder looks first; else today.
  const start = value || deadlines.find((day) => day <= today) || today;
  const [focus, setFocus] = useState(start);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  // Set when opening or moving by key, so the month buttons keep focus when clicked.
  const moveFocus = useRef(false);
  const cutoff = deadlines.at(-1) ?? null;

  const long = (iso: string) => new Intl.DateTimeFormat(tag, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(utc(iso));
  const monthTitle = new Intl.DateTimeFormat(tag, { month: "long", year: "numeric", timeZone: "UTC" }).format(utc(focus));
  const weekdays = Array.from({ length: 7 }, (_, i) => {
    const day = utc(addDays(MONDAY, i));
    return { short: new Intl.DateTimeFormat(tag, { weekday: "narrow", timeZone: "UTC" }).format(day), full: new Intl.DateTimeFormat(tag, { weekday: "long", timeZone: "UTC" }).format(day) };
  });

  const close = () => {
    setOpen(false);
    trigger.current?.focus();
  };

  // Focus the active day when the panel opens or a key moves it.
  useEffect(() => {
    if (!open || !moveFocus.current) return;
    moveFocus.current = false;
    panel.current?.querySelector<HTMLButtonElement>(`[data-day="${focus}"]`)?.focus();
  }, [open, focus]);

  // A click outside closes it without moving focus.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!panel.current?.contains(event.target as Node) && !trigger.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const pick = (iso: string) => {
    if (iso > today) return;
    onChange(iso);
    close();
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    const weekday = (utc(focus).getUTCDay() + 6) % 7;
    const moves: Record<string, () => string> = {
      ArrowLeft: () => addDays(focus, -1),
      ArrowRight: () => addDays(focus, 1),
      ArrowUp: () => addDays(focus, -7),
      ArrowDown: () => addDays(focus, 7),
      PageUp: () => addMonths(focus, -1),
      PageDown: () => addMonths(focus, 1),
      Home: () => addDays(focus, -weekday),
      End: () => addDays(focus, 6 - weekday),
    };
    if (event.key === "Escape") {
      event.preventDefault();
      close();
    } else if (moves[event.key]) {
      event.preventDefault();
      moveFocus.current = true;
      setFocus(moves[event.key]());
    }
  };

  const toggle = () => {
    if (!open) {
      setFocus(start);
      moveFocus.current = true;
    }
    setOpen(!open);
  };

  return (
    <div className="relative">
      <button
        ref={trigger}
        id={id}
        type="button"
        onClick={toggle}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-labelledby={`${labelId} ${id}`}
        aria-describedby={describedBy}
        className="press mt-1.5 flex h-11 w-full items-center justify-between gap-3 rounded-lg border border-input bg-card px-3 text-left text-base text-foreground outline-none hover:border-primary/40 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
      >
        {value ? <span className="font-mono tabular-nums">{long(value)}</span> : <span className="text-muted-foreground">{d.pick}</span>}
        <CalendarDays aria-hidden className="size-[18px] shrink-0 text-primary" strokeWidth={2} />
      </button>

      {open && (
        <div
          ref={panel}
          role="dialog"
          aria-label={monthTitle}
          onKeyDown={onKeyDown}
          className="absolute top-full z-10 mt-2 w-max rounded-xl border border-border bg-popover p-2 shadow-[0_8px_24px_rgb(15_59_46/0.12)] max-sm:left-1/2 max-sm:-translate-x-1/2 sm:left-0 sm:p-3"
        >
          <div className="flex items-center justify-between gap-2">
            <button type="button" onClick={() => setFocus(addMonths(focus, -1))} aria-label={d.prev} className="press grid size-11 place-items-center rounded-full text-foreground hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring">
              <ChevronLeft aria-hidden className="size-[18px]" strokeWidth={2} />
            </button>
            <p aria-live="polite" className="font-display text-base font-bold text-foreground">{monthTitle}</p>
            <button type="button" onClick={() => setFocus(addMonths(focus, 1))} aria-label={d.next} className="press grid size-11 place-items-center rounded-full text-foreground hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring">
              <ChevronRight aria-hidden className="size-[18px]" strokeWidth={2} />
            </button>
          </div>

          <table role="grid" aria-label={monthTitle} className="mt-1 border-collapse">
            <thead>
              <tr>
                {weekdays.map((day) => (
                  <th key={day.full} scope="col" abbr={day.full} className="size-11 text-xs font-medium text-muted-foreground sm:size-10">{day.short}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {monthWeeks(focus).map((week, w) => (
                <tr key={w}>
                  {week.map((iso, i) => (
                    <td key={iso ?? `e${i}`} className="p-0 text-center">
                      {iso && <Day iso={iso} focus={focus} value={value} today={today} lastBuy={lastBuy} record={record} cutoff={cutoff} label={long(iso)} words={d} onPick={pick} />}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-border px-1 pt-2 text-xs text-muted-foreground">
            <span className="flex flex-wrap gap-x-3 gap-y-1">
              {lastBuy.length > 0 && <span className="inline-flex items-center gap-1.5"><span aria-hidden className="size-2.5 rounded-full bg-brand-accent" />{d.keyLastBuy}</span>}
              {record.length > 0 && <span className="inline-flex items-center gap-1.5"><span aria-hidden className="size-1.5 rounded-full bg-primary" />{d.keyRecord}</span>}
            </span>
            {value && (
              <button type="button" onClick={() => { onChange(""); close(); }} className="min-h-11 font-medium text-primary underline-offset-4 hover:underline">
                {d.clear}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/** One day: its look and its spoken label come from the same marks. */
function Day({ iso, focus, value, today, lastBuy, record, cutoff, label, words, onPick }: {
  iso: string;
  focus: string;
  value: string;
  today: string;
  lastBuy: string[];
  record: string[];
  cutoff: string | null;
  label: string;
  words: { lastBuy: string; record: string; today: string; late: string; future: string };
  onPick: (iso: string) => void;
}) {
  const selected = iso === value;
  const isLastBuy = lastBuy.includes(iso);
  const isRecord = record.includes(iso);
  const isToday = iso === today;
  const future = iso > today;
  const late = !future && cutoff !== null && iso > cutoff;
  const marks = [isLastBuy && words.lastBuy, isRecord && words.record, isToday && words.today, late && words.late, future && words.future].filter(Boolean);

  return (
    <button
      type="button"
      data-day={iso}
      tabIndex={iso === focus ? 0 : -1}
      onClick={() => onPick(iso)}
      aria-label={[label, ...marks].join(", ")}
      aria-pressed={selected}
      aria-disabled={future || undefined}
      className={cn(
        "relative grid size-11 place-items-center rounded-full font-mono text-sm tabular-nums outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-ring sm:size-10",
        selected ? "bg-primary font-medium text-primary-foreground"
          : isLastBuy ? "bg-brand-accent font-medium text-foreground"
          : late ? "bg-score-bad/10 text-score-bad hover:bg-score-bad/15"
          : future ? "cursor-not-allowed text-muted-foreground/45"
          : "text-foreground hover:bg-secondary",
        isToday && !selected && "ring-1 ring-inset ring-primary"
      )}
    >
      {Number(iso.slice(8))}
      {isRecord && <span aria-hidden className={cn("absolute bottom-1 size-1 rounded-full", selected ? "bg-primary-foreground" : "bg-primary")} />}
    </button>
  );
}
