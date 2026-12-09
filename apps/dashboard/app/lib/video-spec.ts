/**
 * Script → the spec the Remotion studio draws (lexica-video/2), for building a video in the
 * browser. A port of tools/video/lexvid/spec.py and the timeline in faceless.py; both are
 * checked against tools/video/fixtures/specs.json so they stay the same.
 */
import { clipName, getClipUrls, type ClipMap } from './clips';
import { getImages, IMAGE_EXT, imageName, type ImageMap } from './images';
import { ARTWORK_NAMES, chunk, lookIds, transitionId, type Scene } from './script';
import { DEFAULT_OPTIONS, normalizeOptions, type VideoOptions } from './video-options';

export const SPEC_FORMAT = 'lexica-video/2';
export const AI_LABEL = 'Giọng tiếng Anh: AI';
export type Size = '9:16' | '16:9' | '1:1';

type Mark = 'wrong' | 'right';
export type SpecScene = { type: string; start: number; end: number; beats?: number[] } & Record<string, unknown>;
export type Cue = { start: number; end: number; text: string; lang: 'vi' | 'en' };
export type Spoken = Record<number, { lang: 'vi' | 'en'; text: string; at: number }[]>;

const r3 = (x: number) => Math.round(x * 1000) / 1000;

export function shortTitle(title: string): string {
    return title.replace(/\s*\([^)]*\)\s*$/, '').trim() || title;
}

// "ten-file.mp4" or "ten-file.mp4 @2.5" (start playing 2.5 s into the clip). Same as CLIP_LINE in tools/video/lexvid/spec.py
const CLIP_LINE = /^(.+?\.(?:mp4|mov|webm|m4v))(?:\s*@\s*(\d+(?:[.,]\d+)?))?$/i;
const WRONG = ['✗', '✘', '❌'];
const RIGHT = ['✓', '✔', '✅'];
const ME = new Set(['tôi', 'mình', 'bạn', 'me', 'i', 'em', 'anh', 'chị']);
const WHO = /^([^:{}]{1,24}?)\s*:\s+(.+)$/;

/** '✗ Minh: Hello' → { mark: 'wrong', who: 'Minh', text: 'Hello' }. */
export function item(line: string): { mark?: Mark; who?: string; text: string } {
    let t = line.trim();
    let mark: Mark | undefined;
    const first = [...t][0] ?? '';
    if (WRONG.includes(first)) [mark, t] = ['wrong', t.slice(first.length).trim()];
    else if (RIGHT.includes(first)) [mark, t] = ['right', t.slice(first.length).trim()];
    const m = WHO.exec(t);
    if (m && m[1].split(/\s+/).filter(Boolean).length <= 3) return { mark, who: m[1].trim(), text: m[2].trim() };
    return { mark, text: t };
}

const marked = <T extends Record<string, unknown>>(d: T, mark?: Mark) => (mark ? { ...d, mark } : d);

/** One script scene → one studio scene, by its KIỂU. Null when there is nothing to show. */
/** Longest sticker (NHÃN:), in characters */
export const STICKER_MAX = 24;

