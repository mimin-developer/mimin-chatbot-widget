import React from "react";
import { format } from "date-fns";
import { enUS, id as localeId } from "date-fns/locale";
import { MessageCircleMore, TriangleAlert } from "lucide-react";
import type { Interaction, Message } from "../../types";
import BubbleChat from "./bubble-chat";
import type { ReplyMessageInfo } from "./form-send";
import { useConfigStore } from "../../hooks/config-store";
import { useHeaderText } from "../../hooks/use-tenant-text";
import { useLocaleStore, useT } from "../../i18n";
import { isDarkColor } from "../../utils/appearance";
import { resolveLocalizedText } from "../../utils/localized-text";
import { buildTimeline, type TimelineEntry } from "../../utils/message-groups";
import { cn } from "../../utils";

interface RenderedBubble {
  key: string;
  interactionId: string;
  isUser: boolean;
  message: Message;
  date: Date;
}

const hasContent = (message?: Message | null) =>
  !!message && (!!message.content || !!message.media?.length || !!message.isUploading);

export const ChatContent: React.FC<{
  messages: Interaction[];
  currentResponseMsg: string;
  loading: boolean;
  fetching: boolean;
  sessionActive?: boolean;
  onRetryMessage?: (tempId: string) => void;
  onCancelMessage?: (tempId: string) => void;
  onReplyMessage?: (msg: ReplyMessageInfo) => void;
}> = ({
  messages,
  currentResponseMsg,
  loading,
  fetching,
  sessionActive,
  onRetryMessage,
  onCancelMessage,
  onReplyMessage,
}) => {
  const bottomRef = React.useRef<HTMLDivElement>(null);
  const t = useT();
  const locale = useLocaleStore((state) => state.locale);
  const { config } = useConfigStore();
  const { title } = useHeaderText();

  // Latar area chat dipilih tenant: kalau gelap, teks bawaan dibalik jadi terang
  const body = config?.theme?.chatWindow?.body;
  const onDarkBody = isDarkColor(body?.backgroundColor);
  const secondaryStyle = body?.textSecondary ? { color: body.textSecondary } : undefined;
  const mutedClass = onDarkBody ? "mimin:text-white" : "mimin:text-gray-500";

  const sessionEnded = config?.theme?.chatWindow?.sessionEnded;
  const sessionEndedTitle =
    resolveLocalizedText({ en: sessionEnded?.title, id: sessionEnded?.titleId }, locale) ??
    t("session_ended.title");
  const sessionEndedDescription =
    resolveLocalizedText({ en: sessionEnded?.description, id: sessionEnded?.descriptionId }, locale) ??
    t("session_ended.description");

  React.useEffect(() => {
    const timer = setTimeout(() => {
      bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }, 200);
    return () => clearTimeout(timer);
  }, [currentResponseMsg, messages.length]);

  const getMessageContext = (contextId?: string, existingContext?: Message["context"]) => {
    if (!contextId) return undefined;
    if (existingContext && (existingContext.text || existingContext.file)) return existingContext;
    const found = messages.find((m) => m.id === contextId);
    const source = found?.human || found?.ai;
    if (!found || !source) return existingContext;

    return {
      id: contextId,
      direction: found.human ? ("incoming" as const) : ("outgoing" as const),
      text: source.content || "",
      file: source.media?.[0]?.data || "",
      file_name: source.media?.[0]?.name || "",
    };
  };

  // `messages` urut terbaru dulu; dibalik supaya urut seperti yang dibaca pengunjung
  const bubbles = React.useMemo<RenderedBubble[]>(
    () =>
      [...messages].reverse().flatMap((interaction) => {
        const date = new Date(interaction.date);
        const base = { interactionId: interaction.id, date };
        const list: RenderedBubble[] = [];
        if (hasContent(interaction.human))
          list.push({ ...base, key: `${interaction.id}-human`, isUser: true, message: interaction.human! });
        if (hasContent(interaction.ai))
          list.push({ ...base, key: `${interaction.id}-ai`, isUser: false, message: interaction.ai! });
        return list;
      }),
    [messages],
  );

  const dayLabel = (label: Extract<TimelineEntry, { type: "day" }>["label"]) =>
    label instanceof Date
      ? format(label, "d MMMM yyyy", { locale: locale === "id" ? localeId : enUS })
      : t(`day.${label}`);

  const isInitialLoad = fetching && bubbles.length === 0;
  const isEmpty = !fetching && bubbles.length === 0 && !loading && !currentResponseMsg;

  return (
    <div
      className="mimin:relative mimin:min-h-0 mimin:flex-1 mimin:overflow-y-auto mimin:overscroll-contain mimin:px-3 mimin:py-4"
      style={{ overflowAnchor: "none" }}
    >
      {isInitialLoad && (
        <div className="mimin:flex mimin:flex-col mimin:gap-4" aria-hidden>
          <div className="mimin:h-14 mimin:w-3/5 mimin:animate-pulse mimin:rounded-xl mimin:bg-black/5" />
          <div className="mimin:ml-auto mimin:h-10 mimin:w-2/5 mimin:animate-pulse mimin:rounded-xl mimin:bg-black/5" />
          <div className="mimin:h-16 mimin:w-3/4 mimin:animate-pulse mimin:rounded-xl mimin:bg-black/5" />
        </div>
      )}

      {isEmpty && (
        <div className="mimin:flex mimin:h-full mimin:flex-col mimin:items-center mimin:justify-center mimin:px-6 mimin:text-center">
          <div className="mimin:flex mimin:h-12 mimin:w-12 mimin:items-center mimin:justify-center mimin:rounded-2xl mimin:border mimin:border-black/5 mimin:bg-white">
            <MessageCircleMore className="mimin:h-5 mimin:w-5 mimin:text-gray-500" aria-hidden />
          </div>
          <p className={cn("mimin:mt-4 mimin:text-[15px] mimin:font-medium", onDarkBody && "mimin:text-white")}>
            {t("empty.title")}
          </p>
          <p className={cn("mimin:mt-1 mimin:text-[13px] mimin:leading-relaxed", mutedClass)}>
            {t("empty.description")}
          </p>
        </div>
      )}

      <div className="mimin:flex mimin:flex-col mimin:gap-2">
        {buildTimeline(bubbles).map((entry) => {
          if (entry.type === "day") {
            return (
              <div key={`day-${String(entry.label)}`} className="mimin:my-2 mimin:flex mimin:items-center mimin:gap-3" role="separator">
                <span className="mimin:h-px mimin:flex-1 mimin:bg-black/10" />
                <span className={cn("mimin:text-[11px] mimin:font-medium", mutedClass)} style={secondaryStyle}>
                  {dayLabel(entry.label)}
                </span>
                <span className="mimin:h-px mimin:flex-1 mimin:bg-black/10" />
              </div>
            );
          }

          const bubble = bubbles[entry.index];
          return (
            <div key={bubble.key} id={`msg-${bubble.interactionId}`} className={entry.startsGroup ? "mimin:mt-1" : "mimin:-mt-1"}>
              <BubbleChat
                message={bubble.message.content}
                media={bubble.message.media}
                isUser={bubble.isUser}
                date={bubble.date}
                isError={bubble.message.isError}
                status={bubble.message.status}
                isUploading={bubble.message.isUploading}
                isGroupStart={entry.startsGroup}
                isGroupEnd={entry.endsGroup}
                onRetry={
                  onRetryMessage && bubble.isUser && bubble.message._tempId
                    ? () => onRetryMessage(bubble.message._tempId!)
                    : undefined
                }
                onCancel={
                  onCancelMessage && bubble.isUser && bubble.message._tempId
                    ? () => onCancelMessage(bubble.message._tempId!)
                    : undefined
                }
                onReply={
                  onReplyMessage
                    ? () =>
                        onReplyMessage({
                          id: bubble.interactionId,
                          text: bubble.message.content || "",
                          sender: bubble.isUser ? t("bubble.you") : title || t("bubble.bot"),
                          isUser: bubble.isUser,
                          file_name: bubble.message.media?.[0]?.name,
                        })
                    : undefined
                }
                context={getMessageContext(bubble.message.context_id, bubble.message.context)}
              />
            </div>
          );
        })}

        {!fetching && currentResponseMsg && messages.length > 0 && !messages[0]?.ai && (
          <BubbleChat message={currentResponseMsg} isUser={false} date={new Date()} />
        )}

        {/* Pengunjung baru belum punya percakapan; jangan tampilkan "sesi berakhir" di layar kosong */}
        {!sessionActive && bubbles.length > 0 && !loading && !fetching && (
          <div
            className="mimin:mt-2 mimin:flex mimin:items-start mimin:gap-3 mimin:rounded-xl mimin:border mimin:border-amber-200 mimin:bg-amber-50 mimin:px-3 mimin:py-3"
            role="status"
          >
            <TriangleAlert className="mimin:mt-0.5 mimin:h-4 mimin:w-4 mimin:shrink-0 mimin:text-amber-600" aria-hidden />
            <div>
              <p className="mimin:text-[13px] mimin:font-medium mimin:text-amber-900">{sessionEndedTitle}</p>
              <p className="mimin:mt-0.5 mimin:text-[12px] mimin:leading-relaxed mimin:text-amber-800">{sessionEndedDescription}</p>
            </div>
          </div>
        )}
      </div>

      <div ref={bottomRef} id="bottom-ref" className="mimin:h-2" />
    </div>
  );
};
