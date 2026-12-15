import { afterEach, describe, expect, it, vi } from "vitest";
import { executeToolCall, parseToolArguments } from "../../../src/utils/index";
import type { RealtimeTool } from "../../../src/types";

const tools = [{ name: "cek", api_config: { base_url: "https://x.test", endpoint: "/a" } }] as unknown as RealtimeTool[];
const reply = (body: string | null, status = 200) => vi.fn(async () => new Response(body, { status }));

afterEach(() => vi.unstubAllGlobals());

describe("executeToolCall", () => {
  it("treats an empty 204 as success", async () => {
    vi.stubGlobal("fetch", reply(null, 204));
    expect(await executeToolCall(tools, "cek", {})).toEqual({ message: "" });
  });
  it("keeps a plain-text 200 as the message", async () => {
    vi.stubGlobal("fetch", reply("OK"));
    expect(await executeToolCall(tools, "cek", {})).toEqual({ message: "OK" });
  });
  it("gives up on an endpoint that never answers", async () => {
    vi.stubGlobal("fetch", (_url: string, init: RequestInit) =>
      new Promise((_resolve, reject) => init.signal?.addEventListener("abort", () => reject(new Error("aborted")))),
    );
    expect(await executeToolCall(tools, "cek", {}, { timeoutMs: 10 })).toMatchObject({ error: "Tool execution failed" });
  });
});

describe("parseToolArguments", () => {
  it("falls back to an empty object for broken or non-object JSON", () => {
    expect(parseToolArguments('{"a":1}')).toEqual({ a: 1 });
    expect(parseToolArguments("{rusak")).toEqual({});
    expect(parseToolArguments("null")).toEqual({});
    expect(parseToolArguments(undefined)).toEqual({});
  });
});