export function sceneOf(s: Scene, start: number, end: number, title: string, warn: string[], library: ImageMap = getImages(), clips: ClipMap = getClipUrls()): SpecScene | null {
    const src = s.screen.length ? s.screen : [s.onScreen];
    const lines = src.flatMap(x =>
        x
            .split(' / ')
            .map(y => y.trim())
            .filter(Boolean),
    );
    const base = { start: r3(start), end: r3(end) };
    const where = `cảnh ${start.toFixed(1)}s`;
    const kind = s.kind;
    for (const w of lookIds(s.look).unknown) warn.push(`${where}: DÁNG không có từ khoá "${w}". Có: tối, nhấn, to, nghiêng, nhãn, thẻ, thật, trần.`);

    if (s.transition && !transitionId(s.transition)) warn.push(`${where}: CHUYỂN không có từ khoá "${s.transition}". Có: mờ, trượt, đẩy lên, phóng, lật, quét, cắt.`);
    if (kind === 'clip') {
        const hit = lines.map(x => ({ x, m: x.trim().match(CLIP_LINE) })).find(h => h.m);
        const file = hit?.m?.[1].trim();
        if (!file) warn.push(`${where}: KIỂU clip cần một dòng "CHỮ: ten-file.mp4" (mp4, mov hoặc webm); vẽ thành thẻ chữ.`);
        else {
            const url = clips[clipName(file) ?? ''];
            if (!url) warn.push(`${where}: chưa có clip "${file}" trong mục "Clip của tôi" (thêm ở phần Tuỳ chỉnh dựng); vẽ thành thẻ chữ.`);
            else {
                const caption = lines.filter(x => x !== hit?.x).join(' ');
                const trim = hit?.m?.[2] ? parseFloat(hit.m[2].replace(',', '.')) : 0;
                return { ...base, type: 'clip', src: url, ...(caption ? { caption } : {}), ...(trim > 0 ? { trim } : {}) };
            }
        }
    }
    if (kind === 'illustration') {
        const file = lines.find(x => IMAGE_EXT.test(x.trim()));
        if (!file) warn.push(`${where}: KIỂU hình cần một dòng "CHỮ: ten-file.png" (png, jpg, webp hoặc svg); vẽ thành thẻ chữ.`);
        else {
            const url = library[imageName(file) ?? ''];
            if (!url) warn.push(`${where}: chưa có hình "${file}" trong mục "Hình của tôi" (thêm ở phần Tuỳ chỉnh dựng); vẽ thành thẻ chữ.`);
            else {
                const caption = lines.filter(x => x !== file).join(' ');
                return { ...base, type: 'illustration', svg: url, recolor: false, ...(caption ? { caption } : {}) };
            }
        }
    }
    if (kind === 'title') return { ...base, type: 'title', title: lines[0] ?? title, ...(lines.length > 1 ? { subtitle: lines[1] } : {}) };
    if (kind === 'outro') {
        if (!lines.length) return null;
        return { ...base, type: 'outro', text: lines[0], ...(lines.length > 1 ? { sub: lines.slice(1).join(' ') } : {}) };
    }
    if (kind === 'list') {
        const head = lines.length && lines[0].endsWith(':') ? lines[0].slice(0, -1).trim() : null;
        const items = (head ? lines.slice(1) : lines).map(x => item(x).text);
        if (items.length) return { ...base, type: 'list', items, ...(head ? { title: head } : {}) };
    }
    if (kind === 'compare') {
        // Everything after the first '|' is the right cell
        const pairs = lines.filter(x => x.includes('|')).map(x => [x.slice(0, x.indexOf('|')).trim(), x.slice(x.indexOf('|') + 1).trim()] as [string, string]);
        if (pairs.length >= 2 && pairs.every(([a, b]) => a && b)) return { ...base, type: 'compare', headers: pairs[0], rows: pairs.slice(1).map(([left, right]) => ({ left, right })) };
        warn.push(`${where}: KIỂU so sánh cần dòng đầu là hai tiêu đề "CHỮ: Trước | Sau" rồi mỗi dòng "CHỮ: trái | phải"; vẽ thành thẻ chữ.`);
    }
    if (kind === 'steps') {
        const head = lines.length && lines[0].endsWith(':') ? lines[0].slice(0, -1).trim() : null;
        const steps = (head ? lines.slice(1) : lines).map(x => item(x).text);
        if (steps.length) return { ...base, type: 'steps', steps, ...(head ? { title: head } : {}) };
    }
    if (kind === 'quiz') {
        const got = lines.map(item);
        if (got.length >= 2) return { ...base, type: 'quiz', question: got[0].text, options: got.slice(1).map(g => marked({ text: g.text }, g.mark)) };
        warn.push(`${where}: KIỂU hỏi đáp cần dòng đầu là câu hỏi, các dòng sau là lựa chọn (đánh ✓ ở đáp án đúng); vẽ thành thẻ chữ.`);
    }
    if (kind === 'number' && lines.length)
        return { ...base, type: 'number', value: lines[0], ...(lines.length > 1 ? { label: lines[1] } : {}), ...(lines.length > 2 ? { sub: lines.slice(2).join(' ') } : {}) };
    if (kind === 'chart' && lines.length) {
        const head = lines[0].endsWith(':') ? lines[0].slice(0, -1).trim() : null;
        const bars: { label: string; value: number; text: string }[] = [];
        for (const x of head ? lines.slice(1) : lines) {
            const m = x.trim().match(/^(.+?)\s*[:|]\s*([-+]?\d.*)$/);
            if (m) bars.push({ label: m[1].trim(), value: parseFloat((m[2].match(/^[-+]?\d+(?:[.,]\d+)?/) as RegExpMatchArray)[0].replace(',', '.')), text: m[2].trim() });
        }
        if (bars.length >= 2) return { ...base, type: 'chart', bars, ...(head ? { title: head } : {}) };
        warn.push(`${where}: KIỂU biểu đồ cần ít nhất hai dòng "CHỮ: Nhãn: số" (ví dụ "Tháng 1: 40%"), dòng đầu có thể là tiêu đề kết thúc bằng ":"; vẽ thành thẻ chữ.`);
    }
    if (kind === 'artwork' && lines.length) {
        const name = lines[0].trim().toLowerCase().replace(/\s+/g, '-');
        if (ARTWORK_NAMES.includes(name)) {
            const caption = lines.slice(1).join(' ');
            return { ...base, type: 'artwork', name, ...(caption ? { caption } : {}) };
        }
        warn.push(`${where}: KIỂU tranh cần dòng đầu là tên tranh (${ARTWORK_NAMES.join(', ')}); vẽ thành thẻ chữ.`);
    }
    if (kind === 'definition' && lines.length) {
        let phonetic = '';
        let example = '';
        const meaning: string[] = [];
        for (const x of lines.slice(1)) {
            const t = x.trim();
            const ex = t.match(/^(?:vd|ví dụ|vi du|e\.g\.?)\s*:\s*(.+)$/i);
            if (ex) example = ex[1].trim();
            else if (t.length > 2 && t.startsWith('/') && t.endsWith('/') && !phonetic) phonetic = t;
            else meaning.push(t);
        }
        const m = meaning.join(' ');
        return { ...base, type: 'definition', word: lines[0], ...(phonetic ? { phonetic } : {}), ...(m ? { meaning: m } : {}), ...(example ? { example } : {}) };
    }
    if (kind === 'checklist' && lines.length) {
        const head = lines[0].endsWith(':') ? lines[0].slice(0, -1).trim() : null;
        const items = (head ? lines.slice(1) : lines).map(x => {
            const g = item(x);
            return marked({ text: g.who ? `${g.who}: ${g.text}` : g.text }, g.mark);
        });
        if (items.length) return { ...base, type: 'checklist', items, ...(head ? { title: head } : {}) };
    }
    if (kind === 'timeline' && lines.length) {
        const head = lines[0].endsWith(':') ? lines[0].slice(0, -1).trim() : null;
        const steps = (head ? lines.slice(1) : lines).map(x => {
            const t = x.trim();
            const i = t.indexOf(':');
            const text = i >= 0 ? t.slice(i + 1).trim() : '';
            return text ? { when: t.slice(0, i).trim(), text } : { when: t };
        });
        if (steps.length >= 2) return { ...base, type: 'timeline', steps, ...(head ? { title: head } : {}) };
        warn.push(`${where}: KIỂU mốc cần ít nhất hai dòng "CHỮ: Mốc: mô tả" (dòng đầu kết thúc bằng ":" là tiêu đề); vẽ thành thẻ chữ.`);
    }
    if (kind === 'callout' && lines.length) {
        const g = item(lines[0]);
        const body = lines.slice(1).join(' ');
        return marked({ ...base, type: 'callout', label: g.who ? `${g.who}: ${g.text}` : g.text, ...(body ? { text: body } : {}) }, g.mark);
    }
    if (kind === 'grid' && lines.length) {
        const head = lines[0].endsWith(':') ? lines[0].slice(0, -1).trim() : null;
        const cells = (head ? lines.slice(1) : lines).map(x => {
            const i = x.indexOf('|');
            const sub = i >= 0 ? x.slice(i + 1).trim() : '';
            return { text: (i >= 0 ? x.slice(0, i) : x).trim(), ...(sub ? { sub } : {}) };
        });
        if (cells.length >= 2 && cells.length <= 6 && cells.every(c => c.text)) return { ...base, type: 'grid', cells, ...(head ? { title: head } : {}) };
        warn.push(`${where}: KIỂU lưới cần 2–6 dòng "CHỮ: chữ to | chữ nhỏ" (dòng đầu kết thúc bằng ":" là tiêu đề); vẽ thành thẻ chữ.`);
    }
    if (kind === 'percent' && lines.length) {
        const m = lines[0].match(/[-+]?\d+(?:[.,]\d+)?/);
        if (m) {
            const label = lines[1] ?? '';
            const sub = lines.slice(2).join(' ');
            return { ...base, type: 'percent', value: parseFloat(m[0].replace(',', '.')), text: lines[0], ...(label ? { label } : {}), ...(sub ? { sub } : {}) };
        }
        warn.push(`${where}: KIỂU phần trăm cần dòng đầu có con số (ví dụ "75%"); vẽ thành thẻ chữ.`);
    }
    if (kind === 'quote' && lines.length) {
        const by = lines.length > 1 ? lines[1].replace(/^[—–\- ]+/, '').trim() : '';
        return { ...base, type: 'quote', text: lines[0], ...(by ? { by } : {}) };
    }
    if (kind === 'chat' && lines.length) {
        let header: string | undefined;
        const messages = lines.map(x => {
            const { mark, who, text } = item(x);
            if (who && !ME.has(who.toLowerCase())) {
                header ??= who;
                return marked({ text, from: who }, mark);
            }
            return marked({ text, me: true }, mark);
        });
        return { ...base, type: 'chat', messages, ...(header ? { header } : {}) };
    }
    if (kind === 'dialog' && lines.length) {
        let last = 'Bạn';
        const out = lines.map(x => {
            const { mark, who, text } = item(x);
            last = who ?? last;
            return marked({ who: last, text, ...(ME.has(last.toLowerCase()) ? { me: true } : {}) }, mark);
        });
        return { ...base, type: 'dialog', lines: out };
    }
    if (kind === 'email' && lines.length) {
        const e: SpecScene & { lines: Record<string, unknown>[] } = { ...base, type: 'email', lines: [] };
        for (const x of lines) {
            const { mark, who, text } = item(x);
            const key = (who ?? '').toLowerCase();
            if (['tới', 'to', 'gửi'].includes(key)) e.to = text;
            else if (['tiêu đề', 'subject', 'chủ đề'].includes(key)) e.subject = text;
            else e.lines.push(marked({ text: who ? `${who}: ${text}` : text }, mark));
        }
        if (e.lines.length) return e;
    }
    if (kind === 'wrong-right') {
        const got = lines.map(item);
        const wrong = got.find(g => g.mark === 'wrong')?.text;
        const right = got.find(g => g.mark === 'right')?.text;
        if (wrong && right) {
            const note = got
                .filter(g => !g.mark)
                .map(g => g.text)
                .join(' ');
            return { ...base, type: 'wrong-right', wrong, right, ...(note ? { note } : {}) };
        }
        warn.push(`${where}: KIỂU sai đúng cần một dòng "CHỮ: ✗ …" và một dòng "CHỮ: ✓ …"; vẽ thành thẻ chữ.`);
    } else if (!['card', 'title', 'outro', 'list', 'chat', 'dialog', 'email', 'illustration', 'compare', 'steps', 'quiz', 'number', 'quote', 'chart', 'artwork', 'definition', 'checklist', 'timeline', 'callout', 'grid', 'percent'].includes(kind)) {
        warn.push(`${where}: chưa có KIỂU "${kind}"; vẽ thành thẻ chữ.`);
    }
    const text = lines.join('\n');
    return text ? { ...base, type: 'card', text } : null;
}

