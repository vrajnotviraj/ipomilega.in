/** Paper patterns of the Indian patang, laid over the plain diamond. */
const PATTERNS = {
  moon: "M-6.5 0A6.5 6.5 0 1 0 6.5 0A6.5 6.5 0 1 0 -6.5 0Z",
  border: "M-21 -2L0 22L21 -2L15.7 -6.5L0 11.5L-15.7 -6.5Z",
  half: "M0 -20L21 -2L0 22Z",
};

export type KiteLook = { paper: string; accent: string; pattern: keyof typeof PATTERNS };

/** An Indian patang, 42 units wide, with its bamboo spine and bow. Its middle is at 0, 0. */
export function Kite({ paper, accent, pattern }: KiteLook) {
  return (
    <g>
      <path d="M0 -20L21 -2L0 22L-21 -2Z" fill={paper} />
      <path d={PATTERNS[pattern]} fill={accent} />
      <path d="M0 -20V22M-21 -2Q0 -22 21 -2" fill="none" stroke="var(--primary)" strokeWidth={0.6} opacity={0.4} />
    </g>
  );
}
