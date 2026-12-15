import React from "react";
import { useConfigStore } from "../../hooks/config-store";
import { useLocaleStore, useT } from "../../i18n";
import { localizeSavedDefault } from "../../utils/localized-defaults";
import { resolveLocalizedTextKeepEmpty } from "../../utils/localized-text";
import FormSend, { type ReplyMessageInfo } from "./form-send";

interface ChatInputProps {
  onSendMessage: (
    message: string,
    media?: { type: string; name: string; data: string }[],
    replyToId?: string
  ) => void;
  onCancelSendMessage: () => void;
  loading: boolean;
  fetching: boolean;
  replyToMessage?: ReplyMessageInfo | null;
  onCancelReply?: () => void;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  onSendMessage,
  onCancelSendMessage,
  loading,
  fetching,
  replyToMessage,
  onCancelReply,
}) => {
  const t = useT();
  const locale = useLocaleStore((state) => state.locale);
  const { config } = useConfigStore();
  const textInput = config?.theme?.chatWindow?.textInput;
  // "" tersimpan berarti footer sengaja disembunyikan tenant (kecuali versi ID terisi)
  const footerText = resolveLocalizedTextKeepEmpty({ en: textInput?.footerText, id: textInput?.footerTextId }, locale);

  return (
    <div
      className="mimin:px-2 mimin:py-2 mimin:max-h-full"
      style={{
        backgroundColor:
          config?.theme?.chatWindow?.chrome?.backgroundColor || textInput?.backgroundColor || "#0096a2",
        overflowAnchor: "none",
      }}
    >
      <FormSend
        onSendMessage={onSendMessage}
        onCancelSend={onCancelSendMessage}
        loading={loading}
        disabled={fetching}
        replyToMessage={replyToMessage}
        onCancelReply={onCancelReply}
      />
      {footerText !== "" && (
        <p
          className="mimin:text-[10px] mimin:tracking-wide mimin:text-center mimin:mt-1"
          style={{ color: textInput?.footerTextColor || "#ffffff" }}
        >
          {localizeSavedDefault(footerText, "footer", t("composer.powered_by")) || t("composer.footer_default")}
        </p>
      )}
    </div>
  );
};