const norm = (t: string) =>
    t
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, ' ')
        .trim();

/** When each item appears: when its English sentence is said, if it is; the others spread between. */
export function beats(texts: string[], start: number, end: number, spoken: Spoken[number]): number[] {
    const said = spoken.filter(p => p.lang === 'en' && norm(p.text)).map(p => [norm(p.text), p.at] as const);
    const got = texts.map(x => {
        const n = norm(x);
        return said.find(([t]) => n && (n.startsWith(t.slice(0, 18)) || t.startsWith(n.slice(0, 18))))?.[1] ?? null;
    });
    const out: number[] = [];
    let last = start + 0.15;
    got.forEach((g, i) => {
        if (g !== null && g >= last - 0.01) last = g;
        else {
            const next = got.slice(i + 1).find(x => x !== null && x > last) ?? null;
            const room = (next ?? end - 0.3) - last;
            const step = out.length === 0 ? 0 : Math.min(0.9, Math.max(room, 0) / 2);
            last += step;
        }
        out.push(r3(Math.min(last, end - 0.2)));
    });
    return out;
}

function itemsOf(x: SpecScene): string[] | null {
    const msgs = (k: string) => (x[k] as { text: string }[]).map(m => m.text);
    if (x.type === 'chat') return msgs('messages');
    if (x.type === 'dialog' || x.type === 'email') return msgs('lines');
    if (x.type === 'list') return x.items as string[];
    if (x.type === 'steps') return x.steps as string[];
    if (x.type === 'compare') return (x.rows as { right: string }[]).map(r => r.right);
    if (x.type === 'quiz') return msgs('options');
    if (x.type === 'wrong-right') return [x.wrong as string, x.right as string, (x.note as string) ?? ''];
    return null;
}

