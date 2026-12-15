import { afterEach, describe, expect, it, vi } from "vitest";
import { clearCustomerToken, getCustomerToken, restoreCustomer, setCustomerToken } from "../../../src/utils/session";

afterEach(() => vi.unstubAllGlobals());

const reply = (status: number, body: unknown = {}) => async () => new Response(JSON.stringify(body), { status });

describe("customer token", () => {
  it("survives a blocked localStorage for the current page", () => {
    const blocked = () => {
      throw new Error("SecurityError");
    };
    vi.stubGlobal("localStorage", { getItem: blocked, setItem: blocked, removeItem: blocked });
    setCustomerToken("toko", "abc");
    expect(getCustomerToken("toko")).toBe("abc");
    clearCustomerToken("toko");
    expect(getCustomerToken("toko")).toBeNull();
  });
});

describe("restoreCustomer", () => {
  it("returns the customer behind a valid token", async () => {
    expect(await restoreCustomer(reply(200, { data: { name: "Ani", phone: "62" } }))).toEqual({ name: "Ani", value: "62" });
  });
  it("returns null for an expired token so the login form is shown", async () => {
    expect(await restoreCustomer(reply(401))).toBeNull();
  });
  it("throws on a server error so the visitor can retry", async () => {
    await expect(restoreCustomer(reply(500))).rejects.toThrow("500");
  });
});
