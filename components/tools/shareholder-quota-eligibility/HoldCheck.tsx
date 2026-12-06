"use client";

import { useId, useState } from "react";
import { useT } from "@/lib/i18n/client";
import { fill } from "@/lib/i18n/locales";
import { formatIpoDate } from "@/lib/ipo/format";
import { answerFor, buyDateMatters, type Entry, type Holding } from "@/lib/ipo/tools/shareholder-quota-eligibility";
import { BuyDatePicker } from "@/components/tools/shareholder-quota-eligibility/BuyDatePicker";

type CheckEntry = Pick<Entry, "id" | "name" | "status" | "lastBuyDate" | "closeDate" | "recordDate">;

const HOLDINGS: Holding[] = ["yes", "no", "unsure"];
const todayInIndia = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

/** One question for a parent, "Do you hold it?", and the answer for each of its open IPOs. Nothing is picked at first. */
export function HoldCheck({ parent, entries }: { parent: string; entries: CheckEntry[] }) {
  const d = useT().toolShareholderQuotaEligibility.check;
  const [holding, setHolding] = useState<Holding | null>(null);
  const [boughtOn, setBoughtOn] = useState("");
  const id = useId();
  const today = todayInIndia();
  // A trade date in the future reads as unknown.
  const bought = boughtOn && boughtOn <= today ? boughtOn : null;
  // With no last day to buy yet (DRHP filed, announced) a holder qualifies whenever they bought, so skip the question.
  const askDate = buyDateMatters(entries);
  const days = (key: "lastBuyDate" | "recordDate") => entries.flatMap((entry) => (entry[key] ? [entry[key]!.slice(0, 10)] : []));

  return (
    <div className="mt-4 rounded-lg bg-secondary p-4">
      <p id={`${id}-q`} className="font-display text-base font-bold text-foreground">{fill(d.question, { parent })}</p>
      <div role="group" aria-labelledby={`${id}-q`} className="mt-3 flex flex-wrap gap-2">
        {HOLDINGS.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={holding === option}
            onClick={() => setHolding(option)}
            className="press min-h-11 rounded-full border border-border bg-card px-5 text-sm font-medium text-foreground hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
          >
            {d[option]}
          </button>
        ))}
      </div>

      {holding === "yes" && askDate && (
        <div className="mt-4 max-w-xs">
          <span id={`${id}-label`} className="block text-sm font-medium text-foreground">{d.bought}</span>
          <BuyDatePicker
            id={`${id}-date`}
            labelId={`${id}-label`}
            describedBy={`${id}-hint`}
            value={boughtOn}
            onChange={setBoughtOn}
            today={today}
            lastBuy={days("lastBuyDate")}
            record={days("recordDate")}
          />
          <p id={`${id}-hint`} className="mt-1 text-xs text-pretty text-muted-foreground">{d.boughtHint}</p>
        </div>
      )}

      <div aria-live="polite">
        {holding && (
          <ul className="mt-4 grid gap-3">
            {entries.map((entry) => {
              const answer = answerFor(entry, holding, bought);
              const text = fill(d.answers[answer], {
                parent,
                date: formatIpoDate(entry.lastBuyDate) ?? "",
                close: formatIpoDate(entry.closeDate) ?? "",
              });
              const good = answer === "qualify" || answer === "keepHolding";
              return (
                <li key={entry.id} className={good ? "border-l-2 border-score-good pl-3" : "border-l-2 border-border pl-3"}>
                  {entries.length > 1 && <p className="text-xs font-medium text-muted-foreground">{entry.name}</p>}
                  <p className="text-pretty text-foreground">{text}</p>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
