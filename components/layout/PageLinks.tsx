"use client";

import { Fragment } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { PAGER } from "@/components/ui/pager";
import { useT } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";

type LinkTo = (page: number, children: React.ReactNode, rel?: "prev" | "next") => React.ReactNode;

/** Previous, the given page numbers, then next. `linkTo` draws each link; previous and next are greyed out at the ends. */
export function PageLinks({ page, pages, numbers, linkTo }: { page: number; pages: number; numbers: number[]; linkTo: LinkTo }) {
  const w = useT().ipos.pager;
  const previous = <><ChevronLeft className="size-4" strokeWidth={2} aria-hidden="true" /> {w.previous}</>;
  const next = <>{w.next} <ChevronRight className="size-4" strokeWidth={2} aria-hidden="true" /></>;

  return (
    <>
      {page > 1 ? linkTo(page - 1, previous, "prev") : <Disabled>{previous}</Disabled>}
      {numbers.map((number) => (
        <Fragment key={number}>
          {number === page ? <CurrentPage number={number} /> : linkTo(number, <span className="font-mono tabular-nums">{number}</span>)}
        </Fragment>
      ))}
      {page < pages ? linkTo(page + 1, next, "next") : <Disabled>{next}</Disabled>}
    </>
  );
}

function Disabled({ children }: { children: React.ReactNode }) {
  return <span aria-disabled="true" className={cn(PAGER, "pointer-events-none opacity-40")}>{children}</span>;
}

function CurrentPage({ number }: { number: number }) {
  return (
    <span aria-current="page" className={cn(PAGER, "pointer-events-none border-primary bg-primary font-mono tabular-nums text-primary-foreground")}>
      {number}
    </span>
  );
}
