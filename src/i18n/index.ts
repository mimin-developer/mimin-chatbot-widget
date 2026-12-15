import { useCallback } from "react";
import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import en from "./en.json";
import id from "./id.json";

export type WidgetLocale = "en" | "id";
type Vars = Record<string, string | number>;

const dictionaries: Record<WidgetLocale, object> = { en, id };

export function translate(locale: WidgetLocale, key: string, vars?: Vars): string {
  const value = key.split(".").reduce<unknown>(
    (node, part) => (node as Record<string, unknown> | undefined)?.[part],
    dictionaries[locale],
  );
  if (typeof value !== "string") return key;
  return value.replace(/\{(\w+)\}/g, (match, name) => String(vars?.[name] ?? match));
}

/** localStorage bisa diblokir (mode privat, iframe sandbox); pilihan bahasa cukup di memori. */
const safeStorage: StateStorage = {
  getItem: (name) => {
    try {
      return localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    try {
      localStorage.setItem(name, value);
    } catch {
      /* diabaikan */
    }
  },
  removeItem: (name) => {
    try {
      localStorage.removeItem(name);
    } catch {
      /* diabaikan */
    }
  },
};

/** Bawaan selalu English, sama dengan teks bawaan pengaturan tenant di dashboard. */
export const useLocaleStore = create<{ locale: WidgetLocale; setLocale: (locale: WidgetLocale) => void }>()(
  persist((set) => ({ locale: "en", setLocale: (locale) => set({ locale }) }), {
    name: "mimin-locale",
    storage: createJSONStorage(() => safeStorage),
  }),
);

export function useT() {
  const locale = useLocaleStore((state) => state.locale);
  return useCallback((key: string, vars?: Vars) => translate(locale, key, vars), [locale]);
}
