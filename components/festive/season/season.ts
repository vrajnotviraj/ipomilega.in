export type Season = "christmas" | "newYear" | "fireworks" | "kites";

/** What starts when, in IST. Null means no theme. */
const STARTS: [string, Season | null][] = [
  ["2026-12-01", "christmas"],
  ["2026-12-28", "newYear"],
  ["2027-01-01", "fireworks"],
  ["2027-01-03", null],
  ["2027-01-10", "kites"],
  ["2027-01-19", null],
];

/** The season at a moment in time: the last one that has started. */
export function seasonAt(time: number): Season | null {
  const current = STARTS.findLast(([day]) => time >= Date.parse(`${day}T00:00+05:30`));
  return current ? current[1] : null;
}

/** The season right now. */
export const seasonNow = () => seasonAt(Date.now());
