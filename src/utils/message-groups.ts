import { isSameDay, subDays } from "date-fns";

const GROUP_WINDOW_MS = 5 * 60 * 1000;

export type TimelineEntry =
  | { type: "day"; label: "today" | "yesterday" | Date }
  | { type: "message"; index: number; startsGroup: boolean; endsGroup: boolean };

type TimelineItem = { isUser: boolean; date: Date };

const sameGroup = (earlier: TimelineItem | undefined, later: TimelineItem | undefined) =>
  !!earlier && !!later && earlier.isUser === later.isUser && later.date.getTime() - earlier.date.getTime() < GROUP_WINDOW_MS;

/** Aturan pengelompokan sama dengan `chat-content.tsx` di `/chatbot-ui`. `items` urut terlama dulu. */
export function buildTimeline(items: TimelineItem[], now: Date = new Date()): TimelineEntry[] {
  return items.flatMap((item, index) => {
    const previous = items[index - 1];
    const message: TimelineEntry = {
      type: "message",
      index,
      startsGroup: !sameGroup(previous, item),
      endsGroup: !sameGroup(item, items[index + 1]),
    };
    const validDate = !Number.isNaN(item.date.getTime());
    if (!validDate || (previous && isSameDay(previous.date, item.date))) return [message];

    const label = isSameDay(item.date, now) ? "today" : isSameDay(item.date, subDays(now, 1)) ? "yesterday" : item.date;
    return [{ type: "day", label } as TimelineEntry, message];
  });
}
