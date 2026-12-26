import type { ReactNode } from "react";
import { IpoLogo } from "@/components/ipo-shared/IpoLogo";
import { ProgressLink } from "@/components/progress/ProgressLink";
import type { HomeIpo } from "@/components/home/model/home-board";

/** One IPO in a home list: logo, name with a note under it, a figure on the right, and anything more after it. The row links to the analysis once there is one. */
export function IpoRow({ ipo, note, value, label, children }: { ipo: HomeIpo; note: ReactNode; value: ReactNode; label: string; children?: ReactNode }) {
  return (
    <li className="group relative grid min-h-[72px] grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 border-b border-border py-3 sm:flex">
      <IpoLogo src={ipo.logo} name={ipo.name} size="lg" />
      <div className="min-w-0 flex-1">
        <h3 className="text-base font-bold leading-[22px] tracking-[-0.015em]">
          {ipo.slug ? (
            <ProgressLink href={`/analysis/${ipo.slug}`} className="underline-offset-4 after:absolute after:inset-0 group-hover:underline">{ipo.name}</ProgressLink>
          ) : (
            ipo.name
          )}
        </h3>
        <div className="flex flex-wrap items-center gap-x-2 text-sm leading-5 text-muted-foreground">{note}</div>
      </div>
      <div className="shrink-0 text-right">
        <p className="font-display text-[17px] font-bold leading-[22px] tracking-[-0.01em] [word-spacing:0.06em]">{value}</p>
        <p className="text-sm leading-5 text-muted-foreground">{label}</p>
      </div>
      {children}
    </li>
  );
}
