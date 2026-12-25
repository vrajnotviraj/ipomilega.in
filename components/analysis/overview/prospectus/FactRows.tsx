import type { ProspectusFact } from "@/lib/ipo/company/prospectus-facts";
import { fill } from "@/lib/i18n/locales";
import { t } from "@/lib/i18n/server";
import { cn } from "@/lib/utils";
import { Disclosure } from "@/components/ui/Disclosure";
import { TONE_LOOK } from "../tone-look";

/** One fact per row: what the prospectus states and its page. Each opens to why it matters. */
export function FactRows({ facts, className }: { facts: ProspectusFact[]; className?: string }) {
  const d = t().analysis.prospectus;
  // prospectus-facts.check.mjs makes sure every question and answer has its sentence.
  const copy: Record<string, Record<string, string>> = d.facts;
  return (
    <ul className={cn("divide-y divide-border", className)}>
      {facts.map(({ name, answer, tone, page }) => {
        const { Icon, text } = TONE_LOOK[tone];
        return (
          <li key={name}>
            <Disclosure
              label={
                <span className="flex items-start gap-3">
                  <Icon aria-hidden className={cn("mt-0.5 size-4 shrink-0", text)} strokeWidth={2} />
                  <span className="grid min-w-0 flex-1 gap-1 sm:grid-cols-[1fr_auto] sm:items-baseline sm:gap-4">
                    <span className="text-pretty">
                      {tone !== "look" && <span className="sr-only">{d.tones[tone]}: </span>}
                      {copy[name][answer]}
                    </span>
                    {page !== null && <span className="whitespace-nowrap font-mono text-xs font-normal leading-5 tabular-nums text-muted-foreground">{fill(d.page, { page })}</span>}
                  </span>
                </span>
              }
            >
              <p className="max-w-[60ch] text-pretty pl-7 pt-1 text-sm text-muted-foreground">{copy[name].why}</p>
            </Disclosure>
          </li>
        );
      })}
    </ul>
  );
}
