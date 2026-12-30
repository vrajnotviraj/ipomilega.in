import { useEffect, useRef } from "react";
import { startShow } from "./show";
import "./fireworks.css";

/** Small fireworks behind the whole page. Visitors who ask for reduced motion get none. */
export function Fireworks() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    return startShow(canvas.current!);
  }, []);

  return <canvas ref={canvas} className="fireworks" aria-hidden="true" />;
}
