import type { Ipo } from "@/types/ipo";
import type { BidCall } from "@/lib/ipo/listing-call/bid-call";
import { EARLY_READ_RECORD, getEarlyRead, type EarlyRead } from "@/lib/ipo/listing-call/early-read";
import { daysFromToday, getIpoType, isSme } from "@/lib/ipo/format";
import { fill } from "@/lib/i18n/locales";
import { t } from "@/lib/i18n/server";
import { cn } from "@/lib/utils";
import { EARLY_READ_LOOK } from "@/components/ipo-shared/listing-call/early-read-look";
import { Eyebrow } from "@/components/analysis/primitives";
import { Filled } from "@/components/tools/Filled";
import { Disclosure } from "@/components/ui/Disclosure";
import { HowChecked } from "./HowChecked";
import { ReasonList } from "./ReasonList";

// Right under the call on phones; from lg a full row under the call and the score.
const PANEL = "min-w-0 rounded-xl border border-border px-5 sm:px-6 lg:order-last lg:col-span-2";

/** The SME early read under the bid call: open while the call is Wait, folded away once bids have decided it, and a line on why there is none. */
export function EarlyReadPanel({ ipo, call }: { ipo: Ipo; call: BidCall }) {
  const { analysis, ipo: ipoWords } = t();
  const read = getEarlyRead(ipo.early_read_inputs);

  if (call !== "wait") {
    if (!read) return null;
    return (
      <Disclosure className={cn(PANEL, "py-1")} label={fill(analysis.earlyRead.collapsed, { call: ipoWords.earlyRead.calls[read.call] })}>
        <ReadBody read={read} ipo={ipo} />
      </Disclosure>
    );
  }
  if (!read) {
    const note = noReadNote(ipo);
    return note && <p className={cn(PANEL, "py-4 text-pretty text-sm text-muted-foreground")}>{note}</p>;
  }

  const { Icon, text } = EARLY_READ_LOOK[read.call];
  return (
    <section aria-labelledby="early-read-title" className={cn(PANEL, "pb-2 pt-5 sm:pt-6")}>
      <ReadBody read={read} ipo={ipo}>
        <h3 id="early-read-title" className="mb-3 font-display text-2xl font-bold leading-tight tracking-[-0.02em] sm:text-3xl">
          <Eyebrow className="font-sans">{ipoWords.earlyRead.label}</Eyebrow>
          <span className={cn("mt-1.5 flex items-center gap-2", text)}>
            <Icon aria-hidden className="size-[1em] shrink-0" strokeWidth={2.5} />
            {ipoWords.earlyRead.calls[read.call]}
          </span>
        </h3>
      </ReadBody>
    </section>
  );
}

/** The title when it has one, how the group did, the reasons, what is missing and how it was checked. */
function ReadBody({ read, ipo, children }: { read: EarlyRead; ipo: Ipo; children?: React.ReactNode }) {
  const d = t().analysis.earlyRead;
  const { ipos, winners } = EARLY_READ_RECORD[read.call];
  return (
    <div className="grid gap-5 lg:grid-cols-2 lg:gap-12">
      <div>
        {children}
        <p className="max-w-[56ch] text-pretty text-base font-medium"><Filled template={d.group} values={{ ipos, winners }} /></p>
        <p className="mt-1 max-w-[65ch] text-pretty text-xs text-muted-foreground">{d.scope}</p>
      </div>
      <div className="min-w-0">
        <ReasonList reasons={read.reasons} inputs={ipo.early_read_inputs!} />
        {read.missing.length > 0 && (
          <p className="border-t border-border py-3 text-pretty text-sm text-muted-foreground">
            {fill(d.missing, { inputs: read.missing.map((field) => d.inputs[field]).join(", ") })}
          </p>
        )}
        <HowChecked />
      </div>
    </div>
  );
}

/** Why there is no early read: a mainboard IPO, or an SME one whose anchor state is still to come or was not found. */
function noReadNote(ipo: Ipo): string | null {
  const { none } = t().analysis.earlyRead;
  if (getIpoType(ipo) === "Mainboard") return none.mainboard;
  if (!isSme(ipo)) return null;
  // Past the opening day the anchor state is no longer on its way, so the line must not promise it.
  return (daysFromToday(ipo.ipo_dates?.ipo_open_date || ipo.open_date) ?? 0) >= 0 ? none.sme : none.anchorNotFound;
}
