import React from "react";
import { format, isValid } from "date-fns";
import {
  Bot,
  CircleUserRound,
  Clock,
  AlertCircle,
  Check,
  RefreshCw,
  LoaderCircle,
  X,
  CornerUpLeft,
  Paperclip,
} from "lucide-react";
import DOMPurify from "dompurify";
import { useConfigStore } from "../../hooks/config-store";
import { useHeaderText } from "../../hooks/use-tenant-text";
import { useT } from "../../i18n";
import { cn } from "../../utils";
import { isDarkColor } from "../../utils/appearance";
import { processMessage, getMessageStyleVars } from "../../utils/message-parser";
import type { MediaItem } from "../../types";
import { MediaItemRenderer } from "./media/media-item-renderer";

interface BubbleChatProps {
  message?: string;
  media?: MediaItem[];
  isUser?: boolean;
  date: string | Date;
  isError?: boolean;
  status?: "pending" | "sending" | "sent" | "failed";
  isUploading?: boolean;
  isGroupStart?: boolean;
  isGroupEnd?: boolean;
  onRetry?: () => void;
  onCancel?: () => void;
  onReply?: () => void;
  context?: {
    id: string;
    direction: "incoming" | "outgoing";
    text: string;
    file: string;
    file_name: string;
  };
}

const HIGHLIGHT_CLASSES = ["mimin:ring-2", "mimin:ring-cyan-500", "mimin:ring-offset-1", "mimin:scale-[1.02]"];

const CORNER_BUTTON =
  "mimin:absolute mimin:-top-2 mimin:-right-2 mimin:z-10 mimin:flex mimin:h-6 mimin:w-6 mimin:items-center mimin:justify-center mimin:rounded-full mimin:border mimin:bg-white mimin:shadow-sm mimin:cursor-pointer";

