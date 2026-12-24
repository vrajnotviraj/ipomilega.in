import { Pause, Play } from "lucide-react";
import { useT } from "@/lib/i18n/client";
import type { Season } from "../season/season";
import "./greeting.css";

/** The season's greeting with a button that stops or starts the snow and sleigh. */
export function Greeting({ season, moving, onToggle }: { season: Season; moving: boolean; onToggle: () => void }) {
  const d = useT().common.festive;
  const label = moving ? d.stopSnow : d.startSnow;
  const Icon = moving ? Pause : Play;
  return (
    <div className="festive-greeting">
      <span>{d[season]}</span>
      <button type="button" onClick={onToggle} aria-label={label} title={label}>
        <Icon aria-hidden />
      </button>
    </div>
  );
}
