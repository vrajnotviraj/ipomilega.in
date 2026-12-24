export type Season = "christmas" | "newYear";

const NEW_YEAR_STARTS = Date.parse("2026-12-28T00:00+05:30");
const SEASON_ENDS = Date.parse("2027-01-02T00:00+05:30");

/** The season at a moment in time, in IST: Christmas through 27 December, New Year through 1 January, then none. */
export function seasonAt(time: number): Season | null {
  if (time >= SEASON_ENDS) return null;
  return time >= NEW_YEAR_STARTS ? "newYear" : "christmas";
}

/** The season right now. */
export const seasonNow = () => seasonAt(Date.now());
