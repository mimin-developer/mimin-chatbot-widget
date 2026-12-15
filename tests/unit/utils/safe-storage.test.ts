import { afterEach, describe, expect, it, vi } from "vitest";
import { readStorage, removeStorage, writeStorage } from "../../../src/utils/safe-storage";

afterEach(() => vi.unstubAllGlobals());

describe("safe storage", () => {
  it("does not throw when the browser blocks localStorage", () => {
    const blocked = () => {
      throw new Error("SecurityError");
    };
    vi.stubGlobal("localStorage", { getItem: blocked, setItem: blocked, removeItem: blocked });
    expect(readStorage("a")).toBeNull();
    expect(() => writeStorage("a", "1")).not.toThrow();
    expect(() => removeStorage("a")).not.toThrow();
  });
});
