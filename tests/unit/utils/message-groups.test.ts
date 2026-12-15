import { describe, expect, it } from "vitest";
import { buildTimeline } from "../../../src/utils/message-groups";

const now = new Date("2026-03-10T12:00:00");
const at = (iso: string, isUser = true) => ({ isUser, date: new Date(iso) });
const messages = (entries: ReturnType<typeof buildTimeline>) => entries.filter((e) => e.type === "message");
const days = (entries: ReturnType<typeof buildTimeline>) => entries.filter((e) => e.type === "day").map((e) => e.label);

describe("buildTimeline", () => {
  it("groups the same sender within 5 minutes", () => {
    const [a, b] = messages(buildTimeline([at("2026-03-10T10:00:00"), at("2026-03-10T10:04:00")], now));
    expect([a.startsGroup, a.endsGroup, b.startsGroup, b.endsGroup]).toEqual([true, false, false, true]);
  });
  it("starts a new group after 6 minutes or when the sender changes", () => {
    const list = messages(buildTimeline([at("2026-03-10T10:00:00"), at("2026-03-10T10:06:00"), at("2026-03-10T10:07:00", false)], now));
    expect(list.map((m) => m.startsGroup)).toEqual([true, true, true]);
  });
  it("labels today, yesterday and older days", () => {
    const list = buildTimeline([at("2026-03-01T10:00:00"), at("2026-03-09T10:00:00"), at("2026-03-10T10:00:00")], now);
    expect(days(list)).toEqual([new Date("2026-03-01T10:00:00"), "yesterday", "today"]);
  });
  it("keeps messages with a broken date and adds no divider for them", () => {
    const list = buildTimeline([at("rusak")], now);
    expect(messages(list)).toHaveLength(1);
    expect(days(list)).toEqual([]);
  });
});
