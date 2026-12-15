import { ArrowRight } from "lucide-react";
import type { GreetingLayout } from "../../../utils/composer";

/**
 * Empat gaya layar sapaan `/chatbot-ui` (gaya flat). Tanpa varian `sm:`: kotak widget
 * selalu sempit, sedangkan `sm:` mengikuti lebar layar situs pelanggan.
 */
export interface GreetingScreenProps {
  brand: string;
  /** Warna teks di atas warna merek */
  onBrand: string;
  avatarSrc: string;
  fallbackAvatarSrc: string;
  name: string;
  description?: string;
  title?: string;
  greetingDescription?: string;
  startLabel: string;
  onStart: () => void;
}

const INK = "#101114";
const BUTTON =
  "mimin:flex mimin:items-center mimin:justify-center mimin:gap-2 mimin:rounded-[var(--wc-radius-inner,1rem)] mimin:px-5 mimin:py-3.5 mimin:text-[15px] mimin:font-medium mimin:cursor-pointer mimin:transition-opacity mimin:hover:opacity-90 mimin:focus-visible:outline-2 mimin:focus-visible:outline-offset-2";
const SCREEN = "mimin:flex mimin:h-full mimin:min-h-0 mimin:flex-col mimin:overflow-y-auto mimin:bg-white";

const Avatar = ({ src, fallback, className }: { src: string; fallback: string; className: string }) => (
  <img
    src={src}
    alt=""
    className={className}
    onError={(e) => {
      const target = e.currentTarget;
      target.onerror = null;
      target.src = fallback;
    }}
  />
);

const StartButton = ({ p, className, style }: { p: GreetingScreenProps; className: string; style: React.CSSProperties }) => (
  <button type="button" onClick={p.onStart} className={`${BUTTON} ${className}`} style={{ outlineColor: p.brand, ...style }}>
    {p.startLabel}
    <ArrowRight className="mimin:h-4 mimin:w-4 mimin:shrink-0" strokeWidth={2} aria-hidden />
  </button>
);

const Title = ({ text, className }: { text?: string; className: string }) =>
  text ? (
    <h2 className={`mimin:text-balance mimin:font-semibold mimin:leading-tight mimin:tracking-[-0.02em] ${className}`} style={{ color: INK }}>
      {text}
    </h2>
  ) : null;

const Lead = ({ text, className = "" }: { text?: string; className?: string }) =>
  text ? <p className={`mimin:mt-3 mimin:text-pretty mimin:text-[15px] mimin:leading-relaxed mimin:text-gray-500 ${className}`}>{text}</p> : null;

const Sheet = (p: GreetingScreenProps) => (
  <div className="mimin:flex mimin:h-full mimin:min-h-0 mimin:flex-col mimin:overflow-y-auto" style={{ backgroundColor: p.brand }}>
    <div className="mimin:flex mimin:flex-1 mimin:flex-col mimin:items-center mimin:justify-center mimin:px-6 mimin:py-10" style={{ color: p.onBrand }}>
      <Avatar src={p.avatarSrc} fallback={p.fallbackAvatarSrc} className="mimin:h-28 mimin:w-28 mimin:shrink-0 mimin:rounded-full mimin:border-4 mimin:border-white mimin:bg-white mimin:object-cover" />
      <p className="mimin:mt-5 mimin:text-center mimin:text-[17px] mimin:font-semibold">{p.name}</p>
      {p.description && <p className="mimin:mt-1 mimin:text-center mimin:text-[13.5px] mimin:leading-relaxed">{p.description}</p>}
    </div>
    <div className="mimin:shrink-0 mimin:rounded-t-[var(--wc-radius,1.5rem)] mimin:bg-white mimin:px-6 mimin:py-8 mimin:text-center">
      <Title text={p.title} className="mimin:text-[22px]" />
      <Lead text={p.greetingDescription} />
      <StartButton p={p} className="mimin:mt-7 mimin:w-full" style={{ backgroundColor: p.brand, color: p.onBrand }} />
    </div>
  </div>
);

