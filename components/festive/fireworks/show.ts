import { drawFirework } from "./draw";
import { isOver, launchFirework, type Firework } from "./firework";

const SECONDS_BETWEEN_LAUNCHES = 1.4;

/** Launches fireworks one after another on a canvas that fills the window. Returns a function that stops the show. */
export function startShow(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("2d")!;
  let fireworks: Firework[] = [];
  let nextLaunch = 0;
  let frame = requestAnimationFrame(drawFrame);

  function fitWindow() {
    const pixelRatio = Math.min(devicePixelRatio, 2);
    canvas.width = innerWidth * pixelRatio;
    canvas.height = innerHeight * pixelRatio;
    context.scale(pixelRatio, pixelRatio);
    context.lineCap = "round";
  }

  function drawFrame(milliseconds: number) {
    const now = milliseconds / 1000;
    if (now >= nextLaunch) {
      fireworks.push(launchFirework(now, innerWidth, innerHeight));
      nextLaunch = now + SECONDS_BETWEEN_LAUNCHES;
    }
    fireworks = fireworks.filter((firework) => !isOver(firework, now));
    context.clearRect(0, 0, innerWidth, innerHeight);
    fireworks.forEach((firework) => drawFirework(context, firework, now));
    frame = requestAnimationFrame(drawFrame);
  }

  fitWindow();
  addEventListener("resize", fitWindow);
  return () => {
    removeEventListener("resize", fitWindow);
    cancelAnimationFrame(frame);
  };
}
