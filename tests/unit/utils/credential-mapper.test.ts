import { describe, expect, it } from "vitest";
import { keepRequiredLogin, mapAccountWidgetThemeToTheme, mapTemplateDataToTheme } from "../../../src/utils/credential-mapper";

describe("mapTemplateDataToTheme", () => {
  it("maps chat_text_primary to the chat area and chat_bg_color to header/footer", () => {
    const t = mapTemplateDataToTheme({ chat_text_primary: "#111", chat_bg_color: "#222" });
    expect(t.chatWindow.body?.backgroundColor).toBe("#111");
    expect(t.chatWindow.chrome?.backgroundColor).toBe("#222");
  });

  it("keeps voice available and sound off by default", () => {
    const t = mapTemplateDataToTheme({});
    expect(t.chatWindow.isActiveCall).toBe(true);
    expect(t.chatWindow.sound).toEqual({ agent: false, bot: false });
  });

  it("shows both login fields when neither flag is set", () => {
    const none = mapTemplateDataToTheme({}).chatWindow;
    expect([none.loginByPhone, none.loginByPassword]).toEqual([true, true]);
    expect(mapTemplateDataToTheme({ widget_login_by_phone: true }).chatWindow.loginByPassword).toBe(false);
  });
});

describe("mapAccountWidgetThemeToTheme", () => {
  it("reads both prefixed and legacy keys", () => {
    const a = mapAccountWidgetThemeToTheme({ widget_footer_text: "x", chat_text_primary: "#111" });
    expect(a.chatWindow.textInput?.footerText).toBe("x");
    expect(a.chatWindow.body?.backgroundColor).toBe("#111");
    expect([a.chatWindow.loginByPhone, a.chatWindow.loginByPassword]).toEqual([true, true]);
  });
});

describe("keepRequiredLogin", () => {
  it("lets the website theme add but never remove a required login", () => {
    const website = mapTemplateDataToTheme({ widget_color: "#f00" });
    const account = mapTemplateDataToTheme({ widget_enable_login: true, widget_enable_register: true, widget_login_by_phone: true });
    const merged = keepRequiredLogin(website, account);
    expect(merged.chatWindow.enableLogin).toBe(true);
    expect(merged.chatWindow.enableRegister).toBe(true);
    expect(merged.chatWindow.loginByPassword).toBe(false);
    expect(merged.button.backgroundColor).toBe("#f00");
    expect(keepRequiredLogin(website, mapTemplateDataToTheme({}))).toBe(website);
  });
});

describe("register fields without flags", () => {
  it("keeps phone and password, like the login form", () => {
    for (const theme of [mapAccountWidgetThemeToTheme({}), mapTemplateDataToTheme({})]) {
      expect(theme?.chatWindow?.registerByPhone).toBe(true);
      expect(theme?.chatWindow?.registerByPassword).toBe(true);
    }
  });
});
