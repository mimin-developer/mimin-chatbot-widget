import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { MessageCircle, X } from "lucide-react";
import type { ReactNode } from "react";
import { useT } from "../../i18n";

interface LauncherButtonProps {
  open: boolean;
  onClick: () => void;
  backgroundColor?: string;
  textColor?: string;
  iconSrc?: string;
  /** Teks di samping ikon saat tertutup. Tanpa teks, tombolnya bulat. */
  label?: string;
  /** Penanda di atas tombol, mis. "In Call". */
  badge?: ReactNode;
}

/** Tombol pembuka widget; saat terbuka berubah menjadi (X), sama dengan widget web. */
export const LauncherButton = ({ open, onClick, backgroundColor, textColor, iconSrc, label, badge }: LauncherButtonProps) => {
  const t = useT();
  const reducedMotion = useReducedMotion();
  const titled = !open && !!label;
  const name = open ? t("header.close") : label || t("launcher.default_label");

  return (
    <div className="mimin:relative">
      <motion.button
        id="mimin-widget-btn-trigger"
        type="button"
        aria-label={name}
        aria-expanded={open}
        title={name}
        onClick={onClick}
        whileHover={reducedMotion ? undefined : { scale: 1.06 }}
        whileTap={reducedMotion ? undefined : { scale: 0.94 }}
        className={`mimin:flex mimin:h-12 mimin:items-center mimin:justify-center mimin:rounded-full mimin:border-0 mimin:shadow-lg mimin:cursor-pointer mimin:focus-visible:outline-3 mimin:focus-visible:outline-offset-3 mimin:focus-visible:outline-gray-900 ${titled ? "mimin:max-w-[260px] mimin:pl-3 mimin:pr-4" : "mimin:w-12"}`}
        style={{ backgroundColor: backgroundColor || "#0096a2", color: textColor || "#ffffff" }}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={open ? "close" : "chat"}
            className="mimin:flex mimin:min-w-0 mimin:items-center mimin:justify-center mimin:gap-2"
            initial={reducedMotion ? false : { opacity: 0, rotate: -35, scale: 0.75 }}
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0, rotate: 35, scale: 0.75 }}
            transition={{ duration: reducedMotion ? 0 : 0.16 }}
          >
            {open ? (
              <X className="mimin:h-[22px] mimin:w-[22px]" aria-hidden />
            ) : (
              <>
                {iconSrc ? (
                  <img src={iconSrc} alt="" className="mimin:h-[26px] mimin:w-[26px] mimin:flex-none mimin:object-contain" />
                ) : (
                  <MessageCircle className="mimin:h-[23px] mimin:w-[23px] mimin:flex-none" aria-hidden />
                )}
                {label && <span className="mimin:truncate mimin:text-[13px] mimin:font-semibold">{label}</span>}
              </>
            )}
          </motion.span>
        </AnimatePresence>
      </motion.button>
      {badge}
    </div>
  );
};

/** (X) melayang di pojok kanan atas panel. Induknya harus `relative`. */
export const FloatingCloseButton = ({ onClick }: { onClick: () => void }) => {
  const t = useT();

  return (
    <button
      type="button"
      aria-label={t("header.close")}
      title={t("header.close")}
      onClick={onClick}
      className="mimin:absolute mimin:-top-2 mimin:-right-2 mimin:z-10 mimin:grid mimin:h-7 mimin:w-7 mimin:place-items-center mimin:rounded-full mimin:border mimin:border-white/60 mimin:bg-white/75 mimin:p-0 mimin:text-gray-800 mimin:shadow-md mimin:ring-1 mimin:ring-black/10 mimin:backdrop-blur-md mimin:cursor-pointer mimin:hover:bg-white/90 mimin:active:scale-95 mimin:focus-visible:outline-3 mimin:focus-visible:outline-offset-3 mimin:focus-visible:outline-gray-900"
    >
      <X className="mimin:h-4 mimin:w-4" aria-hidden />
    </button>
  );
};
