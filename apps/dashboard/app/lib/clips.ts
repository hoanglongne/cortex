/**
 * "Clip của tôi": clips you filmed, for the `clip` scene (CHỮ: ten-file.mp4). They stay in this browser (IndexedDB,
 * which holds videos; localStorage cannot) and are used straight from there by the preview and the browser build.
 * For the build on GitHub the ones a script names are uploaded with the job.
 */

export const CLIP_NAME = /^[a-z0-9][a-z0-9._-]{0,39}\.(mp4|mov|webm|m4v)$/;
export const CLIP_EXT = /\.(mp4|mov|webm|m4v)$/i;
/** One clip, and all clips together. The free Supabase bucket refuses files over 50 MB. */
export const CLIP_MAX = 40 * 1024 * 1024;
export const CLIPS_MAX = 300 * 1024 * 1024;
export const EVENT = 'lexica-clips';

const DB = 'lexica-video';
const STORE = 'clips';

export type ClipMap = Record<string, string>;

/** The name as typed in a script line, made safe and lower case; null when it is not a clip file name */
export function clipName(raw: string): string | null {
    const n = raw.trim().toLowerCase().replace(/\s+/g, '-');
    return CLIP_NAME.test(n) ? n : null;
}

function open(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
        const r = indexedDB.open(DB, 1);
        r.onupgradeneeded = () => r.result.createObjectStore(STORE);
        r.onsuccess = () => resolve(r.result);
        r.onerror = () => reject(r.error);
    });
}

async function run<T>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
    const db = await open();
    try {
        return await new Promise<T>((resolve, reject) => {
            const req = f(db.transaction(STORE, mode).objectStore(STORE));
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error);
        });
    } finally {
        db.close();
    }
}

/** Blob URLs of the saved clips by name, for code that cannot wait (the spec builder). Filled by loadClips. */
let urls: ClipMap = {};
export const getClipUrls = (): ClipMap => urls;

/** Read the saved clips and make their URLs available to getClipUrls. Resolves with the names and sizes. */
export async function loadClips(): Promise<{ name: string; size: number }[]> {
    try {
        const keys = (await run('readonly', s => s.getAllKeys())) as string[];
        const next: ClipMap = {};
        const out: { name: string; size: number }[] = [];
        for (const k of keys) {
            const blob = (await run('readonly', s => s.get(k))) as Blob | undefined;
            if (!blob) continue;
            next[k] = urls[k] ?? URL.createObjectURL(blob);
            out.push({ name: k, size: blob.size });
        }
        for (const k of Object.keys(urls)) if (!next[k]) URL.revokeObjectURL(urls[k]);
        urls = next;
        return out;
    } catch {
        return [];
    }
}

/** Save a clip. Null when saved, or a Vietnamese reason it was not. */
export async function putClip(name: string, blob: Blob): Promise<string | null> {
    if (blob.size > CLIP_MAX) return `Clip lớn hơn ${CLIP_MAX / 1024 / 1024} MB (giới hạn của chỗ chứa file). Cắt ngắn hoặc xuất ở độ phân giải thấp hơn.`;
    try {
        const have = await loadClips();
        const total = have.filter(c => c.name !== name).reduce((a, c) => a + c.size, 0) + blob.size;
        if (total > CLIPS_MAX) return 'Đã đầy chỗ chứa clip (khoảng 300 MB). Xoá bớt clip cũ rồi thêm lại.';
        await run('readwrite', s => s.put(blob, name));
        await loadClips();
        window.dispatchEvent(new Event(EVENT));
        return null;
    } catch {
        return 'Trình duyệt không cho lưu clip (cửa sổ riêng tư hoặc hết chỗ).';
    }
}

export async function deleteClip(name: string): Promise<void> {
    try {
        await run('readwrite', s => s.delete(name));
        await loadClips();
        window.dispatchEvent(new Event(EVENT));
    } catch {
        // Nothing to do: it stays in the list.
    }
}

export async function getClipBlob(name: string): Promise<Blob | null> {
    try {
        return ((await run('readonly', s => s.get(name))) as Blob | undefined) ?? null;
    } catch {
        return null;
    }
}
