import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DEFAULT_OPTIONS, normalizeOptions, VOICES } from './video-options';

describe('video options', () => {
    it('falls back to defaults', () => {
        expect(normalizeOptions(undefined)).toEqual(DEFAULT_OPTIONS);
        expect(normalizeOptions({ speed: 'x', captions: 'big', accent: 'red', sfx: 'yes', tag: '  ' })).toEqual(DEFAULT_OPTIONS);
    });
    it('clamps numbers and trims the tag', () => {
        const o = normalizeOptions({ speed: 5, gap: -1, sceneGap: 0.8, tag: ` ${'x'.repeat(40)} ` });
        expect([o.speed, o.gap, o.sceneGap, o.tag.length]).toEqual([1.3, 0, 0.8, 24]);
    });
    it('keeps valid choices', () => {
        expect(normalizeOptions({ captions: 'off', accent: 'violet', sfx: false })).toMatchObject({ captions: 'off', accent: 'violet', sfx: false });
    });
    it('only knows voices the model has, and the same ones as lexvid', () => {
        expect(normalizeOptions({ voice: 'bm_george' }).voice).toBe('bm_george');
        expect(normalizeOptions({ voice: 'zz_nobody' }).voice).toBe(DEFAULT_OPTIONS.voice);
        const py = readFileSync(resolve(__dirname, '../../../../tools/video/lexvid/options.py'), 'utf8');
        const listed = [...py.match(/VOICES = \(([^)]*)\)/)![1].matchAll(/'([a-z]{2}_[a-z]+)'/g)].map(m => m[1]);
        expect(VOICES.map(v => v.id)).toEqual(listed);
    });
});
