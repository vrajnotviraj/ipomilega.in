import { Check, Info, TriangleAlert } from "lucide-react";
import type { FactTone } from "@/lib/ipo/company/prospectus-facts";

/** Each kind of fact's icon and colour, the same amber triangle and green check as the company checks. */
export const TONE_LOOK: Record<FactTone, { Icon: typeof Check; text: string }> = {
  look: { Icon: TriangleAlert, text: "text-score-mid" },
  clear: { Icon: Check, text: "text-score-good" },
  note: { Icon: Info, text: "text-muted-foreground" },
};
