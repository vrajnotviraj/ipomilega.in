import { CLIMB_SECONDS, rocketAt, sparkAt, type Firework, type Point } from "./firework";

const TRAIL_STEPS = 6;

/** Draws a trail that gets thinner and fainter behind the moving point. */
function drawTrail(context: CanvasRenderingContext2D, pointAt: (time: number) => Point, time: number, trailSeconds: number, opacity: number) {
  const stepSeconds = trailSeconds / TRAIL_STEPS;
  for (let step = 0; step < TRAIL_STEPS; step++) {
    const strength = 1 - step / TRAIL_STEPS;
    const from = pointAt(time - step * stepSeconds);
    const to = pointAt(time - (step + 1) * stepSeconds);
    context.globalAlpha = opacity * strength;
    context.lineWidth = 1.8 * strength;
    context.beginPath();
    context.moveTo(from.x, from.y);
    context.lineTo(to.x, to.y);
    context.stroke();
  }
}

/** Draws the climbing rocket, or the burst once it has reached the top. */
export function drawFirework(context: CanvasRenderingContext2D, firework: Firework, now: number) {
  const time = now - firework.launchedAt;
  const burstTime = time - CLIMB_SECONDS;
  context.strokeStyle = firework.color;
  if (burstTime < 0) return drawTrail(context, (at) => rocketAt(firework, at), time, 0.25, 0.7);

  for (const spark of firework.sparks) {
    const age = burstTime / (firework.type.burnSeconds * spark.life);
    if (age >= 1) continue;
    const flicker = age > 0.5 ? 0.65 + 0.35 * Math.sin(burstTime * 25 + spark.flicker) : 1;
    drawTrail(context, (at) => sparkAt(firework, spark, at), burstTime, firework.type.trailSeconds, (1 - age ** 2) * flicker);
  }
}
