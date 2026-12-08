import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseScript } from './script';
import { buildSpec, item, sceneOf, timeline } from './video-spec';

const FIXTURES = JSON.parse(readFileSync(resolve(__dirname, '../../../../tools/video/fixtures/specs.json'), 'utf8')) as {
    cases: { name: string; options?: Record<string, unknown>; title: string; hook: string | null; script: string; durations: number[]; spec: Record<string, unknown>; warnings: string[] }[];
};

/** Numbers to 3 decimals, so float noise between Python and JS does not count. */
function round(x: unknown): unknown {
    if (typeof x === 'number') return Math.round(x * 1000) / 1000;
    if (Array.isArray(x)) return x.map(round);
    if (x && typeof x === 'object') return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, round(v)]));
    return x;
}

describe('video spec: same as lexvid (Python)', () => {
    for (const c of FIXTURES.cases) {
        it(c.name, () => {
            const scenes = parseScript(c.script);
            const t = timeline(scenes, c.durations, c.options);
            const warnings: string[] = [];
            const spec = buildSpec({ title: c.title, hook: c.hook }, scenes, t, {
                size: '9:16',
                audio: 'mix.wav',
                aiVoice: scenes.some(s => s.parts.some(p => p.lang === 'en')),
                warnings,
                options: c.options,
            });
            expect(round(spec)).toEqual(round(c.spec));
            expect(warnings).toEqual(c.warnings);
        });
    }
});

describe('item', () => {
    it('reads marks and names', () => {
        expect(item('✗ Minh: Hello there')).toEqual({ mark: 'wrong', who: 'Minh', text: 'Hello there' });
        expect(item('✓ Sorry for the delay.')).toEqual({ mark: 'right', text: 'Sorry for the delay.' });
        expect(item('Nhớ là bốn chữ: x').who).toBeUndefined(); // more than 3 words before the colon: not a name
    });
});

describe('clip scene', () => {
    const [sc] = parseScript('[0-6s]\nKIỂU: clip\nCHỮ: Canh Quay.MP4\nCHỮ: Ở quán cà phê\nNÓI: Xin chào.');
    it('plays the saved clip by its blob URL, with the other lines as the caption', () => {
        const warn: string[] = [];
        expect(sceneOf(sc, 0, 6, 'T', warn, {}, { 'canh-quay.mp4': 'blob:x' })).toMatchObject({ type: 'clip', src: 'blob:x', caption: 'Ở quán cà phê' });
        expect(warn).toEqual([]);
    });
    it('starts part way into the clip with "@seconds"', () => {
        const [c] = parseScript('[0-6s]\nKIỂU: clip\nCHỮ: canh-quay.mp4 @2,5\nNÓI: Xin chào.');
        expect(sceneOf(c, 0, 6, 'T', [], {}, { 'canh-quay.mp4': 'blob:x' })).toMatchObject({ type: 'clip', src: 'blob:x', trim: 2.5 });
    });

    it('says so, and draws a card, when the clip was not added', () => {
        const warn: string[] = [];
        expect(sceneOf(sc, 0, 6, 'T', warn, {}, {})?.type).toBe('card');
        expect(warn.join(' ')).toContain('Clip của tôi');
    });
});
