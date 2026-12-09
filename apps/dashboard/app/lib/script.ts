/**
 * Video scripts in the dashboard's plain-text format:
 *
 *   [0-3s]
 *   NÓI: what you say            (teleprompter + subtitles); {English} marks a line
 *                                 the video tool reads with the app's model voice
 *   CHỮ: text on screen          (for editing)
 *   CẢNH: shot idea
 *   KIỂU: chat                   (optional) the kind of scene the video tool draws; see SCENE_KINDS.
 *                                 Each CHỮ line is one item: "✗ …"/"✓ …" marks wrong/right,
 *                                 "Name: …" is who says it (chat, dialog)
 *
 * Blocks without a time get one from the length of what is said.
 */

export type Lang = 'vi' | 'en';
export interface Part {
    lang: Lang;
    text: string;
}

export interface Scene {
    start: number;
    end: number;
    /** What is said, without the {} marks */
    say: string;
    /** What is said, in order, split into Vietnamese (you record) and {English} (model voice) */
    parts: Part[];
    onScreen: string;
    /** Each CHỮ line on its own */
    screen: string[];
    shot: string;
    /** Kind of scene for the video tool (KIỂU:); 'card' when not given */
    kind: string;
    /** DÁNG: words as written (see LOOK_WORDS) */
    look: string[];
    /** A small tilted sticker in the corner of the scene (NHÃN:); empty when not given */
    sticker: string;
    /** CHUYỂN: how this scene arrives, as written (see TRANSITION_WORDS); empty when not given */
    transition: string;
}

/** DÁNG: keywords per look id. Same as LOOK_WORDS in tools/video/lexvid/script.py */
export const LOOK_WORDS: Record<string, string[]> = {
    toi: ['tối', 'toi'],
    'nen-nhan': ['nhấn', 'nền nhấn', 'nhan nen', 'nen nhan'],
    to: ['to'],
    nghieng: ['nghiêng', 'nghieng'],
    chip: ['nhãn', 'nhan'],
    xep: ['thẻ', 'the', 'xếp', 'xep'],
    that: ['thật', 'that', 'giống app', 'giong app', 'app'],
    tran: ['trần', 'tran', 'không khung', 'khong khung', 'không hộp', 'khong hop'],
};

/** CHUYỂN: keywords per transition id. Same as TRANSITION_WORDS in tools/video/lexvid/script.py */
export const TRANSITION_WORDS: Record<string, string[]> = {
    mo: ['mờ', 'mo', 'mờ dần', 'mo dan'],
    truot: ['trượt', 'truot'],
    'day-len': ['đẩy lên', 'day len', 'đẩy', 'day'],
    phong: ['phóng', 'phong', 'phóng to', 'phong to', 'zoom'],
    lat: ['lật', 'lat', 'lật thẻ', 'lat the'],
    quet: ['quét', 'quet', 'quét màu', 'quet mau'],
    cat: ['cắt', 'cat', 'cắt thẳng', 'cat thang'],
};

/** CHUYỂN: word → transition id, or null when it matches nothing. */
export function transitionId(word: string): string | null {
    const n = word.normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim();
    return Object.keys(TRANSITION_WORDS).find(k => TRANSITION_WORDS[k].includes(n)) ?? null;
}

/** DÁNG: words → look ids in order, plus the words that match nothing. */
export function lookIds(words: string[]): { ids: string[]; unknown: string[] } {
    const ids: string[] = [];
    const unknown: string[] = [];
    for (const w of words) {
        const n = w.normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim();
        const hit = Object.keys(LOOK_WORDS).find(k => LOOK_WORDS[k].includes(n));
        if (!hit) unknown.push(w);
        else if (!ids.includes(hit)) ids.push(hit);
    }
    return { ids, unknown };
}

/** Kinds of scene tools/video can draw, with the Vietnamese names you can write after KIỂU:. */
/** Drawings the studio has. Keep in step with ARTWORK_NAMES in studio/src/artwork/index.tsx and lexvid/spec.py. */
export const ARTWORK_NAMES = ['cafe', 'laptop', 'phone', 'lich', 'dong-ho', 'may-bay', 'vali', 'tui', 'bong-den', 'sach', 'thu', 'xe', 'nha', 'mua', 'hoi-thoai', 'micro', 'kinh-lup', 'tick'];