const Centered = (p: GreetingScreenProps) => (
  <div className={`${SCREEN} mimin:items-center mimin:px-6 mimin:py-10`}>
    <div className="mimin:my-auto mimin:flex mimin:w-full mimin:flex-col mimin:items-center mimin:text-center">
      <div className="mimin:rounded-full mimin:p-1" style={{ boxShadow: `0 0 0 2px ${p.brand}` }}>
        <Avatar src={p.avatarSrc} fallback={p.fallbackAvatarSrc} className="mimin:h-24 mimin:w-24 mimin:rounded-full mimin:bg-black/5 mimin:object-cover" />
      </div>
      <p className="mimin:mt-5 mimin:text-[15px] mimin:font-semibold" style={{ color: INK }}>{p.name}</p>
      {p.description && <p className="mimin:mt-0.5 mimin:text-[13px] mimin:leading-relaxed mimin:text-gray-500">{p.description}</p>}
      <div className="mimin:my-6 mimin:h-px mimin:w-10 mimin:bg-black/10" aria-hidden />
      <Title text={p.title} className="mimin:text-[26px]" />
      <Lead text={p.greetingDescription} />
      <StartButton p={p} className="mimin:mt-8 mimin:min-w-[11rem]" style={{ backgroundColor: p.brand, color: p.onBrand }} />
    </div>
  </div>
);

const Split = (p: GreetingScreenProps) => (
  <div className={SCREEN}>
    <div className="mimin:flex mimin:shrink-0 mimin:items-center mimin:gap-4 mimin:px-6 mimin:pb-14 mimin:pt-8" style={{ backgroundColor: p.brand, color: p.onBrand }}>
      <Avatar src={p.avatarSrc} fallback={p.fallbackAvatarSrc} className="mimin:h-14 mimin:w-14 mimin:shrink-0 mimin:rounded-[var(--wc-radius-inner,1rem)] mimin:bg-white mimin:object-cover" />
      <div className="mimin:min-w-0">
        <p className="mimin:truncate mimin:text-[16px] mimin:font-semibold">{p.name}</p>
        {p.description && <p className="mimin:mt-0.5 mimin:line-clamp-2 mimin:text-[13px] mimin:leading-snug">{p.description}</p>}
      </div>
    </div>
    <div className="mimin:relative mimin:-mt-7 mimin:flex mimin:flex-1 mimin:flex-col mimin:rounded-t-[var(--wc-radius,1.5rem)] mimin:bg-white mimin:px-6 mimin:pb-8 mimin:pt-8">
      <Title text={p.title} className="mimin:text-[28px]" />
      <Lead text={p.greetingDescription} />
      <div className="mimin:mt-auto mimin:pt-8">
        <StartButton p={p} className="mimin:w-full mimin:justify-between!" style={{ backgroundColor: p.brand, color: p.onBrand }} />
      </div>
    </div>
  </div>
);

const Minimal = (p: GreetingScreenProps) => (
  <div className={SCREEN}>
    <div className="mimin:flex mimin:shrink-0 mimin:items-center mimin:gap-3 mimin:border-b mimin:border-black/10 mimin:px-6 mimin:py-4">
      <Avatar src={p.avatarSrc} fallback={p.fallbackAvatarSrc} className="mimin:h-9 mimin:w-9 mimin:shrink-0 mimin:rounded-full mimin:bg-black/5 mimin:object-cover" />
      <div className="mimin:min-w-0">
        <p className="mimin:truncate mimin:text-[14px] mimin:font-semibold mimin:leading-tight" style={{ color: INK }}>{p.name}</p>
        {p.description && <p className="mimin:truncate mimin:text-[12.5px] mimin:leading-tight mimin:text-gray-500">{p.description}</p>}
      </div>
    </div>
    <div className="mimin:flex mimin:flex-1 mimin:flex-col mimin:items-start mimin:justify-center mimin:px-6 mimin:py-10">
      <span className="mimin:mb-6 mimin:block mimin:h-1 mimin:w-10 mimin:rounded-full" style={{ backgroundColor: p.brand }} aria-hidden />
      <Title text={p.title} className="mimin:text-[32px]" />
      <Lead text={p.greetingDescription} />
      <StartButton p={p} className="mimin:mt-8 mimin:border-2" style={{ borderColor: p.brand, color: p.brand }} />
    </div>
  </div>
);

export const GREETING_SCREENS: Record<GreetingLayout, (p: GreetingScreenProps) => React.JSX.Element> = {
  sheet: Sheet,
  centered: Centered,
  split: Split,
  minimal: Minimal,
};
