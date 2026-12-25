import { Check, Info, TriangleAlert } from "lucide-react";
import type { FactTone } from "@/lib/ipo/company/prospectus-facts";

/** Icon and colour of a fact, a company check or an early-read reason: amber to look at, green when clear, grey to note. */
export const TONE_LOOK: Record<FactTone, { Icon: typeof Check; text: string }> = {
  look: { Icon: TriangleAlert, text: "text-score-mid" },
  clear: { Icon: Check, text: "text-score-good" },
  note: { Icon: Info, text: "text-muted-foreground" },
};
