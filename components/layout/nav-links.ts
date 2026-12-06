/** Top-level pages shown in the header and mobile menu; `key` names the label in common.nav. */
export const NAV_LINKS = [
  { href: "/ipos", key: "ipos" },
  { href: "/ipos/planner", key: "planner" },
  { href: "/ipos/shareholder-quota", key: "quota" },
  { href: "/tools", key: "tools" },
  { href: "/blogs", key: "blogs" },
] as const;

/**
 * The tools, in hub order, grouped by the moment the investor is in. `key` names the card in tools.json "cards".
 * The quota list and the planner keep their /ipos URLs; the rest live under /tools.
 */
export const TOOL_LINKS = [
  { href: "/tools/shareholder-quota-eligibility", key: "shareholderQuotaEligibility", group: "before" },
  { href: "/ipos/shareholder-quota", key: "quotaList", group: "before" },
  { href: "/ipos/planner", key: "planner", group: "before" },
  { href: "/tools/ipo-lot-calculator", key: "lotCalculator", group: "before" },
  { href: "/tools/ipo-allotment-chances", key: "allotmentChances", group: "during" },
  { href: "/tools/ipo-allotment-status", key: "allotmentStatus", group: "after" },
  { href: "/tools/ipo-profit-calculator", key: "profitCalculator", group: "after" },
  { href: "/tools/gmp-accuracy", key: "gmpAccuracy", group: "after" },
  { href: "/tools/anchor-lock-in-expiry", key: "anchorLockInExpiry", group: "after" },
] as const;

export type ToolKey = (typeof TOOL_LINKS)[number]["key"];

/** Each tool's path by key: TOOL_PATH.allotmentStatus is "/tools/ipo-allotment-status". */
export const TOOL_PATH = Object.fromEntries(TOOL_LINKS.map((tool) => [tool.key, tool.href])) as { [T in (typeof TOOL_LINKS)[number] as T["key"]]: T["href"] };
