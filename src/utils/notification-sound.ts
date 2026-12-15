// Nada notifikasi pesan dari agen. Disintesis dengan Web Audio (tanpa file aset) supaya
// volumenya pasti pelan dan tidak bergantung pada akses /sounds untuk pengunjung anonim.

// Puncak amplitudo (skala 0-1): cukup terdengar di speaker laptop tapi tetap lembut
const PEAK_GAIN = 0.15;
// Dua nada naik pendek (E5 lalu A5), terdengar seperti "ding-ding" lembut
type Note = { frequency: number; start: number; duration: number };
const AGENT_NOTES: Note[] = [
  { frequency: 659.25, start: 0, duration: 0.16 },
  { frequency: 880, start: 0.11, duration: 0.24 },
];
// Balasan bot: satu nada pendek yang lebih rendah, supaya bisa dibedakan dari agen manusia
const BOT_NOTES: Note[] = [{ frequency: 523.25, start: 0, duration: 0.14 }];

let audioContext: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (audioContext) return audioContext;
  const Ctor: typeof AudioContext | undefined =
    window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  try {
    audioContext = new Ctor();
  } catch {
    audioContext = null;
  }
  return audioContext;
}

/**
 * Browser memblokir audio sebelum ada interaksi pengunjung. Panggil sekali saat chat dibuka:
 * konteks audio disiapkan pada interaksi pertama (klik/ketik/sentuh), sehingga nada bisa
 * berbunyi saat pesan agen datang belakangan. Mengembalikan fungsi pembersih.
 */
export function primeNotificationSound(): () => void {
  if (typeof window === "undefined") return () => {};
  const events: (keyof WindowEventMap)[] = ["pointerdown", "keydown", "touchstart"];
  const unlock = () => {
    const ctx = getContext();
    if (ctx?.state === "suspended") void ctx.resume().catch(() => {});
    events.forEach((name) => window.removeEventListener(name, unlock));
  };
  events.forEach((name) => window.addEventListener(name, unlock, { passive: true }));
  return () => events.forEach((name) => window.removeEventListener(name, unlock));
}

function playNotes(ctx: AudioContext, notes: Note[]): void {
  const now = ctx.currentTime;
  notes.forEach(({ frequency, start, duration }) => {
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency, now + start);

    // Naik cepat lalu meluruh halus supaya tidak ada bunyi "klik" di awal/akhir
    gain.gain.setValueAtTime(0.0001, now + start);
    gain.gain.exponentialRampToValueAtTime(PEAK_GAIN, now + start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + start + duration);

    oscillator.connect(gain).connect(ctx.destination);
    oscillator.start(now + start);
    oscillator.stop(now + start + duration + 0.02);
  });
}

function playSound(notes: Note[]): void {
  const ctx = getContext();
  if (!ctx) return;
  try {
    if (ctx.state === "running") {
      playNotes(ctx, notes);
      return;
    }
    // resume() asinkron: putar setelah konteks benar-benar jalan. Tanpa interaksi pengunjung
    // sebelumnya browser menolaknya, dan nada dilewati
    void ctx.resume().then(() => playNotes(ctx, notes)).catch(() => {});
  } catch {
    // Audio hanyalah pelengkap; jangan sampai mengganggu chat
  }
}

/** Memutar nada pelan untuk pesan agen. Gagal diam-diam kalau browser belum mengizinkan audio. */
export function playAgentMessageSound(): void {
  playSound(AGENT_NOTES);
}

/** Nada pelan untuk balasan bot; lebih pendek dan rendah dari nada agen. */
export function playBotMessageSound(): void {
  playSound(BOT_NOTES);
}
