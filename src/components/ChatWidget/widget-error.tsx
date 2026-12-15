import { useState } from "react";
import { RefreshCw, WifiOff } from "lucide-react";
import { useT } from "../../i18n";
import { FloatingCloseButton, LauncherButton } from "./launcher";

export const WidgetError = ({ onRetry }: { onRetry: () => void }) => {
  const t = useT();

  return (
    <div role="alert" className="mimin:flex mimin:h-full mimin:flex-col mimin:items-center mimin:justify-center mimin:gap-2 mimin:p-6 mimin:text-center">
      <WifiOff className="mimin:h-6 mimin:w-6 mimin:text-gray-500" aria-hidden />
      <p className="mimin:text-[15px] mimin:font-medium mimin:text-gray-800">{t("error.title")}</p>
      <p className="mimin:text-[13px] mimin:text-gray-500">{t("error.description")}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mimin:mt-2 mimin:flex mimin:items-center mimin:gap-2 mimin:rounded-full mimin:bg-[#0096a2] mimin:px-4 mimin:py-2 mimin:text-sm mimin:font-medium mimin:text-white mimin:cursor-pointer"
      >
        <RefreshCw className="mimin:h-4 mimin:w-4" aria-hidden />
        {t("error.retry")}
      </button>
    </div>
  );
};

/** Gagal sebelum tema termuat: hanya tombol yang muncul, errornya baru tampil saat dibuka. */
export const InitErrorLauncher = ({ onRetry }: { onRetry: () => void }) => {
  const t = useT();
  const [open, setOpen] = useState(false);

  return (
    <div className="mimin:fixed mimin:bottom-6 mimin:right-6 mimin:z-[9999] mimin:flex mimin:flex-col mimin:items-end mimin:gap-4">
      {open && (
        <div className="mimin:relative mimin:w-72 mimin:rounded-xl mimin:border mimin:border-gray-200 mimin:bg-white mimin:shadow-lg">
          <FloatingCloseButton onClick={() => setOpen(false)} />
          <WidgetError onRetry={onRetry} />
        </div>
      )}
      <LauncherButton open={open} onClick={() => setOpen((value) => !value)} />
    </div>
  );
};
