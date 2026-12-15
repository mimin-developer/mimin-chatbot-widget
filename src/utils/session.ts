import { readStorage, removeStorage, writeStorage } from "./safe-storage";

const CUSTOMER_TOKEN_KEY_PREFIX = "mimin-token";

/** Cadangan untuk browser yang memblokir localStorage: token bertahan selama halaman terbuka. */
const memoryTokens = new Map<string, string>();

export const isUnauthorized = (status: number): boolean => status === 401;

export const getCustomerTokenKey = (username?: string): string =>
  `${CUSTOMER_TOKEN_KEY_PREFIX}-${username}`;

export const getCustomerToken = (username?: string): string | null => {
  const key = getCustomerTokenKey(username);
  return readStorage(key) ?? memoryTokens.get(key) ?? null;
};

export const setCustomerToken = (username: string | undefined, token: string): void => {
  const key = getCustomerTokenKey(username);
  writeStorage(key, token);
  if (readStorage(key) === token) memoryTokens.delete(key);
  else memoryTokens.set(key, token);
};

export const clearCustomerToken = (username?: string): void => {
  const key = getCustomerTokenKey(username);
  memoryTokens.delete(key);
  removeStorage(key);
};

/** `null` = token kedaluwarsa (tampilkan login); gangguan lain dilempar supaya bisa dicoba lagi. */
export async function restoreCustomer(
  request: () => Promise<Response>,
): Promise<{ name: string; value: string } | null> {
  const res = await request();
  if (isUnauthorized(res.status)) return null;
  if (!res.ok) throw new Error(`Failed to get customer data (status ${res.status})`);
  const { data } = await res.json();
  return { name: data.name, value: data.phone };
}
