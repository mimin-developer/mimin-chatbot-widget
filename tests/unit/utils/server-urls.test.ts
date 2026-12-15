import { describe, expect, it } from "vitest";
import { ENV } from "../../../src/config/environment";
import { resolveServerUrls } from "../../../src/utils/server-urls";

describe("resolveServerUrls", () => {
  it("derives socket origin and path from apiUrl", () => {
    expect(resolveServerUrls("https://host.tld/mimin-backend/")).toEqual({
      api: "https://host.tld/mimin-backend",
      socketUrl: "https://host.tld",
      socketPath: "/mimin-backend/socket.io",
    });
    expect(resolveServerUrls("https://host.tld").socketPath).toBe("/socket.io");
  });

  it("falls back to the built-in environment when apiUrl is missing or invalid", () => {
    expect(resolveServerUrls(undefined).socketPath).toBe("/mimin-backend/socket.io");
    expect(resolveServerUrls("bukan url").api).toBe(ENV.NEXT_PUBLIC_CUSTOMER_API);
  });
});
