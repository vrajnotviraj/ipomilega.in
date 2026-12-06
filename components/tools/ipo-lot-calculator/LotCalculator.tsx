"use client";

import { useState } from "react";
import { ProgressLink } from "@/components/progress/ProgressLink";
import { TOOL_PATH } from "@/components/layout/nav-links";
import { useT } from "@/lib/i18n/client";
import { useBrowserValue } from "@/lib/hooks/useBrowserValue";
import { fill, plural } from "@/lib/i18n/locales";
import { formatRupees } from "@/lib/ipo/format";
import { costOf, DEFAULT_AMOUNT, lotsFor, type LotIpo } from "@/lib/ipo/tools/ipo-lot-calculator";
import { Ladder } from "@/components/tools/ipo-lot-calculator/Ladder";

const MAX_AMOUNT = 100000000; // ₹10 crore
const STORE_KEY = "ipomilega.lot-amount";

const LABEL = "text-xs font-medium uppercase tracking-[0.04em] text-muted-foreground";
const FIELD = "h-12 w-full rounded-lg border border-input bg-card text-foreground outline-none transition-[border-color,box-shadow] focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30";
const LINK = "inline-flex min-h-11 items-center font-medium text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground";

/** "1,00,000" to 100000, capped at ₹10 crore. */
const rupeesFrom = (text: string) => Math.min(MAX_AMOUNT, Number(text.replace(/\D/g, "")) || 0);

/** Writes the choice into the address bar so it can be shared; the canonical stays the bare tool URL. */
function syncUrl(slug: string | null, amount: number) {
  const query = new URLSearchParams({ ...(slug && { ipo: slug }), amount: String(amount) });
  window.history.replaceState(window.history.state, "", `${location.pathname}?${query}`);
}

const readSearch = () => window.location.search;

/** The amount saved on this device, or null (also in private mode, where storage throws). */
function readSavedAmount() {
  try {
    return localStorage.getItem(STORE_KEY);
  } catch {
    return null;
  }
}

/** The amount and the IPO, then the lots that buys and the category ladder. In the browser, ?ipo= and ?amount= (else the saved amount) replace the server's default. */
export function LotCalculator({ ipos, initial }: { ipos: LotIpo[]; initial: number }) {
  const d = useT().toolLotCalculator;
  const search = useBrowserValue(readSearch);
  const saved = useBrowserValue(readSavedAmount);
  const [edited, setEdited] = useState<{ amount: number; index: number } | null>(null);
  const [text, setText] = useState<string | null>(null);

  const params = new URLSearchParams(search ?? "");
  const linked = ipos.findIndex((ipo) => ipo.slug && ipo.slug === params.get("ipo"));
  const { amount, index } = edited ?? {
    amount: rupeesFrom(params.get("amount") ?? saved ?? "") || DEFAULT_AMOUNT,
    index: linked >= 0 ? linked : initial,
  };
  const ipo = ipos[index];

  const update = (nextAmount: number, nextIndex: number) => {
    setEdited({ amount: nextAmount, index: nextIndex });
    syncUrl(ipos[nextIndex].slug, nextAmount);
    try {
      localStorage.setItem(STORE_KEY, String(nextAmount));
    } catch {}
  };

  const options = (open: boolean) => ipos.map((item, i) => item.open === open && <option key={i} value={i}>{item.name}</option>).filter(Boolean);
  const open = options(true);
  const upcoming = options(false);

  return (
    <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)] lg:items-start lg:gap-10">
      <form aria-label={d.hero.title} onSubmit={(event) => event.preventDefault()} className="rounded-[18px] border border-border bg-card p-5">
        <label htmlFor="lot-amount" className={LABEL}>{d.form.amount}</label>
        <div className="relative mt-2">
          <span aria-hidden className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-muted-foreground">₹</span>
          <input
            id="lot-amount"
            inputMode="numeric"
            autoComplete="off"
            value={text ?? amount.toLocaleString("en-IN")}
            onChange={(event) => {
              setText(event.target.value.replace(/[^\d,]/g, ""));
              update(rupeesFrom(event.target.value), index);
            }}
            onBlur={() => setText(null)}
            aria-describedby="lot-amount-hint"
            className={`${FIELD} pl-8 pr-3 font-mono text-lg tabular-nums`}
          />
        </div>
        <p id="lot-amount-hint" className="mt-1.5 text-xs text-muted-foreground">{d.form.amountHint}</p>

        <label htmlFor="lot-ipo" className={`mt-6 block ${LABEL}`}>{d.form.ipo}</label>
        <select id="lot-ipo" value={index} onChange={(event) => update(amount, Number(event.target.value))} className={`${FIELD} mt-2 px-3 text-base`}>
          {open.length > 0 && <optgroup label={d.form.open}>{open}</optgroup>}
          {upcoming.length > 0 && <optgroup label={d.form.upcoming}>{upcoming}</optgroup>}
        </select>
      </form>

      <Result ipo={ipo} amount={amount} />
    </div>
  );
}

