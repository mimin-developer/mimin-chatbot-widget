import { beforeEach, describe, expect, it } from "vitest";
import { isVisitorId, resetVisitorIdMemory, resolveVisitorId } from "../../../src/utils/visitor-id";

const blocked = () => {
  throw new Error("blocked");
};

const memoryStorage = () => {
  const data = new Map<string, string>();
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) };
};

describe("resolveVisitorId", () => {
  beforeEach(resetVisitorIdMemory);

  it("still returns a stable id when storage is blocked", () => {
    const id = resolveVisitorId({ local: blocked, session: blocked });
    expect(isVisitorId(id)).toBe(true);
    expect(resolveVisitorId({ local: blocked, session: blocked })).toBe(id);
  });

  it("persists the id in localStorage", () => {
    const local = memoryStorage();
    const id = resolveVisitorId({ local: () => local, session: blocked });
    resetVisitorIdMemory();
    expect(resolveVisitorId({ local: () => local, session: blocked })).toBe(id);
  });
});
