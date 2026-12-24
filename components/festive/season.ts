export type Season = "christmas" | "newYear";

const NEW_YEAR_STARTS = Date.parse("2026-12-28T00:00+05:30");
const NORMAL_AGAIN = Date.parse("2027-01-04T00:00+05:30");

/** The theme for a moment in time: Christmas through 27 December, New Year through 3 January, in India's time zone, then none. */
export const seasonAt = (time: number): Season | null => (time >= NORMAL_AGAIN ? null : time >= NEW_YEAR_STARTS ? "newYear" : "christmas");
