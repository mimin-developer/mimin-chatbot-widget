import { Music, Pause, Play } from "lucide-react";
import { useT } from "../../../i18n";
import { cn } from "../../../utils";
import { formatMediaTime, useMediaPlayer } from "./use-media-player";

const AudioPlayer = ({ src, isUser }: { src: string; isUser: boolean }) => {
  const t = useT();
  const { ref, isPlaying, currentTime, duration, progress, toggle, seek } = useMediaPlayer<HTMLAudioElement>();

  return (
    <div className="mimin:flex mimin:w-full mimin:min-w-0 mimin:items-center mimin:gap-2 mimin:py-1">
      <audio ref={ref} src={src} preload="metadata" className="mimin:hidden" />
      <button
        type="button"
        onClick={toggle}
        aria-label={isPlaying ? t("media.pause") : t("media.play")}
        className={cn(
          "mimin:flex mimin:h-9 mimin:w-9 mimin:shrink-0 mimin:items-center mimin:justify-center mimin:rounded-full mimin:cursor-pointer",
          isUser ? "mimin:bg-white/20 mimin:text-white" : "mimin:bg-gray-200 mimin:text-gray-700",
        )}
      >
        {isPlaying ? <Pause className="mimin:h-4 mimin:w-4" /> : <Play className="mimin:h-4 mimin:w-4" />}
      </button>
      <div className="mimin:flex mimin:flex-1 mimin:flex-col mimin:gap-1.5">
        <span className={cn("mimin:text-[11px] mimin:font-medium", isUser ? "mimin:text-white/80" : "mimin:text-gray-600")}>
          {formatMediaTime(currentTime)} / {formatMediaTime(duration)}
        </span>
        <div
          onClick={seek}
          className={cn("mimin:relative mimin:h-1.5 mimin:cursor-pointer mimin:rounded-full", isUser ? "mimin:bg-white/25" : "mimin:bg-gray-200")}
        >
          <div
            className={cn("mimin:absolute mimin:left-0 mimin:top-0 mimin:h-full mimin:rounded-full", isUser ? "mimin:bg-white/70" : "mimin:bg-gray-500")}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
      <Music className={cn("mimin:h-5 mimin:w-5 mimin:shrink-0", isUser ? "mimin:text-white" : "mimin:text-gray-500")} aria-hidden />
    </div>
  );
};

export default AudioPlayer;