/** Cues for one stretch of speech, time shared by length (subs.spread). */
export function spread(start: number, end: number, text: string): { start: number; end: number; text: string }[] {
    const pieces = chunk(text);
    const total = pieces.reduce((a, p) => a + p.length, 0) || 1;
    let t = start;
    return pieces.map(p => {
        const d = ((end - start) * p.length) / total;
        const c = { start: t, end: t + d, text: p };
        t += d;
        return c;
    });
}

/**
 * Order the sound. durations: seconds of each said part, in script order (your Vietnamese
 * pieces and the English read by the model). Returns where each part goes in the mix too.
 */
export function timeline(scenes: Scene[], durations: number[], options?: Partial<VideoOptions>) {
    const o = normalizeOptions(options);
    const spans: [number, number, number][] = [];
    const cues: Cue[] = [];
    const spoken: Spoken = {};
    const place: { at: number; part: number }[] = [];
    let t = o.lead;
    let k = 0;
    scenes.forEach((scene, si) => {
        const s0 = t;
        if (!scene.parts.length) {
            if (scene.screen.length || scene.onScreen) {
                t += Math.min(Math.max(scene.end - scene.start, 1.5), 6.0);
                spans.push([si, spans.length ? s0 : 0, t]);
            }
            return;
        }
        for (const p of scene.parts) {
            const dur = durations[k];
            if (dur === undefined) throw new Error('Thiếu độ dài của một đoạn nói');
            place.push({ at: t, part: k++ });
            (spoken[si] ??= []).push({ lang: p.lang, text: p.text, at: t });
            cues.push(...spread(t, t + dur, p.text).map(c => ({ ...c, lang: p.lang })));
            t += dur + o.gap;
        }
        t += o.sceneGap;
        spans.push([si, spans.length ? s0 : 0, t]);
    });
    return { spans, cues, spoken, place, duration: spans.length ? spans[spans.length - 1][2] : o.lead };
}

