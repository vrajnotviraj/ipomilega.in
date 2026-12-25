import { fill } from "@/lib/i18n/locales";
import { APPLY_FROM } from "@/lib/ipo/listing-call/bid-call";
import type { Dictionary } from "@/messages";
import type { Stage } from "@/components/ipos/model/types";

/** Desktop columns per stage: company, its figures, then our call or score if shown, and the details button. */
export const COLUMNS: Record<Stage, string> = {
  Open: "lg:grid-cols-[minmax(0,1fr)_110px_200px_110px_44px]",
  Upcoming: "lg:grid-cols-[minmax(0,1fr)_130px_120px_110px_44px]",
  Closed: "lg:grid-cols-[minmax(0,1fr)_110px_180px_110px_44px]",
  Listed: "lg:grid-cols-[minmax(0,1fr)_110px_110px_110px_130px_44px]",
};

/** Column titles in the order of COLUMNS, without the details button. */
export const titlesOf = (stage: Stage, { common: c, ipos: { table: w } }: Dictionary): string[] =>
  ({
    Open: [c.company, w.minBid, fill(w.subscribedBar, { times: APPLY_FROM }), w.ourCall],
    Upcoming: [c.company, c.priceBand, w.minBid, w.ourScore],
    Closed: [c.company, c.subscribed, w.allotment, w.ourCall],
    Listed: [c.company, w.issuePrice, c.subscribed, w.listingDay, w.tillToday],
  })[stage];
