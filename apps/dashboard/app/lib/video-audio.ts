/**
 * Sound for a video built in the browser. A port of tools/video/lexvid/audio.py (find the pauses
 * in your recording, cut it into the pieces the script expects) plus a WAV writer and the mix.
 * No noise filter here (the machine build runs ffmpeg for that).
 */
export const SR = 24000;
export const FRAME = 0.02;
export const MIN_GAP = 0.25;

export class SplitError extends Error {}

export type Gap = { start: number; end: number; length: number; mid: number };

export function frameDb(a: Float32Array): number[] {
    const n = Math.floor(FRAME * SR);
    const k = Math.floor(a.length / n);
    if (k === 0) return [-120];
    const out: number[] = [];
    for (let f = 0; f < k; f++) {
        let sum = 0;
        for (let i = f * n; i < (f + 1) * n; i++) sum += a[i] * a[i];
        out.push(20 * Math.log10(Math.sqrt(sum / n) + 1e-9));
    }
    return out;
}

/** numpy.percentile, linear interpolation. */
export function percentile(xs: number[], q: number): number {
    const s = [...xs].sort((a, b) => a - b);
    const pos = ((s.length - 1) * q) / 100;
    const lo = Math.floor(pos);
    const hi = Math.ceil(pos);
    return s[lo] + (s[hi] - s[lo]) * (pos - lo);
}

export function silenceMask(a: Float32Array): boolean[] {
    const db = frameDb(a);
    const thr = Math.max(percentile(db, 10) + 10, percentile(db, 95) - 35);
    return db.map(x => x < thr);
}

export function runs(mask: boolean[]): [number, number][] {
    const out: [number, number][] = [];
    let start: number | null = null;
    mask.forEach((m, i) => {
        if (m && start === null) start = i;
        else if (!m && start !== null) {
            out.push([start, i]);
            start = null;
        }
    });
    if (start !== null) out.push([start, mask.length]);
    return out;
}

const gap = (s: number, e: number): Gap => ({ start: s, end: e, length: e - s, mid: (s + e) / 2 });

/** Pauses inside the speech, not the quiet before the first word or after the last. */
export function gaps(a: Float32Array): Gap[] {
    const mask = silenceMask(a);
    return runs(mask)
        .filter(([s, e]) => s > 0 && e < mask.length && (e - s) * FRAME >= MIN_GAP)
        .map(([s, e]) => gap(s * FRAME, e * FRAME));
}

export function speechSpan(a: Float32Array, padIn = 0.05, padOut = 0.12): [number, number] {
    const mask = silenceMask(a);
    const first = mask.findIndex(m => !m);
    if (first < 0) return [0, a.length / SR];
    const last = mask.length - 1 - [...mask].reverse().findIndex(m => !m);
    return [Math.max(0, first * FRAME - padIn), Math.min(a.length / SR, (last + 1) * FRAME + padOut)];
}

export function trim(a: Float32Array): Float32Array {
    const [s, e] = speechSpan(a);
    return a.slice(Math.floor(s * SR), Math.floor(e * SR));
}

const concat = (parts: Float32Array[]) => {
    const out = new Float32Array(parts.reduce((n, p) => n + p.length, 0));
    let at = 0;
    for (const p of parts) {
        out.set(p, at);
        at += p.length;
    }
    return out;
};

/** Shorten pauses longer than `longest` seconds inside a piece to `keep` seconds. */
export function tighten(a: Float32Array, longest = 0.6, keep = 0.3): Float32Array {
    const out: Float32Array[] = [];
    let at = 0;
    for (const g of gaps(a)) {
        if (g.length > longest) {
            out.push(a.slice(at, Math.floor((g.start + keep / 2) * SR)));
            at = Math.floor((g.end - keep / 2) * SR);
        }
    }
    out.push(a.slice(at));
    return concat(out);
}