export const SCENE_KINDS: Record<string, { label: string; aliases: string[] }> = {
    card: { label: 'Thẻ chữ', aliases: ['thẻ', 'the', 'chữ', 'chu'] },
    title: { label: 'Mở đầu', aliases: ['mở đầu', 'mo dau', 'tiêu đề', 'tieu de'] },
    chat: { label: 'Tin nhắn', aliases: ['tin nhắn', 'tin nhan', 'nhắn tin', 'nhan tin'] },
    email: { label: 'Email', aliases: ['thư', 'thu', 'mail'] },
    dialog: { label: 'Hội thoại', aliases: ['hội thoại', 'hoi thoai'] },
    'wrong-right': { label: 'Sai → đúng', aliases: ['sai-đúng', 'sai đúng', 'sai-dung', 'sai dung'] },
    list: { label: 'Danh sách', aliases: ['danh sách', 'danh sach'] },
    compare: { label: 'So sánh', aliases: ['so sánh', 'so sanh', 'trước sau', 'truoc sau'] },
    steps: { label: 'Từng bước', aliases: ['các bước', 'cac buoc', 'từng bước', 'tung buoc', 'bước', 'buoc'] },
    quiz: { label: 'Hỏi đáp', aliases: ['hỏi đáp', 'hoi dap', 'câu hỏi', 'cau hoi'] },
    number: { label: 'Số lớn', aliases: ['số', 'so', 'con số', 'con so', 'số lớn', 'so lon'] },
    quote: { label: 'Trích dẫn', aliases: ['trích dẫn', 'trich dan', 'câu nói', 'cau noi'] },
    artwork: { label: 'Tranh vẽ', aliases: ['tranh', 'artwork', 'hình vẽ', 'hinh ve', 'vẽ', 've'] },
    definition: { label: 'Thẻ từ vựng', aliases: ['từ vựng', 'tu vung', 'định nghĩa', 'dinh nghia', 'thẻ từ', 'the tu', 'từ điển', 'tu dien'] },
    checklist: { label: 'Checklist', aliases: ['kiểm tra', 'kiem tra', 'checklist', 'danh sách tích', 'tích', 'tich'] },
    timeline: { label: 'Mốc thời gian', aliases: ['mốc', 'moc', 'dòng thời gian', 'dong thoi gian', 'lộ trình', 'lo trinh', 'timeline'] },
    callout: { label: 'Ghi chú', aliases: ['ghi chú', 'ghi chu', 'mẹo', 'meo', 'lưu ý', 'luu y', 'callout'] },
    grid: { label: 'Lưới thẻ', aliases: ['lưới', 'luoi', 'ô', 'o', 'thẻ nhỏ', 'the nho', 'grid'] },
    percent: { label: 'Vòng phần trăm', aliases: ['phần trăm', 'phan tram', 'vòng', 'vong', 'tỉ lệ', 'ti le', 'percent'] },
    chart: { label: 'Biểu đồ cột', aliases: ['biểu đồ', 'bieu do', 'đồ thị', 'do thi', 'cột', 'cot'] },
    clip: { label: 'Clip quay', aliases: ['clip', 'quay', 'cảnh quay', 'canh quay', 'video quay'] },
    illustration: { label: 'Hình minh hoạ', aliases: ['hình', 'hinh', 'minh hoạ', 'minh họa', 'minh hoa'] },
    outro: { label: 'Kết', aliases: ['kết', 'ket', 'kết thúc', 'ket thuc'] },
};

/** "Hội thoại" → 'dialog'. Unknown names are kept (lower case) so the tool can say what is wrong. */
export function sceneKind(name: string): string {
    const n = space(name.normalize('NFC').toLowerCase());
    if (!n) return 'card';
    if (SCENE_KINDS[n]) return n;
    return Object.entries(SCENE_KINDS).find(([, k]) => k.aliases.includes(n))?.[0] ?? n;
}

