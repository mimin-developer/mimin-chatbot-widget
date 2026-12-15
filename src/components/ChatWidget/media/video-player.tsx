import { useState } from "react";
import { createPortal } from "react-dom";
import { Download, Maximize2, Pause, Play, X } from "lucide-react";
import { useT } from "../../../i18n";
import { cn } from "../../../utils";
import { downloadFile } from "./download";
import { formatMediaTime, useMediaPlayer } from "./use-media-player";

const OVERLAY_BUTTON = "mimin:rounded mimin:bg-black/50 mimin:p-1.5 mimin:text-white mimin:cursor-pointer mimin:hover:bg-black/70";

const VideoPlayer = ({ src, name, isUser }: { src: string; name: string; isUser: boolean }) => {
  const t = useT();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const { ref, isPlaying, currentTime, duration, progress, toggle, seek } = useMediaPlayer<HTMLVideoElement>();
  const timeClass = cn("mimin:text-[11px] mimin:font-medium", isUser ? "mimin:text-white/80" : "mimin:text-gray-600");

  return (
    <div className="mimin:flex mimin:w-full mimin:min-w-0 mimin:flex-col mimin:gap-2">
      <div className="mimin:relative mimin:overflow-hidden mimin:rounded-lg mimin:bg-black/10">
        <video ref={ref} src={src} preload="metadata" playsInline onClick={toggle} className="mimin:aspect-video mimin:w-full mimin:object-cover" />
        {!isPlaying && (
          <button
            type="button"
            onClick={toggle}
            aria-label={t("media.play")}
            className="mimin:absolute mimin:left-1/2 mimin:top-1/2 mimin:flex mimin:h-11 mimin:w-11 mimin:-translate-x-1/2 mimin:-translate-y-1/2 mimin:items-center mimin:justify-center mimin:rounded-full mimin:bg-white/90 mimin:text-gray-800 mimin:shadow-lg mimin:cursor-pointer"
          >
            <Play className="mimin:h-5 mimin:w-5" />
          </button>
        )}
        <div className="mimin:absolute mimin:right-2 mimin:top-2 mimin:flex mimin:gap-1.5">
          <button type="button" className={OVERLAY_BUTTON} aria-label={t("media.download")} onClick={() => downloadFile(src, name)}>
            <Download className="mimin:h-3.5 mimin:w-3.5" />
          </button>
          <button
            type="button"
            className={OVERLAY_BUTTON}
            aria-label={t("media.fullscreen")}
            onClick={() => {
              ref.current?.pause();
              setIsFullscreen(true);
            }}
          >
            <Maximize2 className="mimin:h-3.5 mimin:w-3.5" />
          </button>
        </div>
      </div>
      <div className="mimin:flex mimin:items-center mimin:gap-2">
        <button type="button" onClick={toggle} aria-label={isPlaying ? t("media.pause") : t("media.play")} className={cn("mimin:cursor-pointer", timeClass)}>
          {isPlaying ? <Pause className="mimin:h-3.5 mimin:w-3.5" /> : <Play className="mimin:h-3.5 mimin:w-3.5" />}
        </button>
        <span className={timeClass}>{formatMediaTime(currentTime)}</span>
        <div onClick={seek} className={cn("mimin:relative mimin:h-1.5 mimin:flex-1 mimin:cursor-pointer mimin:rounded-full", isUser ? "mimin:bg-white/25" : "mimin:bg-gray-200")}>
          <div className={cn("mimin:absolute mimin:left-0 mimin:top-0 mimin:h-full mimin:rounded-full", isUser ? "mimin:bg-white/70" : "mimin:bg-gray-500")} style={{ width: `${progress}%` }} />
        </div>
        <span className={timeClass}>{formatMediaTime(duration)}</span>
      </div>

      {isFullscreen &&
        createPortal(
          <div className="mimin:fixed mimin:inset-0 mimin:z-[99999] mimin:flex mimin:items-center mimin:justify-center mimin:bg-black/90 mimin:p-4" onClick={() => setIsFullscreen(false)}>
            <video src={src} controls autoPlay playsInline onClick={(e) => e.stopPropagation()} className="mimin:max-h-[85vh] mimin:w-full mimin:max-w-5xl mimin:rounded-lg" />
            <button type="button" aria-label={t("media.close")} className="mimin:fixed mimin:right-4 mimin:top-4 mimin:rounded-full mimin:bg-black/50 mimin:p-2.5 mimin:text-white mimin:cursor-pointer" onClick={() => setIsFullscreen(false)}>
              <X className="mimin:h-6 mimin:w-6" />
            </button>
          </div>,
          document.body,
        )}
    </div>
  );
};

export default VideoPlayer;