/** The lots as a big figure, the sentence, cut-off and UPI in plain words, what a winner gets, then the ladder. */
function Result({ ipo, amount }: { ipo: LotIpo; amount: number }) {
  const d = useT().toolLotCalculator;
  const r = lotsFor(ipo.plan, amount);
  const lots = (count: number) => plural(d.lots, count);
  const shniMin = ipo.plan.rungs[1].minLots;
  const winNote = () => {
    if (r.tier === null || (r.tier === "retail" && ipo.plan.sme)) return null; // SME retail is a fixed 2 lots: nothing to explain
    if (r.tier === "retail") return d.result.retailWins;
    return fill(d.result.niiWins, { lots: lots(shniMin), cost: formatRupees(costOf(ipo.plan, shniMin)) });
  };
  const note = winNote();

  return (
    <section aria-labelledby="lot-result-title" className="min-w-0">
      <h2 id="lot-result-title" className="sr-only">{d.result.label}</h2>
      <div aria-live="polite" className="rounded-[18px] border border-border bg-card p-5 sm:p-6">
        <p className="font-mono text-[40px] font-medium leading-none tabular-nums text-foreground sm:text-5xl">{lots(r.lots)}</p>
        <p className="mt-3 max-w-[60ch] text-lg text-pretty text-foreground">
          {r.tier
            ? fill(d.result.sentence, { amount: formatRupees(amount), lots: lots(r.lots), name: ipo.name, cost: formatRupees(r.cost), tier: d.result.as[r.tier] })
            : fill(d.result.short, { amount: formatRupees(amount), short: formatRupees(r.short), name: ipo.name, lots: lots(r.minLots), cost: formatRupees(r.minCost) })}
        </p>
        {r.tier && (
          <ul className="mt-4 grid gap-2 border-t border-border pt-4 text-sm text-pretty text-muted-foreground">
            {amount - r.cost > 0 && <li>{fill(d.result.left, { left: formatRupees(amount - r.cost) })}</li>}
            <li>{r.cutOff ? fill(d.result.cutOff, { cost: formatRupees(r.cost) }) : d.result.noCutOff}</li>
            <li>{r.upi ? d.result.upi : d.result.asba}</li>
          </ul>
        )}
        {note && <p className="mt-4 rounded-lg bg-secondary px-4 py-3 text-sm text-pretty text-foreground">{note}</p>}
        <p className="mt-2 flex flex-wrap gap-x-5 text-sm">
          {ipo.slug && <ProgressLink href={`${TOOL_PATH.allotmentChances}?ipo=${ipo.slug}`} className={LINK}>{d.result.chances}</ProgressLink>}
          <ProgressLink href={TOOL_PATH.planner} className={LINK}>{d.result.planner}</ProgressLink>
        </p>
      </div>

      <Ladder ipo={ipo} tier={r.tier} />
    </section>
  );
}