/** Speaking pace for estimates: about 2.5 words a second (Vietnamese mixed with English). */
const WORDS_PER_SEC = 2.5;
const estimate = (text: string) => Math.max(1.5, text.split(/\s+/).filter(Boolean).length / WORDS_PER_SEC);

const TIME = /^\[\s*(\d+(?:\.\d+)?)\s*[-–]\s*(\d+(?:\.\d+)?)\s*s?\s*\]/i;
const FIELD = /^(NÓI|NOI|CHỮ|CHU|CẢNH|CANH|KIỂU|KIEU|NHÃN|NHAN|DÁNG|DANG|CHUYỂN|CHUYEN)\s*:\s*(.*)$/i;
const space = (t: string) => t.replace(/\s+/g, ' ').trim();

/** Split "Vietnamese {English} Vietnamese" into parts. A lone brace is kept as text. */
export function splitParts(text: string): Part[] {
    const parts: Part[] = [];
    const push = (lang: Lang, t: string) => {
        const clean = space(t);
        if (!clean) return;
        const last = parts[parts.length - 1];
        if (last?.lang === lang) last.text = `${last.text} ${clean}`;
        else parts.push({ lang, text: clean });
    };
    let at = 0;
    for (const m of text.matchAll(/\{([^{}]*)\}/g)) {
        push('vi', text.slice(at, m.index));
        push('en', m[1]);
        at = m.index! + m[0].length;
    }
    push('vi', text.slice(at));
    return parts;
}

export function parseScript(script: string | null | undefined): Scene[] {
    if (!script?.trim()) return [];
    const raw: { start?: number; end?: number; say: string[]; onScreen: string[]; shot: string[]; kind?: string; sticker?: string; look?: string[]; transition?: string }[] = [];
    let cur: (typeof raw)[number] | null = null;
    for (const line of script.split(/\r?\n/)) {
        const t = line.trim();
        const time = t.match(TIME);
        if (time) {
            cur = { start: Number(time[1]), end: Number(time[2]), say: [], onScreen: [], shot: [] };
            raw.push(cur);
            const rest = t.slice(time[0].length).trim();
            if (rest) cur.say.push(rest);
            continue;
        }
        if (!t) {
            // A blank line ends the block; text after it without a time mark starts a new one
            cur = null;
            continue;
        }
        if (!cur) {
            cur = { say: [], onScreen: [], shot: [] };
            raw.push(cur);
        }
        const f = t.match(FIELD);
        if (!f) {
            cur.say.push(t);
            continue;
        }
        const key = f[1].toUpperCase();
        if (key.startsWith('CHUY')) {
            cur.transition = f[2].replace(/\s+/g, ' ').trim();
            continue;
        }
        if (key.startsWith('K')) {
            cur.kind = f[2];
            continue;
        }
        if (key.startsWith('D')) {
            cur.look = f[2]
                .split(/[,;]/)
                .map(w => w.trim())
                .filter(Boolean);
            continue;
        }
        if (key.startsWith('NH')) {
            cur.sticker = f[2].replace(/\s+/g, ' ').trim();
            continue;
        }
        const target = key.startsWith('N') ? cur.say : key.startsWith('CH') ? cur.onScreen : cur.shot;
        if (f[2].trim()) target.push(f[2].trim());
    }

    const scenes: Scene[] = [];
    let clock = 0;
    for (const r of raw) {
        const parts = splitParts(r.say.join(' '));
        const say = parts.map(p => p.text).join(' ');
        const start = r.start ?? clock;
        const end = r.end !== undefined && r.end > start ? r.end : start + estimate(say || r.onScreen.join(' '));
        scenes.push({
            start,
            end,
            say,
            parts,
            onScreen: r.onScreen.join(' / '),
            screen: r.onScreen,
            shot: r.shot.join(' / '),
            kind: sceneKind(r.kind ?? ''),
            look: r.look ?? [],
            sticker: r.sticker ?? '',
            transition: r.transition ?? '',
        });
        clock = end;
    }
    return scenes.filter(s => s.say || s.onScreen || s.shot);
}

/**
 * Split a line into subtitle-sized pieces (≤ max characters where possible), at word
 * boundaries, of similar length so no piece is a lone word. Prefers breaking after
 * punctuation.
 */
