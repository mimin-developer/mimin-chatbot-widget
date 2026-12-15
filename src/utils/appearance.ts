/** Radius per area (rem), sama dengan `lib/widget-appearance.ts` di dashboard. */
const RADIUS_REM = {
  none: { card: 0, inner: 0, tail: 0 },
  small: { card: 0.5, inner: 0.5, tail: 0.125 },
  medium: { card: 1, inner: 0.75, tail: 0.25 },
  large: { card: 1.5, inner: 1, tail: 0.375 },
};

export const radiusFor = (size?: string) => RADIUS_REM[size as keyof typeof RADIUS_REM] ?? RADIUS_REM.large;

/**
 * Semua permukaan chat web diwarnai tenant lewat konfigurasi widget, jadi teks sekunder
 * (jam, pembatas hari, keterangan) tidak bisa memakai satu warna tetap. Helper ini memutuskan
 * apakah sebuah warna latar tergolong gelap, supaya lapisan teks di atasnya bisa dibalik.
 */
export const isDarkColor = (color?: string): boolean => {
  if (!color) return false;
  const value = color.trim();

  let r: number;
  let g: number;
  let b: number;

  if (value.startsWith("#")) {
    const hex = value.slice(1);
    const full = hex.length === 3 ? hex.split("").map((c) => c + c).join("") : hex;
    if (full.length < 6 || !/^[0-9a-f]{6}$/i.test(full.slice(0, 6))) return false;
    r = parseInt(full.slice(0, 2), 16);
    g = parseInt(full.slice(2, 4), 16);
    b = parseInt(full.slice(4, 6), 16);
  } else if (value.startsWith("rgb")) {
    const parts = value.match(/[\d.]+/g);
    if (!parts || parts.length < 3) return false;
    [r, g, b] = parts.slice(0, 3).map(Number);
  } else {
    return false;
  }

  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 < 0.55;
};

/** Warna yang sama dengan transparansi tertentu; dipakai untuk hover & garis tipis di atas warna brand. */
export const withAlpha = (color: string | undefined, alpha: number, fallback: string): string => {
  if (!color) return fallback;
  const value = color.trim();

  if (value.startsWith("#")) {
    const hex = value.slice(1);
    const full = hex.length === 3 ? hex.split("").map((c) => c + c).join("") : hex;
    if (full.length < 6) return fallback;
    const r = parseInt(full.slice(0, 2), 16);
    const g = parseInt(full.slice(2, 4), 16);
    const b = parseInt(full.slice(4, 6), 16);
    if ([r, g, b].some(Number.isNaN)) return fallback;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  if (value.startsWith("rgba")) return value.replace(/[\d.]+\)$/, `${alpha})`);
  if (value.startsWith("rgb")) return value.replace("rgb", "rgba").replace(")", `, ${alpha})`);

  return fallback;
};
