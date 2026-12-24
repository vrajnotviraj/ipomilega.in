import { useState } from "react";
import { usePathname } from "next/navigation";
import { recall, remember } from "./browser-memory";
import { Greeting } from "./greeting/Greeting";
import type { Season } from "./season/season";
import { SleighLoop, SleighOnce } from "./sleigh/SleighFlight";
import { Snow } from "./snow/Snow";

/** Snow, Santa's sleigh and the greeting. The greeting's button stops the motion, and the visitor's choice is remembered. */
export default function FestiveTheme({ season, loopSleigh }: { season: Season; loopSleigh: boolean }) {
  const pathname = usePathname();
  const [moving, setMoving] = useState(() => recall("localStorage", "snow") !== "off");

  const toggle = () => {
    setMoving(!moving);
    remember("localStorage", "snow", moving ? "off" : "on");
  };

  return (
    <>
      {moving && <Snow season={season} />}
      {moving && (loopSleigh ? <SleighLoop /> : <SleighOnce key={pathname} pathname={pathname} />)}
      <Greeting season={season} moving={moving} onToggle={toggle} />
    </>
  );
}
