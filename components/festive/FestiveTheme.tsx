import { useState } from "react";
import { usePathname } from "next/navigation";
import { recall, remember } from "./browser-memory";
import { Fireworks } from "./fireworks/Fireworks";
import { Greeting } from "./greeting/Greeting";
import { DriftingKites } from "./kites/DriftingKites";
import { KiteRunner } from "./kites/KiteRunner";
import type { Season } from "./season/season";
import { SleighLoop, SleighOnce } from "./sleigh/SleighFlight";
import { Snow } from "./snow/Snow";

type SceneProps = { season: Season; onHome: boolean };

/** What moves in each season: kites and a runner, or Santa's sleigh with snow or fireworks. */
function Scene({ season, onHome }: SceneProps) {
  const pathname = usePathname();
  if (season === "kites") {
    return (
      <>
        <DriftingKites />
        {onHome && <KiteRunner />}
      </>
    );
  }
  return (
    <>
      {season === "fireworks" ? <Fireworks /> : <Snow season={season} />}
      {onHome ? <SleighLoop /> : <SleighOnce key={pathname} pathname={pathname} />}
    </>
  );
}

/** The season's scene and greeting. The greeting's button stops the motion, and the visitor's choice is remembered. */
export default function FestiveTheme({ season, onHome }: SceneProps) {
  const [moving, setMoving] = useState(() => recall("localStorage", "snow") !== "off");

  const toggle = () => {
    setMoving(!moving);
    remember("localStorage", "snow", moving ? "off" : "on");
  };

  return (
    <>
      {moving && <Scene season={season} onHome={onHome} />}
      <Greeting season={season} moving={moving} onToggle={toggle} />
    </>
  );
}
