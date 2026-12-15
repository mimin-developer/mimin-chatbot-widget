import { useEffect, useRef, useState, type MouseEvent } from "react";

/** Hanya satu audio/video yang berbunyi pada satu waktu. */
let activeElement: HTMLMediaElement | null = null;

export const formatMediaTime = (time: number) =>
  `${Math.floor(time / 60)}:${String(Math.floor(time % 60)).padStart(2, "0")}`;

export function useMediaPlayer<T extends HTMLMediaElement>() {
  const ref = useRef<T>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const media = ref.current;
    if (!media) return;
    const sync = () => {
      setCurrentTime(media.currentTime);
      if (Number.isFinite(media.duration)) setDuration(media.duration);
    };
    const onPlay = () => {
      if (activeElement && activeElement !== media) activeElement.pause();
      activeElement = media;
      setIsPlaying(true);
    };
    const onStop = () => setIsPlaying(false);
    const events = ["loadedmetadata", "durationchange", "timeupdate"] as const;
    events.forEach((name) => media.addEventListener(name, sync));
    media.addEventListener("play", onPlay);
    media.addEventListener("pause", onStop);
    media.addEventListener("ended", onStop);
    if (media.readyState >= 1) sync();
    return () => {
      events.forEach((name) => media.removeEventListener(name, sync));
      media.removeEventListener("play", onPlay);
      media.removeEventListener("pause", onStop);
      media.removeEventListener("ended", onStop);
      media.pause();
    };
  }, []);

  const toggle = () => {
    const media = ref.current;
    if (!media) return;
    if (media.paused) media.play().catch(() => {});
    else media.pause();
  };

  const seek = (event: MouseEvent<HTMLElement>) => {
    const media = ref.current;
    if (!media || !duration) return;
    const rect = event.currentTarget.getBoundingClientRect();
    media.currentTime = ((event.clientX - rect.left) / rect.width) * duration;
  };

  return { ref, isPlaying, currentTime, duration, progress: duration ? (currentTime / duration) * 100 : 0, toggle, seek };
}
