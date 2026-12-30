const GOLD = "#E39A1C";
const RED = "#C4475B";
const GREEN = "#4F9179";

/** Real firework types: a peony has short trails, a chrysanthemum long ones, and a willow droops slowly in gold. */
const PEONY = { colors: [RED, GREEN, GOLD], sparkCount: 90, burnSeconds: 1.9, trailSeconds: 0.08, gravity: 14 };
const CHRYSANTHEMUM = { colors: [RED, GREEN, GOLD], sparkCount: 70, burnSeconds: 2.3, trailSeconds: 0.3, gravity: 14 };
const WILLOW = { colors: [GOLD], sparkCount: 50, burnSeconds: 3.4, trailSeconds: 0.7, gravity: 11 };
const TYPES = [PEONY, CHRYSANTHEMUM, WILLOW];

export const CLIMB_SECONDS = 1.1;

const between = (low: number, high: number) => low + Math.random() * (high - low);
const pickOne = <T>(items: T[]) => items[Math.floor(Math.random() * items.length)];

/** A spark's direction from the centre of a ball of sparks, seen from the front. */
function makeSpark() {
  const angle = between(0, Math.PI * 2);
  const depth = between(-1, 1);
  const speed = Math.sqrt(1 - depth * depth) * between(0.85, 1.05);
  return { x: Math.cos(angle) * speed, y: Math.sin(angle) * speed, life: between(0.6, 1), flicker: between(0, 6) };
}

/** A firework that bursts at a random point in the upper part of the window. Times are in seconds. */
export function launchFirework(now: number, width: number, height: number) {
  const type = pickOne(TYPES);
  return {
    type,
    launchedAt: now,
    x: between(0.08, 0.92) * width,
    y: between(0.12, 0.5) * height,
    climb: height * 0.35,
    drift: between(-25, 25),
    radius: between(45, 80),
    color: pickOne(type.colors),
    sparks: Array.from({ length: type.sparkCount }, makeSpark),
  };
}

export type Firework = ReturnType<typeof launchFirework>;
type Spark = Firework["sparks"][number];
export type Point = { x: number; y: number };

export const isOver = (firework: Firework, now: number) => now - firework.launchedAt > CLIMB_SECONDS + firework.type.burnSeconds;

/** Where the rocket is `time` seconds after launch. It slows down as it nears the burst point. */
export function rocketAt({ x, y, climb, drift }: Firework, time: number): Point {
  const left = (1 - Math.max(time, 0) / CLIMB_SECONDS) ** 2;
  return { x: x + drift * left, y: y + climb * left };
}

/** Where a spark is `time` seconds after the burst. Air slows it and gravity pulls it down. */
export function sparkAt({ x, y, radius, type }: Firework, spark: Spark, time: number): Point {
  const flown = Math.max(time, 0);
  const spread = radius * (1 - Math.exp(-3.2 * flown));
  return { x: x + spark.x * spread, y: y + spark.y * spread + type.gravity * flown * flown };
}
