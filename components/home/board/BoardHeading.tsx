import { sharedStep, stepOf, type HomeBoard } from "@/components/home/model/home-board";
import { HeadingText } from "@/components/home/SectionHeading";
import { dayOf, longDayOf } from "@/components/home/words";
import { boardLabel } from "@/lib/ipo/format";
import { fill, plural } from "@/lib/i18n/locales";
import { t } from "@/lib/i18n/server";

/** The day in two lines: what is open, else what opens next, else that nothing is announced. */
export function BoardHeading({ home, other }: { home: HomeBoard; other: HomeBoard }) {
  const { common, home: { now } } = t();
  const { open, soon, later, nextEvents } = home;
  const board = boardLabel(common.board, home.board);

  if (open.length > 0) return <HeadingText title={now.open} subtitle={closesText(open)} />;

  // Without this, a day with only SME IPOs open looks like a day with none.
  const otherBoard = other.open.length > 0 && fill(plural(now.otherBoard, other.open.length), { board: boardLabel(common.board, other.board) });
  const subtitle = (...lines: (string | false | null)[]) => [...lines, otherBoard].filter(Boolean).join(" ");

  if (soon.length > 0) return <HeadingText title={opensText(soon)} subtitle={subtitle(fill(now.noBidsToday, { board }))} />;

  const news = later.length > 0 ? [fill(now.next, { name: later[0].name, when: longDayOf(stepOf(later[0], "Open")) })] : [now.noDates, nextEvents && nextEventsText(nextEvents)];
  return <HeadingText title={fill(now.noneOpen, { board })} subtitle={subtitle(...news)} />;
}

/** "All 3 close today at 5 pm." */
function closesText(open: HomeBoard["open"]): string {
  const { now } = t().home;
  const step = sharedStep(open, "Close");
  if (!step) return now.closesMixed;
  const template = open.length === 1 ? now.closes.one : open.length === 2 ? now.closes.two : now.closes.other;
  return fill(template, { count: open.length, when: dayOf(step) });
}

/** "3 IPOs open Monday, 28 Dec" */
function opensText(soon: HomeBoard["soon"]): string {
  const { day, now } = t().home;
  const step = sharedStep(soon, "Open");
  return fill(plural(now.opens, soon.length), { when: step ? longDayOf(step) : day.soon });
}

/** "Next up: 3 allotments and 1 listing Monday, 28 Dec." */
function nextEventsText({ step, allotments, listings }: NonNullable<HomeBoard["nextEvents"]>): string {
  const { now } = t().home;
  const counts = { allotments: plural(now.allotments, allotments), listings: plural(now.listings, listings) };
  const events = allotments && listings ? fill(now.both, counts) : allotments ? counts.allotments : counts.listings;
  return fill(now.nextUp, { events, when: longDayOf(step) });
}
