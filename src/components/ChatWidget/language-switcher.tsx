import { useLocaleStore, useT } from "../../i18n";

/** Satu tombol bolak-balik EN/ID; menampilkan bahasa yang sedang aktif. */
export const LanguageSwitcher = ({ color }: { color: string }) => {
  const t = useT();
  const { locale, setLocale } = useLocaleStore();

  return (
    <button
      type="button"
      onClick={() => setLocale(locale === "en" ? "id" : "en")}
      title={t("language.label")}
      aria-label={t("language.label")}
      style={{ color }}
      className="mimin:flex mimin:h-8 mimin:min-w-8 mimin:items-center mimin:justify-center mimin:rounded-full mimin:px-1 mimin:text-[11px] mimin:font-semibold mimin:uppercase mimin:cursor-pointer mimin:transition-colors mimin:hover:bg-black/10 mimin:focus-visible:outline-2 mimin:focus-visible:outline-current"
    >
      {locale}
    </button>
  );
};
