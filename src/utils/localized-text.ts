/**
 * Teks widget tenant punya dua versi: key tanpa suffix (EN, default) dan `_id` (ID).
 * Locale `id`: ID tidak kosong -> EN. Locale `en`: EN saja. "Kosong" = undefined/null/string kosong setelah trim.
 */
export type WebChatLocale = "en" | "id";

const isFilled = (value: unknown): value is string => typeof value === "string" && value.trim() !== "";

export function resolveLocalizedText(
  texts: { en?: string | null; id?: string | null },
  locale: string,
): string | undefined {
  if (locale === "id" && isFilled(texts.id)) return texts.id;
  if (isFilled(texts.en)) return texts.en;
  return undefined;
}

/**
 * Seperti resolveLocalizedText, tetapi string kosong tersimpan di EN dikembalikan apa adanya
 * bila versi ID juga kosong. Dipakai footer: "" berarti admin sengaja menyembunyikannya.
 */
export function resolveLocalizedTextKeepEmpty(
  texts: { en?: string | null; id?: string | null },
  locale: string,
): string | undefined {
  const resolved = resolveLocalizedText(texts, locale);
  if (resolved !== undefined) return resolved;
  return texts.en === "" ? "" : undefined;
}
