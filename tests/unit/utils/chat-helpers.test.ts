import { describe, expect, it } from "vitest";
import { isDarkColor, radiusFor } from "../../../src/utils/appearance";
import { isEventStream, quoteDirection, readSocketText } from "../../../src/utils/chat-transport";
import { resolveGreetingLayout, shouldShowCounter } from "../../../src/utils/composer";

describe("chat transport", () => {
  it("recognises an SSE reply by content type", () => {
    expect(isEventStream("text/event-stream; charset=utf-8")).toBe(true);
    expect(isEventStream("application/json")).toBe(false);
    expect(isEventStream(null)).toBe(false);
  });
  it("marks a quote of the visitor's own message as incoming", () => {
    expect(quoteDirection(true)).toBe("incoming");
    expect(quoteDirection(false)).toBe("outgoing");
  });
  it("reads the text of every socket payload shape", () => {
    expect(readSocketText({ text: "hai" })).toBe("hai");
    expect(readSocketText({ message: "m" })).toBe("m");
    expect(readSocketText({ message: { text: "yo" } })).toBe("yo");
    expect(readSocketText({ message: {} })).toBe("");
    expect(readSocketText(null)).toBe("");
  });
});

describe("composer and appearance", () => {
  it("shows the counter only above 80% of the limit", () => {
    expect(shouldShowCounter(800, 1000)).toBe(false);
    expect(shouldShowCounter(801, 1000)).toBe(true);
  });
  it("falls back to the sheet greeting", () => {
    expect(resolveGreetingLayout("split")).toBe("split");
    expect(resolveGreetingLayout("aneh")).toBe("sheet");
    expect(resolveGreetingLayout(undefined)).toBe("sheet");
  });
  it("uses the large radius unless a known size is set", () => {
    expect(radiusFor("none").card).toBe(0);
    expect(radiusFor("aneh")).toEqual(radiusFor("large"));
  });
  it("detects dark backgrounds", () => {
    expect(isDarkColor("#000")).toBe(true);
    expect(isDarkColor("#ffffff")).toBe(false);
    expect(isDarkColor(undefined)).toBe(false);
  });
});
