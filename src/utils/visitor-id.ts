/**
 * Id pengunjung anonim per-browser untuk widget publik (web-chat, chatbot-ui, voice-ui).
 *
 * Dulu identitas anonim diambil dari IP lewat server Next, sehingga semua pengunjung
 * memakai IP keluar server yang sama dan masuk satu room. Sekarang tiap browser
 * punya id acak `ow_<uuid v4>`, formatnya sama dengan `visitor_id` embed web-chat.
 *
 * Urutan penyimpanan: localStorage (bertahan antar kunjungan) → sessionStorage (per-tab)
 * → memori halaman. Id tidak pernah kosong dan tidak pernah berupa IP.
 */

/** Sama dengan validator `visitor_id` embed di web-chat-page.tsx. */
export const VISITOR_ID_PATTERN =
    /^ow_[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const VISITOR_ID_STORAGE_KEY = 'ow_visitor_id';

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;

export interface VisitorIdEnv {
    /** Mengembalikan localStorage; boleh melempar bila diblokir browser. */
    local?: () => StorageLike;
    /** Mengembalikan sessionStorage; boleh melempar bila diblokir browser. */
    session?: () => StorageLike;
    uuid?: () => string;
}

// Id sementara untuk tab ini bila kedua penyimpanan tidak bisa dipakai.
let memoryVisitorId: string | null = null;

/** Hanya untuk tes: meniru tab baru (memori halaman kosong). */
export function resetVisitorIdMemory() {
    memoryVisitorId = null;
}

export function isVisitorId(value: unknown): value is string {
    return typeof value === 'string' && VISITOR_ID_PATTERN.test(value);
}

function randomUuidV4(): string {
    const c = globalThis.crypto;
    if (typeof c?.randomUUID === 'function') return c.randomUUID();
    // crypto.randomUUID hanya ada di konteks aman (https/localhost); getRandomValues tersedia di mana-mana.
    const bytes = new Uint8Array(16);
    if (typeof c?.getRandomValues === 'function') {
        c.getRandomValues(bytes);
    } else {
        for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
    }
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function createVisitorId(uuid: () => string = randomUuidV4): string {
    return `ow_${uuid()}`;
}

/** Baca id valid dari satu penyimpanan; gagal baca = tidak ada. */
function readFrom(getStorage: (() => StorageLike) | undefined): string | null {
    if (!getStorage) return null;
    try {
        const value = getStorage().getItem(VISITOR_ID_STORAGE_KEY);
        return isVisitorId(value) ? value : null;
    } catch {
        return null;
    }
}

function writeTo(getStorage: (() => StorageLike) | undefined, id: string): boolean {
    if (!getStorage) return false;
    try {
        const storage = getStorage();
        storage.setItem(VISITOR_ID_STORAGE_KEY, id);
        return storage.getItem(VISITOR_ID_STORAGE_KEY) === id;
    } catch {
        return false;
    }
}

const browserLocal = () => window.localStorage;
const browserSession = () => window.sessionStorage;

/**
 * Id pengunjung untuk browser ini. Aman dipanggil berulang: nilainya stabil selama
 * penyimpanannya tidak berubah.
 */
export function resolveVisitorId(env: VisitorIdEnv = {}): string {
    const local = env.local ?? browserLocal;
    const session = env.session ?? browserSession;
    const uuid = env.uuid ?? randomUuidV4;

    const stored = readFrom(local);
    if (stored) return stored;

    const id = readFrom(session) ?? memoryVisitorId ?? createVisitorId(uuid);

    // Bertahan antar kunjungan bila localStorage bisa ditulis
    if (writeTo(local, id)) return id;
    // Diblokir: id per-tab
    if (!writeTo(session, id)) memoryVisitorId = id;
    return id;
}