const BubbleChat: React.FC<BubbleChatProps> = ({
  message,
  media,
  isUser = false,
  date,
  isError = false,
  status,
  isUploading = false,
  isGroupStart = true,
  isGroupEnd = true,
  onRetry,
  onCancel,
  onReply,
  context,
}) => {
  const t = useT();
  const { config } = useConfigStore();
  const { title } = useHeaderText();

  const hasMedia = !!media?.length;
  if (!message && !hasMedia && !isUploading) return null;

  const isFailed = isError || status === "failed";
  const isPending = status === "pending" || isUploading;
  const theme = config?.theme?.chatWindow;
  const background = isFailed
    ? "#dc2626"
    : (isUser ? theme?.userMessage?.backgroundColor || "#0096a2" : theme?.botMessage?.backgroundColor || "#ffffff");
  const foreground = isFailed
    ? "#ffffff"
    : (isUser ? theme?.userMessage?.textColor || "#ffffff" : theme?.botMessage?.textColor || "#0096a2");
  const metaColor = theme?.body?.textSecondary || (isDarkColor(theme?.body?.backgroundColor) ? "#ffffff" : "#6b7280");
  const sentAt = new Date(date);

  const handleContextClick = () => {
    if (!context) return;
    const element = document.getElementById(`msg-${context.id}`);
    if (!element) return;
    element.scrollIntoView({ behavior: "smooth", block: "center" });
    const bubble = element.querySelector(".message-bubble-content");
    if (bubble) {
      bubble.classList.add(...HIGHLIGHT_CLASSES);
      setTimeout(() => bubble.classList.remove(...HIGHLIGHT_CLASSES), 1500);
    }
  };

  const StatusIcon = isUploading ? LoaderCircle : isPending ? Clock : isFailed ? AlertCircle : Check;

  return (
    <div className={cn("mimin:group mimin:flex mimin:w-full mimin:items-end mimin:gap-2", isUser ? "mimin:flex-row-reverse" : "mimin:flex-row")}>
      {isGroupStart ? (
        <div
          className="mimin:flex mimin:h-8 mimin:w-8 mimin:shrink-0 mimin:items-center mimin:justify-center mimin:self-start mimin:overflow-hidden mimin:rounded-full"
          style={{ backgroundColor: background, color: foreground }}
        >
          {isUser ? (
            <CircleUserRound className="mimin:h-5 mimin:w-5" aria-hidden />
          ) : theme?.header?.avatarSrc ? (
            <img src={theme.header.avatarSrc} alt="" className="mimin:h-full mimin:w-full mimin:object-cover" />
          ) : (
            <Bot className="mimin:h-5 mimin:w-5" aria-hidden />
          )}
        </div>
      ) : (
        <span className="mimin:w-8 mimin:shrink-0" aria-hidden />
      )}

      <div className={cn("mimin:flex mimin:min-w-0 mimin:max-w-[calc(100%-4.5rem)] mimin:flex-col mimin:gap-1", isUser ? "mimin:items-end" : "mimin:items-start")}>
        <div
          className={cn(
            "mimin:relative message-bubble-content mimin:min-w-0 mimin:max-w-full mimin:border mimin:border-black/5 mimin:px-3 mimin:py-2 mimin:transition-all mimin:duration-300 mimin:rounded-[var(--wc-radius-inner,1rem)]",
            (hasMedia || isUploading) && "mimin:w-[220px]",
            isGroupEnd && (isUser ? "mimin:rounded-br-[var(--wc-radius-tail,0.375rem)]" : "mimin:rounded-bl-[var(--wc-radius-tail,0.375rem)]"),
            isPending && "mimin:opacity-70",
          )}
          style={{ backgroundColor: background, color: foreground }}
        >
          {isUploading && onCancel && (
            <button type="button" className={cn(CORNER_BUTTON, "mimin:border-red-200 mimin:text-red-600")} onClick={onCancel} title={t("bubble.cancel_upload")} aria-label={t("bubble.cancel_upload")}>
              <X className="mimin:h-3.5 mimin:w-3.5" strokeWidth={3} />
            </button>
          )}
          {isFailed && onRetry && (
            <button type="button" className={cn(CORNER_BUTTON, "mimin:border-gray-200 mimin:text-gray-700")} onClick={onRetry} title={t("bubble.retry")} aria-label={t("bubble.retry")}>
              <RefreshCw className="mimin:h-3.5 mimin:w-3.5" strokeWidth={3} />
            </button>
          )}
          {onReply && !isUploading && !isFailed && !isPending && (
            <button
              type="button"
              onClick={onReply}
              title={t("bubble.reply")}
              aria-label={t("bubble.reply")}
              className={cn(
                "mimin:absolute mimin:top-1/2 mimin:-translate-y-1/2 mimin:rounded-full mimin:border mimin:border-gray-200 mimin:bg-white mimin:p-1.5 mimin:text-gray-600 mimin:shadow-sm mimin:cursor-pointer mimin:transition-opacity mimin:opacity-0 mimin:group-hover:opacity-100 mimin:focus-visible:opacity-100 mimin:[@media(hover:none)]:opacity-100",
                isUser ? "mimin:-left-9" : "mimin:-right-9",
              )}
            >
              <CornerUpLeft className="mimin:h-3.5 mimin:w-3.5" aria-hidden />
            </button>
          )}

          {context && (
            <div
              onClick={handleContextClick}
              className={cn(
                "mimin:mb-2 mimin:flex mimin:flex-col mimin:gap-0.5 mimin:rounded mimin:border-l-4 mimin:p-2 mimin:cursor-pointer mimin:select-none",
                isUser ? "mimin:bg-white/10 mimin:border-white/40" : "mimin:bg-black/5 mimin:border-gray-300",
              )}
            >
              <span className="mimin:text-[11px] mimin:font-semibold">
                {context.direction === "incoming" ? t("bubble.you") : title || t("bubble.bot")}
              </span>
              {context.text && <span className="mimin:line-clamp-2 mimin:text-[12px] mimin:leading-snug">{context.text}</span>}
              {context.file && (
                <span className="mimin:flex mimin:items-center mimin:gap-1 mimin:text-[11px]">
                  <Paperclip className="mimin:h-3 mimin:w-3 mimin:shrink-0" aria-hidden />
                  <span className="mimin:truncate">{context.file_name || t("bubble.attachment")}</span>
                </span>
              )}
            </div>
          )}

          {isUploading && (
            <div className="mimin:mb-2 mimin:h-1 mimin:w-full mimin:overflow-hidden mimin:rounded-full mimin:bg-black/10">
              <div className="mimin:h-full mimin:w-2/5 mimin:rounded-full mimin:bg-current mimin:opacity-40" style={{ animation: "uploading-shimmer 1.5s ease-in-out infinite" }} />
            </div>
          )}

          {hasMedia && (
            <div className={cn("mimin:flex mimin:flex-col mimin:gap-2", message && "mimin:mb-2")}>
              {media.map((item, index) => (
                <MediaItemRenderer key={index} item={item} isUser={isUser} />
              ))}
            </div>
          )}

          {message && (
            <div
              className="mimin:text-sm mimin:leading-relaxed mimin:break-words"
              style={getMessageStyleVars(isUser, config)}
              dangerouslySetInnerHTML={{
                __html: DOMPurify.sanitize(processMessage(message), {
                  ALLOWED_TAGS: ["a", "strong", "em", "code", "br"],
                  ALLOWED_ATTR: ["href", "target", "rel", "class"],
                }),
              }}
            />
          )}
        </div>

        {(isGroupEnd || isFailed) && (
          <div className="mimin:flex mimin:items-center mimin:gap-1 mimin:text-[10px]" style={{ color: isFailed ? "#dc2626" : metaColor }}>
            {isFailed && <span className="mimin:font-medium">{t("bubble.send_failed")}</span>}
            {!isUploading && isValid(sentAt) && <span>{format(sentAt, "HH:mm")}</span>}
            {isUser && (status || isPending || isFailed) && (
              <StatusIcon className={cn("mimin:h-3 mimin:w-3", isUploading && "mimin:animate-spin")} aria-hidden />
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default BubbleChat;
