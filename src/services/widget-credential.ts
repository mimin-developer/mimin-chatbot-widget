import type { CredentialTemplateData } from "../utils/credential-mapper";

const MAX_WEBSITE_ID_LENGTH = 128;
const DEFAULT_TIMEOUT_MS = 10_000;
/** Karakter kontrol tidak pernah sah di `website_id`. */
// eslint-disable-next-line no-control-regex
const CONTROL_CHARACTERS = /[\x00-\x1f\x7f]/;

/**
 * `template_data` kredensial website, sumber pengaturan yang sama dengan `/chatbot-ui` dan
 * `/voice-ui`. Semua kegagalan (tidak ada, CORS, timeout, id tidak cocok) menghasilkan `null`
 * supaya widget tetap bisa memakai pengaturan agent.
 */
export async function fetchWebsiteCredential({
  apiBase,
  apiKey,
  websiteId,
  timeoutMs = DEFAULT_TIMEOUT_MS,
  fetchImpl = fetch,
}: {
  apiBase: string;
  apiKey: string;
  websiteId: string;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
}): Promise<CredentialTemplateData | null> {
  if (!websiteId || websiteId.length > MAX_WEBSITE_ID_LENGTH || CONTROL_CHARACTERS.test(websiteId)) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchImpl(`${apiBase}/api/v1/api-credential/get/dynamic`, {
      method: "POST",
      headers: { "x-api-key": apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({ field: "website_id", value: websiteId }),
      signal: controller.signal,
    });
    if (!response.ok) return null;
    const payload = await response.json();
    const setting = payload?.data?.api_credential?.template_data;
    return setting && typeof setting === "object" && setting.website_id === websiteId ? setting : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
