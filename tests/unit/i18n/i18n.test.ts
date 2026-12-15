import { describe, expect, it } from "vitest";
import { resolveLocalizedText, resolveLocalizedTextKeepEmpty } from "../../../src/utils/localized-text";
import en from "../../../src/i18n/en.json";
import id from "../../../src/i18n/id.json";
import { translate } from "../../../src/i18n/index";

const flatKeys = (value: object, prefix = ""): string[] =>
  Object.entries(value).flatMap(([key, child]) =>
    typeof child === "object" && child ? flatKeys(child, `${prefix}${key}.`) : [`${prefix}${key}`],
  );

describe("translate", () => {
  it("returns the text of the chosen language", () => {
    expect(translate("id", "day.today")).not.toBe(translate("en", "day.today"));
  });
  it("fills variables", () => {
    expect(translate("en", "composer.max_files", { count: 10 })).toBe("Maximum 10 files at a time");
  });
  it("returns the key when it does not exist", () => {
    expect(translate("en", "tidak.ada")).toBe("tidak.ada");
  });
  it("has the same keys in both languages", () => {
    expect(flatKeys(id).sort()).toEqual(flatKeys(en).sort());
  });
});

describe("tenant text", () => {
  it("falls back to English when the Indonesian text is blank", () => {
    expect(resolveLocalizedText({ en: "Hi", id: "  " }, "id")).toBe("Hi");
  });
  it("keeps an intentionally empty footer", () => {
    expect(resolveLocalizedTextKeepEmpty({ en: "" }, "id")).toBe("");
  });
});
