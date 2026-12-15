import { useConfigStore } from "../../hooks/config-store";
import { useHeaderText } from "../../hooks/use-tenant-text";
import { useLocaleStore, useT } from "../../i18n";
import { resolveGreetingLayout } from "../../utils/composer";
import { localizeSavedDefault } from "../../utils/localized-defaults";
import { resolveLocalizedText } from "../../utils/localized-text";
import { GREETING_SCREENS } from "./greeting/layouts";

const DEFAULT_AVATAR = "https://res.cloudinary.com/dctqloe37/image/upload/v1752571979/Icon_AI_Agent_lrdrhr.png";

interface IProps {
  onClickStartChat: () => void;
}

export const StartChatSection = ({ onClickStartChat }: IProps) => {
  const t = useT();
  const locale = useLocaleStore((state) => state.locale);
  const { config } = useConfigStore();
  const header = useHeaderText();
  const greeting = config?.theme?.chatWindow?.greating;

  const title = resolveLocalizedText({ en: greeting?.title, id: greeting?.titleId }, locale);
  const description = resolveLocalizedText({ en: greeting?.description, id: greeting?.descriptionId }, locale);
  const Screen = GREETING_SCREENS[resolveGreetingLayout(greeting?.layout)];

  return (
    <Screen
      brand={greeting?.color || config?.theme?.button?.backgroundColor || "#0096a2"}
      onBrand={config?.theme?.button?.textColor || "#ffffff"}
      avatarSrc={greeting?.avatar || DEFAULT_AVATAR}
      fallbackAvatarSrc={DEFAULT_AVATAR}
      name={header.title || t("header.fallback_title")}
      description={header.description}
      title={localizeSavedDefault(title, "greetingTitle", t("greeting.default_title"))}
      greetingDescription={localizeSavedDefault(description, "greetingDescription", t("greeting.default_description"))}
      startLabel={t("greeting.start")}
      onStart={onClickStartChat}
    />
  );
};
