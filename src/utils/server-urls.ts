import { ENV } from "../config/environment";

export interface ServerUrls {
  api: string;
  socketUrl: string;
  socketPath: string;
}

const DEFAULT_URLS: ServerUrls = {
  api: ENV.NEXT_PUBLIC_CUSTOMER_API,
  socketUrl: ENV.NEXT_PUBLIC_API_SOCKET,
  socketPath: ENV.NEXT_PUBLIC_API_SOCKET_PATHNAME,
};

/** REST dan socket selalu menuju server yang sama: keduanya diturunkan dari `credentials.apiUrl`. */
export function resolveServerUrls(apiUrl?: string): ServerUrls {
  if (!apiUrl) return DEFAULT_URLS;
  try {
    const url = new URL(apiUrl);
    if (url.protocol !== "http:" && url.protocol !== "https:") return DEFAULT_URLS;
    const base = url.pathname.replace(/\/+$/, "");
    return { api: `${url.origin}${base}`, socketUrl: url.origin, socketPath: `${base}/socket.io` };
  } catch {
    return DEFAULT_URLS;
  }
}
