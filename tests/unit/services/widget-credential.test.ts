import { describe, expect, it, vi } from "vitest";
import { fetchWebsiteCredential } from "../../../src/services/widget-credential";

const ok = (websiteId: string) =>
  new Response(JSON.stringify({ data: { api_credential: { template_data: { website_id: websiteId, widget_color: "#f00" } } } }));

const run = (fetchImpl: typeof fetch, websiteId = "site-1", timeoutMs?: number) =>
  fetchWebsiteCredential({ apiBase: "https://h.tld/be", apiKey: "k", websiteId, fetchImpl, timeoutMs });

describe("fetchWebsiteCredential", () => {
  it("returns template_data for a matching website_id", async () => {
    const fetchImpl = vi.fn(async () => ok("site-1"));
    expect(await run(fetchImpl as unknown as typeof fetch)).toMatchObject({ widget_color: "#f00" });
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://h.tld/be/api/v1/api-credential/get/dynamic");
    expect(init.method).toBe("POST");
    expect(init.body).toBe('{"field":"website_id","value":"site-1"}');
  });

  it.each([
    ["another website_id", async () => ok("other")],
    ["404", async () => new Response("", { status: 404 })],
    ["500", async () => new Response("", { status: 500 })],
    ["CORS failure", async () => { throw new TypeError("Failed to fetch"); }],
    ["broken JSON", async () => new Response("{oops")],
  ])("returns null on %s", async (_name, impl) => {
    expect(await run(impl as unknown as typeof fetch)).toBeNull();
  });

  it("returns null when the request hangs", async () => {
    const hang = ((_url: string, init: RequestInit) =>
      new Promise((_resolve, reject) => init.signal?.addEventListener("abort", () => reject(new Error("aborted"))))) as unknown as typeof fetch;
    expect(await run(hang, "site-1", 10)).toBeNull();
  });

  it.each(["", "a".repeat(129), "bad\u0001id"])("does not call the server for %j", async (websiteId) => {
    const fetchImpl = vi.fn();
    expect(await run(fetchImpl as unknown as typeof fetch, websiteId)).toBeNull();
    expect(fetchImpl).not.toHaveBeenCalled();
  });
});