/** Where to cut a recording of n pieces: the middles of the n-1 longest pauses. */
export function boundaries(a: Float32Array, n: number, what = 'đoạn'): { at: number[]; warnings: string[] } {
    if (n <= 1) return { at: [], warnings: [] };
    const found = gaps(a);
    if (found.length < n - 1) {
        throw new SplitError(`Thu được ${found.length + 1} ${what}, kịch bản cần ${n}. Có thể vài ${what} bị dính nhau: nghỉ khoảng 1 giây giữa các ${what} rồi thu lại.`);
    }
    const ranked = [...found].sort((x, y) => y.length - x.length);
    const chosen = ranked.slice(0, n - 1).sort((x, y) => x.start - y.start);
    const warnings: string[] = [];
    if (ranked.length >= n) {
        const weakest = ranked[n - 2];
        const next = ranked[n - 1];
        if (weakest.length < next.length * 1.3) {
            warnings.push(`Chỗ nghỉ ở giây ${weakest.mid.toFixed(1)} (${weakest.length.toFixed(2)}s) gần bằng chỗ nghỉ trong câu ở giây ${next.mid.toFixed(1)} (${next.length.toFixed(2)}s); nghe lại video, nếu tách sai thì thu lại với chỗ nghỉ dài hơn.`);
        }
    }
    return { at: chosen.map(g => g.mid), warnings };
}

/** Split a recording into n pieces, each trimmed and with long inner pauses shortened. */
export function split(a: Float32Array, n: number) {
    const { at, warnings } = boundaries(a, n);
    const edges = [0, ...at, a.length / SR];
    const pieces = edges.slice(0, -1).map((s, i) => tighten(trim(a.slice(Math.floor(s * SR), Math.floor(edges[i + 1] * SR)))));
    return { pieces, at, warnings };
}

export function normalize(a: Float32Array, targetDb = -19): Float32Array {
    let sum = 0;
    for (const x of a) sum += x * x;
    const rms = Math.sqrt(sum / (a.length || 1)) || 1e-9;
    const g = 10 ** (targetDb / 20) / rms;
    let peak = 0;
    for (const x of a) peak = Math.max(peak, Math.abs(x * g));
    const k = peak > 0.97 ? (g * 0.97) / peak : g;
    return a.map(x => x * k);
}

/** Put each part at its time in one track of `seconds` (timeline().place → parts). */
export function mix(parts: Float32Array[], place: { at: number; part: number }[], seconds: number): Float32Array {
    const out = new Float32Array(Math.ceil((seconds + 0.5) * SR));
    for (const { at, part } of place) {
        const a = parts[part];
        const o = Math.round(at * SR);
        for (let i = 0; i < a.length && o + i < out.length; i++) out[o + i] = a[i];
    }
    return out;
}

/** 16-bit mono WAV. */
export function wav(a: Float32Array, sr = SR): Uint8Array<ArrayBuffer> {
    const buf = new ArrayBuffer(44 + a.length * 2);
    const v = new DataView(buf);
    const str = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
    str(0, 'RIFF');
    v.setUint32(4, 36 + a.length * 2, true);
    str(8, 'WAVEfmt ');
    v.setUint32(16, 16, true);
    v.setUint16(20, 1, true);
    v.setUint16(22, 1, true);
    v.setUint32(24, sr, true);
    v.setUint32(28, sr * 2, true);
    v.setUint16(32, 2, true);
    v.setUint16(34, 16, true);
    str(36, 'data');
    v.setUint32(40, a.length * 2, true);
    a.forEach((x, i) => v.setInt16(44 + i * 2, Math.round(Math.max(-1, Math.min(1, x)) * 32767), true));
    return new Uint8Array(buf);
}

/** Any audio or video file → mono Float32 at SR, decoded by the browser. */
export async function decode(file: Blob): Promise<Float32Array> {
    const ctx = new AudioContext();
    const src = await ctx.decodeAudioData(await file.arrayBuffer());
    await ctx.close();
    const off = new OfflineAudioContext(1, Math.max(1, Math.ceil(src.duration * SR)), SR);
    const node = off.createBufferSource();
    node.buffer = src;
    node.connect(off.destination);
    node.start();
    return (await off.startRendering()).getChannelData(0);
}
