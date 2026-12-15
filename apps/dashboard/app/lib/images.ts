/**
 * "Hình của tôi": pictures you add for the `hình` scene (CHỮ: ten-file.png). They stay in this browser
 * (localStorage) as data URLs, are shrunk when added, and travel with the build: inside the preview and the
 * browser build directly, inside the .video.json package for the build on GitHub.
 */

export const IMAGE_NAME = /^[a-z0-9][a-z0-9._-]{0,39}\.(svg|png|jpe?g|webp)$/;
export const IMAGE_EXT = /\.(svg|png|jpe?g|webp)$/i;
/** One picture after shrinking, and all pictures together (localStorage holds about 5 MB) */
export const IMAGE_MAX = 600_000;
export const IMAGES_MAX = 3_000_000;
const KEY = 'lexica.video.images';
export const EVENT = 'lexica-images';

export type ImageMap = Record<string, string>;

/** The name as typed in a script line, made safe and lower case; null when it is not a picture file name */
export function imageName(raw: string): string | null {
    const n = raw.trim().toLowerCase().replace(/\s+/g, '-');
    return IMAGE_NAME.test(n) ? n : null;
}

export function getImages(): ImageMap {
    try {
        const v = JSON.parse(localStorage.getItem(KEY) || '{}') as unknown;
        if (!v || typeof v !== 'object') return {};
        return Object.fromEntries(Object.entries(v as ImageMap).filter(([k, u]) => IMAGE_NAME.test(k) && typeof u === 'string' && u.startsWith('data:image/')));
    } catch {
        return {};
    }
}

export function saveImages(m: ImageMap): string | null {
    const size = Object.values(m).reduce((a, u) => a + u.length, 0);
    if (size > IMAGES_MAX) return 'Đã đầy chỗ chứa hình (khoảng 3 MB). Xoá bớt hình cũ rồi thêm lại.';
    try {
        localStorage.setItem(KEY, JSON.stringify(m));
        window.dispatchEvent(new Event(EVENT));
        return null;
    } catch {
        return 'Trình duyệt không cho lưu hình (cửa sổ riêng tư hoặc hết chỗ).';
    }
}

/** Shrink a picture file to at most 1080 px on its long side. SVG is kept as it is (it is already small). */
export async function readImage(file: File): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
    if (/\.svg$/i.test(file.name) || file.type === 'image/svg+xml') {
        if (file.size > 150_000) return { ok: false, error: 'File SVG lớn hơn 150 KB.' };
        const text = await file.text();
        if (!/<svg[\s>]/i.test(text)) return { ok: false, error: 'File này không phải SVG.' };
        return { ok: true, url: `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(text)))}` };
    }
    try {
        const bmp = await createImageBitmap(file);
        const k = Math.min(1, 1080 / Math.max(bmp.width, bmp.height));
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(bmp.width * k));
        c.height = Math.max(1, Math.round(bmp.height * k));
        const ctx = c.getContext('2d');
        if (!ctx) return { ok: false, error: 'Trình duyệt không xử lý được ảnh.' };
        ctx.drawImage(bmp, 0, 0, c.width, c.height);
        // PNG keeps transparency; a photo is much smaller as JPEG
        const png = file.type === 'image/png' || file.type === 'image/webp';
        for (const q of png ? [undefined] : [0.85, 0.7, 0.55]) {
            const url = c.toDataURL(png ? 'image/png' : 'image/jpeg', q);
            if (url.length <= IMAGE_MAX) return { ok: true, url };
        }
        return { ok: false, error: 'Ảnh vẫn quá nặng sau khi thu nhỏ. Thử ảnh khác hoặc lưu dạng JPG.' };
    } catch {
        return { ok: false, error: 'Không mở được file này như một ảnh.' };
    }
}
