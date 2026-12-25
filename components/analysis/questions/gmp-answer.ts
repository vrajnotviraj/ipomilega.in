import type { Ipo } from "@/types/ipo";
import { getBidCall } from "@/lib/ipo/listing-call/bid-call";
import { getDaysUntilClosing, hasListed, isPastFivePmIst, parseGainValue } from "@/lib/ipo/format";

/** What the page has to show in place of a GMP figure. Each names its sentence in messages/<lang>/analysis.json. */
export type GmpAnswer = "listed" | "priceAwaited" | "call" | "noDates" | "noFigure";

type AnswerFields = Partial<Pick<Ipo, "total_sr" | "listing_price" | "closing_date" | "ipo_dates">>;

/** Points a listed IPO to its listing price, any other to our call, or says why there is none yet. */
export function gmpAnswerOf(ipo: AnswerFields): GmpAnswer {
  if (hasListed(ipo)) return parseGainValue(ipo.listing_price) === null ? "priceAwaited" : "listed";
  if (getBidCall(ipo)) return "call";
  return getDaysUntilClosing(ipo) === null ? "noDates" : "noFigure";
}

/** Whether a bid can still be placed, now or once bidding opens. */
export const canStillBid = (ipo: AnswerFields): boolean =>
  !hasListed(ipo) && !isPastFivePmIst(ipo.ipo_dates?.ipo_close_date || ipo.closing_date);
