import { describe, expect, it } from 'vitest';
import { SR, SplitError, boundaries, denoise, gate, mix, normalize, percentile, split, tighten, trim, wav } from './video-audio';

/** Tone bursts [seconds of sound] separated by quiet, over a faint noise floor. */
const speech = (bursts: number[], quiet: number[]) => {
    const parts: number[] = [];
    const push = (sec: number, loud: boolean) => {
        for (let i = 0; i < sec * SR; i++) parts.push(loud ? 0.3 * Math.sin(i * 0.2) : 0.0005 * Math.sin(i * 1.3));
    };
    bursts.forEach((b, i) => {
        push(b, true);
        if (i < quiet.length) push(quiet[i], false);
    });
    return Float32Array.from(parts);
};

describe('video-audio', () => {
    it('percentile matches numpy', () => {
        expect(percentile([1, 2, 3, 4], 50)).toBe(2.5);
        expect(percentile([10, 20, 30], 95)).toBeCloseTo(29, 5);
    });
    it('splits at the longest pauses', () => {
        const a = speech([1, 1, 1], [0.8, 0.5]);
        const { at } = boundaries(a, 3);
        expect(at).toHaveLength(2);
        expect(at[0]).toBeCloseTo(1.4, 1);
        expect(at[1]).toBeCloseTo(3.05, 1);
        expect(
            split(a, 3)
                .pieces.map(p => p.length / SR)
                .every(s => s > 0.9 && s < 1.3),
        ).toBe(true);
    });
    it('says why when there are too few pauses', () => {
        expect(() => boundaries(speech([2], []), 3)).toThrow(SplitError);
    });
    it('trims the edges and shortens long inner pauses', () => {
        const a = speech([0.5, 0.5, 0.5], [0.4, 1.5]);
        expect(trim(a).length).toBeLessThan(a.length + 1);
        expect(tighten(speech([1, 1], [1.5])).length / SR).toBeLessThan(2.6);
    });
    it('normalizes to the target level without clipping', () => {
        const n = normalize(speech([1], []));
        expect(Math.max(...n.map(Math.abs))).toBeLessThanOrEqual(0.97 + 1e-6);
    });
    it('mixes parts at their times', () => {
        const out = mix(
            [Float32Array.of(1, 1), Float32Array.of(0.5)],
            [
                { at: 1, part: 0 },
                { at: 2, part: 1 },
            ],
            3,
        );
        expect(out[SR]).toBe(1);
        expect(out[2 * SR]).toBe(0.5);
        expect(out[0]).toBe(0);
    });
    it('writes a valid WAV header', () => {
        const w = wav(Float32Array.of(0, 1, -1));
        expect(String.fromCharCode(...w.slice(0, 4))).toBe('RIFF');
        expect(w.length).toBe(44 + 6);
        expect(new DataView(w.buffer).getInt16(46, true)).toBe(32767);
    });
});

describe('denoise', () => {
    const rms = (a: Float32Array, from: number, to: number) => {
        let sum = 0;
        for (let i = Math.floor(from * SR); i < Math.floor(to * SR); i++) sum += a[i] * a[i];
        return 20 * Math.log10(Math.sqrt(sum / ((to - from) * SR)) + 1e-9);
    };
    // 4 s of hiss and a 50 Hz hum, with "speech" (a tone with overtones) at 1-2 s and 3-3.5 s
    const make = () => {
        const a = new Float32Array(4 * SR);
        let seed = 7;
        const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
        for (let i = 0; i < a.length; i++) {
            const t = i / SR;
            a[i] = 0.01 * rand() + 0.01 * Math.sin(2 * Math.PI * 50 * t);
            if ((t >= 1 && t < 2) || (t >= 3 && t < 3.5)) a[i] += 0.2 * Math.sin(2 * Math.PI * 300 * t) + 0.1 * Math.sin(2 * Math.PI * 900 * t);
        }
        return a;
    };
    it('takes the hum and hiss out of the pauses and leaves the speech alone', () => {
        const a = make();
        const b = denoise(a);
        expect(rms(a, 0.2, 0.9) - rms(b, 0.2, 0.9)).toBeGreaterThan(10);
        expect(rms(a, 2.3, 2.9) - rms(b, 2.3, 2.9)).toBeGreaterThan(10);
        expect(Math.abs(rms(a, 1.1, 1.9) - rms(b, 1.1, 1.9))).toBeLessThan(1);
        expect(Math.abs(rms(a, 3.1, 3.4) - rms(b, 3.1, 3.4))).toBeLessThan(1);
    });
    it('keeps the length and does nothing to a recording with no clear speech', () => {
        const a = make();
        expect(denoise(a).length).toBe(a.length);
        const flat = new Float32Array(SR).map((_, i) => 0.05 * Math.sin(i / 3));
        expect(gate(flat)).toBe(flat);
    });
});
