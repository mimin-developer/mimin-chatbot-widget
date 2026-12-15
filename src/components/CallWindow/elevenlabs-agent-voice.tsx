import React, { useEffect, useRef, useState } from "react";
import { MdPhone } from "react-icons/md";
import { motion, type Variants } from "framer-motion";
import { useConversation } from "@elevenlabs/react";
import { childVariants, containerVariants, hangUpButtonVariants } from "./animate";
import { useConfigStore } from "../../hooks/config-store";
import { useHeaderText } from "../../hooks/use-tenant-text";
import { useT } from "../../i18n";
import { API } from "../../services";
import { formatAudioCurrentTime, getApiErrorMessage } from "../../utils";

interface ElevenLabsAgentVoiceProps {
  onToggleCallWindow: () => void;
  phone: string;
}

/** Panel panggilan ElevenLabs. Dipasang hanya selama panel terlihat. */
export const ElevenLabsAgentVoiceLayout: React.FC<ElevenLabsAgentVoiceProps> = ({ onToggleCallWindow, phone }) => {
  const t = useT();
  const header = useHeaderText();
  const { config } = useConfigStore();
  const [seconds, setSeconds] = useState(0);
  const [isStarted, setIsStarted] = useState(false);
  const [callError, setCallError] = useState<string | null>(null);
  const conversation = useConversation();
  const conversationRef = useRef(conversation);

  useEffect(() => {
    conversationRef.current = conversation;
  });

  useEffect(() => {
    let cancelled = false;
    // Ditunda satu tick supaya StrictMode tidak membuka dua percakapan
    const timer = setTimeout(async () => {
      try {
        const res = await API("axios", "customer")({
          url: `/v1/setting/eleven-labs/get-token/${config?.credentials?.username}`,
          method: "GET",
          headers: { "x-api-key": config?.credentials?.apiKey || "" },
        });
        // Hanya untuk meminta izin; SDK membuka mikrofonnya sendiri
        const permission = await navigator.mediaDevices.getUserMedia({ audio: true });
        permission.getTracks().forEach((track) => track.stop());
        if (cancelled) return;

        await conversationRef.current.startSession({
          connectionType: "webrtc",
          conversationToken: res.data.token,
          userId: phone,
        });
        if (cancelled) await conversationRef.current.endSession();
        else setIsStarted(true);
      } catch (error) {
        console.error("Failed to start ElevenLabs call:", error);
        if (!cancelled) setCallError(getApiErrorMessage(error, ""));
      }
    }, 0);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      conversationRef.current.endSession().catch(() => {});
    };
  }, [config?.credentials?.username, config?.credentials?.apiKey, phone]);

  useEffect(() => {
    if (!isStarted) return;
    const interval = setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => clearInterval(interval);
  }, [isStarted]);

  const failed = callError !== null;

  return (
    <motion.div
      className="mimin:absolute mimin:inset-0 mimin:bg-white mimin:z-10"
      initial={false}
      animate="visible"
      variants={containerVariants as Variants}
    >
      <div className="mimin:flex mimin:h-full mimin:flex-col mimin:items-center mimin:justify-center mimin:overflow-y-auto mimin:px-6 mimin:py-10">
        <h4 className="mimin:text-[#0096a2] mimin:text-xl mimin:font-bold mimin:uppercase mimin:mb-6">
          {failed ? t("call_screen.call_failed") : isStarted ? t("launcher.in_call") : t("call_screen.connecting")}
        </h4>

        <div className="mimin:flex mimin:h-[204px] mimin:w-[204px] mimin:items-center mimin:justify-center mimin:rounded-full mimin:bg-gradient-to-br mimin:from-[#0096a2]/30 mimin:to-[#f26075]/30">
          <div className="mimin:flex mimin:h-32 mimin:w-32 mimin:items-center mimin:justify-center mimin:rounded-full mimin:bg-gradient-to-br mimin:from-[#0096a2]/60 mimin:to-[#f26075]/60">
            {isStarted && (
              <span className="mimin:text-xs mimin:capitalize mimin:tracking-wide mimin:text-white mimin:animate-pulse">
                {t(conversation.isSpeaking ? "call_screen.speaking" : "call_screen.listening")}
              </span>
            )}
          </div>
        </div>

        {failed && (
          <p className="mimin:mt-4 mimin:max-w-[280px] mimin:break-words mimin:rounded-lg mimin:bg-red-50 mimin:px-3 mimin:py-2 mimin:text-center mimin:text-xs mimin:text-red-600">
            {callError || t("call_screen.connect_failed")}
          </p>
        )}

        <p className="mimin:mt-5 mimin:text-base mimin:font-bold mimin:text-[#0096a2]">
          {header.title || t("header.fallback_title")}
        </p>
        <p className="mimin:text-sm mimin:font-medium mimin:text-[#0096a2]">{formatAudioCurrentTime(seconds)}</p>

        <div className="mimin:my-6 mimin:h-[1.5px] mimin:w-full mimin:bg-gray-200" />

        <motion.div variants={childVariants as Variants}>
          <motion.button
            type="button"
            aria-label={t("call_screen.end")}
            className="mimin:flex mimin:h-[60px] mimin:w-[60px] mimin:cursor-pointer mimin:items-center mimin:justify-center mimin:rounded-full mimin:bg-gradient-to-br mimin:from-[#0096a2]/30 mimin:to-[#f26075]/30 mimin:p-4"
            variants={hangUpButtonVariants as Variants}
            initial="initial"
            whileHover="hover"
            whileTap="tap"
            onClick={onToggleCallWindow}
          >
            <MdPhone className="mimin:h-full mimin:w-full mimin:rotate-90 mimin:text-[#f26075]/90" />
          </motion.button>
        </motion.div>
      </div>
    </motion.div>
  );
};
