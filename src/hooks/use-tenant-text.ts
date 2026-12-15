import { translate, useLocaleStore } from "../i18n";
import { localizeSavedDefault } from "../utils/localized-defaults";
import { resolveLocalizedText } from "../utils/localized-text";
import { useConfigStore } from "./config-store";

/** Judul dan deskripsi header milik tenant dalam bahasa pengunjung. */
export function useHeaderText() {
  const locale = useLocaleStore((state) => state.locale);
  const header = useConfigStore((state) => state.config?.theme?.chatWindow?.header);

  const title = localizeSavedDefault(
    resolveLocalizedText({ en: header?.title, id: header?.titleId }, locale),
    "assistantName",
    translate(locale, "header.default_assistant"),
  );
  const description = localizeSavedDefault(
    resolveLocalizedText({ en: header?.description, id: header?.descriptionId }, locale),
    "assistantDescription",
    translate(locale, "header.default_assistant_description"),
  );
  return { title, description };
}