/** The whole spec (spec.build). */
export function buildSpec(
    meta: { title: string; hook?: string | null },
    scenes: Scene[],
    t: ReturnType<typeof timeline>,
    opts: { size?: Size; audio?: string; aiVoice?: boolean; tag?: string; warnings?: string[]; options?: Partial<VideoOptions> } = {},
) {
    const title = shortTitle(meta.title);
    const warn = opts.warnings ?? [];
    const library = getImages();
    const clips = getClipUrls();
    const out: SpecScene[] = [];
    for (const [si, a, b] of t.spans) {
        const x = sceneOf(scenes[si], a, Math.min(b, t.duration), title, warn, library, clips);
        if (!x) continue;
        const { ids } = lookIds(scenes[si].look ?? []);
        if (ids.length) x.look = ids;
        const tid = scenes[si].transition ? transitionId(scenes[si].transition) : null;
        if (tid && si > 0) x.transition = tid;
        const sticker = [...(scenes[si].sticker ?? '')].slice(0, STICKER_MAX).join('').trim();
        if (sticker) x.sticker = sticker;
        const texts = itemsOf(x);
        if (texts && t.spoken[si]?.length) x.beats = beats(texts, x.start, x.end, t.spoken[si]);
        out.push(x);
    }
    const hook = (meta.hook ?? '').trim();
    const o = normalizeOptions(opts.options);
    return {
        format: SPEC_FORMAT,
        title,
        size: opts.size ?? '9:16',
        fps: 30,
        duration: r3(t.duration),
        tag: opts.options?.tag?.trim() ? o.tag : (opts.tag ?? ''),
        scenes: out,
        captions: t.cues.filter(c => c.start < t.duration).map(c => ({ start: r3(c.start), end: r3(Math.min(c.end, t.duration)), text: c.text, lang: c.lang })),
        cover: { title: hook && [...hook].length <= 60 ? hook : title },
        ...(o.captions !== 'word' ? { captionStyle: o.captions } : {}),
        ...(o.sfx ? {} : { sfx: false }),
        ...(o.progress ? {} : { progress: false }),
        ...(o.accent !== 'lime' ? { accent: o.accent } : {}),
        ...(o.captionLook !== DEFAULT_OPTIONS.captionLook ? { captionLook: o.captionLook } : {}),
        ...(o.captionPos !== DEFAULT_OPTIONS.captionPos ? { captionPos: o.captionPos } : {}),
        ...(o.captionSize !== DEFAULT_OPTIONS.captionSize ? { captionSize: o.captionSize } : {}),
        ...(o.captionWords !== DEFAULT_OPTIONS.captionWords ? { captionWords: o.captionWords } : {}),
        ...(o.progressStyle !== DEFAULT_OPTIONS.progressStyle ? { progressStyle: o.progressStyle } : {}),
        ...(o.drift ? { drift: true } : {}),
        ...(o.variety !== DEFAULT_OPTIONS.variety ? { variety: o.variety } : {}),
        ...(o.decor !== DEFAULT_OPTIONS.decor ? { decor: o.decor } : {}),
        ...(o.sceneStyle !== DEFAULT_OPTIONS.sceneStyle ? { sceneStyle: o.sceneStyle } : {}),
        ...(o.fill !== DEFAULT_OPTIONS.fill ? { fill: o.fill } : {}),
        ...(o.musicLevel !== DEFAULT_OPTIONS.musicLevel ? { musicLevel: o.musicLevel } : {}),
        ...(o.quality !== DEFAULT_OPTIONS.quality ? { quality: o.quality } : {}),
        ...(o.coverLayout !== DEFAULT_OPTIONS.coverLayout ? { coverLayout: o.coverLayout } : {}),
        ...(o.counter ? { counter: true } : {}),
        ...(o.watermark !== 'khong'
            ? { watermark: { kind: o.watermark, text: o.watermarkText, pos: o.watermarkPos, opacity: o.watermarkOpacity, ...(o.watermark === 'anh' ? { image: o.watermarkImage } : {}) } }
            : {}),
        ...(o.shape !== DEFAULT_OPTIONS.shape ? { shape: o.shape } : {}),
        ...(o.backdrop !== DEFAULT_OPTIONS.backdrop ? { backdrop: o.backdrop } : {}),
        ...(o.font !== DEFAULT_OPTIONS.font ? { font: o.font } : {}),
        ...(o.transition !== DEFAULT_OPTIONS.transition ? { transition: o.transition } : {}),
        ...(o.motion !== DEFAULT_OPTIONS.motion ? { motion: o.motion } : {}),
        ...(o.theme !== 'kem' ? { theme: o.theme } : {}),
        ...(opts.aiVoice && o.aiLabel ? { label: AI_LABEL } : {}),
        ...(opts.audio ? { audio: opts.audio } : {}),
    };
}
