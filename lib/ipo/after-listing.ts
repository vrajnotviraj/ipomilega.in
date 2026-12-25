/** How SME IPOs did against the market index over the next year, by where they closed on listing day, 2022 to 2025 (the engine's research round 3). A past record, never a forecast. */
export const BELOW_ISSUE_RECORD = { below: 161, belowBeat: 31, others: 605, othersBeat: 260 } as const;

/** True when the listing-day close is under the issue price, taken as the top of the price band. */
export function closedBelowIssue(ipo: { listing_close?: string | number | null; price_band?: string | null }): boolean {
  const close = Number(ipo.listing_close);
  const issue = Number(String(ipo.price_band ?? "").replace(/,/g, "").match(/\d+(?:\.\d+)?/g)?.at(-1));
  return close > 0 && issue > 0 && close < issue;
}
