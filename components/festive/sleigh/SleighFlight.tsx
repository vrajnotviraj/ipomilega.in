import { useEffect, useState } from "react";
import { recall, remember } from "../browser-memory";
import { Sleigh } from "./Sleigh";
import "./sleigh.css";

/** Santa crossing the home hero again and again. */
export function SleighLoop() {
  return (
    <div className="sleigh-lane" aria-hidden="true">
      <Sleigh />
    </div>
  );
}

/** Santa crossing a page once, the first time it is opened in this visit. */
export function SleighOnce({ pathname }: { pathname: string }) {
  const key = `sleigh:${pathname}`;
  const [flying, setFlying] = useState(() => recall("sessionStorage", key) === null);

  useEffect(() => remember("sessionStorage", key, "seen"), [key]);

  if (!flying) return null;
  return (
    <div className="sleigh-lane sleigh-once" aria-hidden="true" onAnimationEnd={() => setFlying(false)}>
      <Sleigh />
    </div>
  );
}