export function chunk(text: string, max = 42): string[] {
    const words = text.split(/\s+/).filter(Boolean);
    const len = words.join(' ').length;
    if (len <= max) return words.length ? [words.join(' ')] : [];
    const n = Math.ceil(len / max);
    const target = len / n;
    const out: string[] = [];
    let line = '';
    words.forEach((w, i) => {
        line = line ? `${line} ${w}` : w;
        const left = words.length - 1 - i;
        const atPunct = /[,.:;?!]$/.test(w) && line.length >= target * 0.6;
        const full = line.length >= target || (line + ' ' + (words[i + 1] ?? '')).length > max;
        if (left > 0 && (atPunct || full)) {
            out.push(line);
            line = '';
        }
    });
    if (line) out.push(line);
    return out;
}

const stamp = (sec: number) => {
    const ms = Math.round(sec * 1000);
    const h = Math.floor(ms / 3_600_000);
    const m = Math.floor((ms % 3_600_000) / 60_000);
    const s = Math.floor((ms % 60_000) / 1000);
    const pad = (n: number, l = 2) => String(n).padStart(l, '0');
    return `${pad(h)}:${pad(m)}:${pad(s)},${pad(ms % 1000, 3)}`;
};

/**
 * SubRip subtitles from what is said. Each scene's time is shared between its pieces
 * by length, so a long sentence stays on screen longer.
 */
export function toSrt(scenes: Scene[]): string {
    const cues: { start: number; end: number; text: string }[] = [];
    for (const s of scenes) {
        if (!s.say) continue;
        const pieces = chunk(s.say);
        const total = pieces.reduce((n, p) => n + p.length, 0);
        let t = s.start;
        for (const p of pieces) {
            const d = ((s.end - s.start) * p.length) / total;
            cues.push({ start: t, end: t + d, text: p });
            t += d;
        }
    }
    return cues.map((c, i) => `${i + 1}\n${stamp(c.start)} --> ${stamp(c.end)}\n${c.text}\n`).join('\n');
}

export const scriptLength = (scenes: Scene[]) => (scenes.length ? Math.round(scenes[scenes.length - 1].end) : 0);

/** ASCII file name from a Vietnamese title: "Push back có hai nghĩa" → "push-back-co-hai-nghia". */
export function slug(title: string): string {
    return (
        title
            .normalize('NFD')
            .replace(/[̀-ͯ]/g, '')
            .replace(/[đĐ]/g, 'd')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '')
            .slice(0, 60) || 'video'
    );
}

/** The Vietnamese pieces you record for a faceless video, in order (English is read by the model voice). */
export const recordPieces = (scenes: Scene[]) => scenes.flatMap((s, scene) => s.parts.filter(p => p.lang === 'vi').map(p => ({ scene, text: p.text })));

export const VIDEO_PACKAGE_FORMAT = 'lexica-video/1';

/** What tools/video reads: the script already split into scenes and parts. */
export function videoPackage(meta: { title: string; pillar?: string | null; hook?: string | null }, scenes: Scene[], options?: Record<string, unknown>, library: Record<string, string> = {}) {
    // Only the pictures the script names, so the package stays small
    const images: Record<string, string> = {};
    for (const sc of scenes)
        if (sc.kind === 'illustration')
            for (const line of sc.screen) {
                const n = line.trim().toLowerCase().replace(/\s+/g, '-');
                if (library[n]) images[n] = library[n];
            }
    return {
        format: VIDEO_PACKAGE_FORMAT,
        title: meta.title,
        slug: slug(meta.title),
        pillar: meta.pillar ?? null,
        hook: meta.hook ?? null,
        record: recordPieces(scenes).length,
        ...(options ? { options } : {}),
        ...(Object.keys(images).length ? { images } : {}),
        scenes: scenes.map(s => ({
            start: s.start,
            end: s.end,
            say: s.say,
            parts: s.parts,
            onScreen: s.onScreen,
            screen: s.screen,
            shot: s.shot,
            kind: s.kind,
            ...(s.look.length ? { look: s.look } : {}),
            ...(s.sticker ? { sticker: s.sticker } : {}),
            ...(s.transition ? { transition: s.transition } : {}),
        })),
    };
}
