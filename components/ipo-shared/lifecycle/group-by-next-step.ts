import type { Dictionary } from "@/messages";
import type { Step } from "@/components/ipo-shared/lifecycle/lifecycle";
import { captionText } from "@/components/ipo-shared/lifecycle/LifecycleTrack";

type Group<T> = { caption: string; date?: string; isToday: boolean; rank: number; items: T[] };

/** Days to the step an IPO is on (the one due today, else the next dated one), with earlier steps first on the same day. */
function nextStepOf(steps: Step[]) {
  const index = steps.findIndex((step) => step.state === "today" || (step.state === "future" && step.days !== null));
  return { date: steps[index]?.date, rank: index === -1 ? Infinity : (steps[index].days ?? 0) * 10 + index };
}

/** Groups IPOs by what happens next ("Lists in 2 days"), soonest first. Items keep their order within a group. */
export function groupByNextStep<T>(items: T[], stepsOf: (item: T) => Step[], d: Dictionary): Group<T>[] {
  const groups = new Map<string, Group<T>>();
  for (const item of items) {
    const steps = stepsOf(item);
    const caption = captionText(steps, d);
    const group = groups.get(caption) ?? { caption, ...nextStepOf(steps), isToday: steps.some((step) => step.state === "today"), items: [] };
    group.items.push(item);
    groups.set(caption, group);
  }
  return [...groups.values()].sort((a, b) => a.rank - b.rank);
}
