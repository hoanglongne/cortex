/**
 * Sound for a video built in the browser. A port of tools/video/lexvid/audio.py (find the pauses
 * in your recording, cut it into the pieces the script expects) plus a WAV writer and the mix.
 * `denoise` is a light filter (rumble + a gate for the pauses); the machine build runs ffmpeg's FFT denoiser, which cleans more.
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
            warnings.push(
                `Chỗ nghỉ ở giây ${weakest.mid.toFixed(1)} (${weakest.length.toFixed(2)}s) gần bằng chỗ nghỉ trong câu ở giây ${next.mid.toFixed(1)} (${next.length.toFixed(2)}s); nghe lại video, nếu tách sai thì thu lại với chỗ nghỉ dài hơn.`,
            );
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

/** Second-order high-pass (Butterworth, Q = 0.707) at `hz`: takes out rumble and mains hum below the voice. */
export function highpass(a: Float32Array, hz = 80, sr = SR): Float32Array {
    const w = (2 * Math.PI * hz) / sr;
    const alpha = Math.sin(w) / (2 * Math.SQRT1_2);
    const c = Math.cos(w);
    const a0 = 1 + alpha;
    const b0 = (1 + c) / 2 / a0;
    const b1 = -(1 + c) / a0;
    const a1 = (-2 * c) / a0;
    const a2 = (1 - alpha) / a0;
    const out = new Float32Array(a.length);
    let x1 = 0;
    let x2 = 0;
    let y1 = 0;
    let y2 = 0;
    for (let i = 0; i < a.length; i++) {
        const x = a[i];
        const y = b0 * x + b1 * x1 + b0 * x2 - a1 * y1 - a2 * y2;
        x2 = x1;
        x1 = x;
        y2 = y1;
        y1 = y;
        out[i] = y;
    }
    return out;
}

/**
 * Quiet the background hiss between words: the noise floor is the quietest tenth of the recording; parts within
 * `margin` dB of it are turned down by `depth` dB, with a quick attack and a slow release so speech is never chopped.
 * Does nothing when the speech is not clearly louder than the floor (nothing to tell them apart by).
 */
export function gate(a: Float32Array, margin = 8, depth = 12): Float32Array {
    const db = frameDb(a);
    const floor = percentile(db, 10);
    if (percentile(db, 95) - floor < 15) return a;
    const n = Math.floor(FRAME * SR);
    const down = 10 ** (-depth / 20);
    const attack = 1 - Math.exp(-1 / (0.01 * SR));
    const release = 1 - Math.exp(-1 / (0.08 * SR));
    const out = new Float32Array(a.length);
    let g = 1;
    for (let i = 0; i < a.length; i++) {
        // The frame this sample is in, looking one frame ahead so the gate opens before the word starts
        const f = Math.min(db.length - 1, Math.floor(i / n) + (i % n > n / 2 ? 1 : 0));
        const quiet = Math.max(db[f], db[Math.min(db.length - 1, f + 1)]) < floor + margin;
        const target = quiet ? down : 1;
        g += (target - g) * (target > g ? attack : release);
        out[i] = a[i] * g;
    }
    return out;
}

/** Light clean-up for a recording made in the browser: rumble out, hiss between words down. */
export const denoise = (a: Float32Array) => gate(highpass(a));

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
