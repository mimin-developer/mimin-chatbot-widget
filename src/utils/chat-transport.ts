export const isEventStream = (contentType: string | null): boolean =>
  !!contentType && contentType.includes("text/event-stream");

/** Arah kutipan mengikuti BE: `incoming` = pesan dari pengunjung. */
export const quoteDirection = (isUser: boolean): "incoming" | "outgoing" => (isUser ? "incoming" : "outgoing");

/** Teks dari event socket `websiteMessage`, yang datang dalam beberapa bentuk. */
export function readSocketText(payload: unknown): string {
  const { text, message } = (payload ?? {}) as { text?: unknown; message?: unknown };
  if (typeof text === "string" && text) return text;
  if (typeof message === "string") return message;
  const nested = (message as { text?: unknown } | null | undefined)?.text;
  return typeof nested === "string" ? nested : "";
}
