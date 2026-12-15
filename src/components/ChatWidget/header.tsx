import React from "react";
import { LogOut } from "lucide-react";
import { MdPhone } from "react-icons/md";
import { useConfigStore } from "../../hooks/config-store";
import { useHeaderText } from "../../hooks/use-tenant-text";
import { useOnline } from "../../hooks/use-online";
import { useT } from "../../i18n";
import { LanguageSwitcher } from "./language-switcher";

interface ChatHeaderProps {
  onToggleCallWindow?: () => void;
  onLogout?: () => void;
  sessionActive?: boolean;
}

const FALLBACK_AVATAR = "https://res.cloudinary.com/dctqloe37/image/upload/v1752147771/agent_ohofti.jpg";

const ACTION_CLASS =
  "mimin:flex mimin:h-8 mimin:w-8 mimin:items-center mimin:justify-center mimin:rounded-full mimin:cursor-pointer mimin:transition-colors mimin:hover:bg-black/10 mimin:focus-visible:outline-2 mimin:focus-visible:outline-current mimin:disabled:opacity-50 mimin:disabled:cursor-not-allowed";

export const ChatHeader: React.FC<ChatHeaderProps> = ({
  onToggleCallWindow,
  onLogout,
  sessionActive = true,
}) => {
  const t = useT();
  const online = useOnline();
  const { config } = useConfigStore();
  const { title, description } = useHeaderText();

  const header = config?.theme?.chatWindow?.header;
  const background = config?.theme?.chatWindow?.chrome?.backgroundColor || header?.backgroundColor || "#0096a2";
  const foreground = header?.color || "#ffffff";
  const closeColor = header?.closeColorButton || foreground;
  const canCall = config?.data?.enable_voice ?? config?.theme?.chatWindow?.isActiveCall;

  return (
    <header
      className="mimin:relative mimin:z-10 mimin:flex mimin:shrink-0 mimin:items-center mimin:gap-3 mimin:px-3 mimin:py-3"
      style={{ backgroundColor: background, color: foreground }}
    >
      <div className="mimin:flex mimin:h-10 mimin:w-10 mimin:shrink-0 mimin:items-center mimin:justify-center mimin:overflow-hidden mimin:rounded-full mimin:border mimin:border-white mimin:bg-white">
        <img
          src={header?.avatarSrc || FALLBACK_AVATAR}
          alt=""
          onError={(e) => {
            const target = e.currentTarget;
            target.onerror = null;
            target.src = FALLBACK_AVATAR;
          }}
          className="mimin:h-full mimin:w-full mimin:object-cover"
        />
      </div>

      <div className="mimin:min-w-0 mimin:flex-1">
        <h3 className="mimin:truncate mimin:text-[15px] mimin:font-semibold mimin:leading-tight">
          {title || t("header.fallback_title")}
        </h3>
        <p
          className="mimin:mt-0.5 mimin:truncate mimin:text-[12px] mimin:leading-tight"
          title={sessionActive ? undefined : t("header.session_ended")}
        >
          {description || t("header.ready")}
          {!sessionActive && <span className="mimin:sr-only">{t("header.session_ended")}</span>}
        </p>
      </div>

      <div className="mimin:flex mimin:items-center">
        <LanguageSwitcher color={foreground} />

        {canCall && onToggleCallWindow && (
          <button
            type="button"
            className={ACTION_CLASS}
            style={{ color: header?.voiceAIColorButton || foreground }}
            onClick={onToggleCallWindow}
            disabled={!online}
            title={online ? t("call.title_call") : t("call.offline")}
            aria-label={t("call.title_call")}
          >
            <MdPhone className="mimin:h-5 mimin:w-5" aria-hidden />
          </button>
        )}
        {onLogout && (
          <button
            type="button"
            className={ACTION_CLASS}
            style={{ color: closeColor }}
            onClick={onLogout}
            title={t("call.logout")}
            aria-label={t("call.logout")}
          >
            <LogOut className="mimin:h-5 mimin:w-5" aria-hidden />
          </button>
        )}
      </div>
    </header>
  );
};
