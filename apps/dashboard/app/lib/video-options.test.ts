import { describe, expect, it } from 'vitest';
import { DEFAULT_OPTIONS, normalizeOptions } from './video-options';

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
});
