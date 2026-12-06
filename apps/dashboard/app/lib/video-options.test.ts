import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { activeStyle, CAPTION_LOOKS, CAPTION_POS, CAPTION_SIZES, DEFAULT_OPTIONS, normalizeOptions, STYLE_PRESETS, THEMES, VOICES } from './video-options';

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

    it('has the same looks as the Python tool and the studio', () => {
        expect(normalizeOptions({ theme: 'toi' }).theme).toBe('toi');
        expect(normalizeOptions({ theme: 'neon' }).theme).toBe('kem');
        const py = readFileSync(resolve(__dirname, '../../../../tools/video/lexvid/options.py'), 'utf8');
        const listed = [...py.match(/THEMES = \(([^)]*)\)/)![1].matchAll(/'([a-z-]+)'/g)].map(m => m[1]);
        expect(THEMES.map(t => t.id)).toEqual(listed);
        const studio = readFileSync(resolve(__dirname, '../../../../tools/video/studio/src/theme.ts'), 'utf8');
        const studioListed = [...studio.match(/THEMES = \[([^\]]*)\]/)![1].matchAll(/'([a-z-]+)'/g)].map(m => m[1]);
        expect(THEMES.map(t => t.id)).toEqual(studioListed);
    });
    it('knows which style button the options match', () => {
        expect(activeStyle(DEFAULT_OPTIONS)).toBe('mac-dinh');
        expect(activeStyle({ ...DEFAULT_OPTIONS, ...STYLE_PRESETS[1].options })).toBe('toi');
        expect(activeStyle({ ...DEFAULT_OPTIONS, theme: 'toi', accent: 'sky' })).toBeNull();
        for (const p of STYLE_PRESETS) expect(normalizeOptions(p.options)).toMatchObject(p.options);
    });

    it('has the same caption looks as the Python tool', () => {
        const py = readFileSync(resolve(__dirname, '../../../../tools/video/lexvid/options.py'), 'utf8');
        const list = (name: string) => [...py.match(new RegExp(`${name} = \\(([^)]*)\\)`))![1].matchAll(/'([a-z-]+)'/g)].map(m => m[1]);
        expect(CAPTION_LOOKS.map(l => l.id)).toEqual(list('CAPTION_LOOKS'));
        expect(CAPTION_POS.map(l => l.id)).toEqual(list('CAPTION_POS'));
        expect(CAPTION_SIZES.map(l => l.id)).toEqual(list('CAPTION_SIZES'));
    });
    it('cleans the caption options', () => {
        expect(normalizeOptions({ captionLook: 'neon', captionPos: 'x', captionSize: 'huge', captionWords: 'a' })).toEqual(DEFAULT_OPTIONS);
        expect(normalizeOptions({ captionLook: 'karaoke', captionPos: 'tren', captionSize: 'lon', captionWords: 4.4 })).toMatchObject({
            captionLook: 'karaoke',
            captionPos: 'tren',
            captionSize: 'lon',
            captionWords: 4,
        });
        expect(normalizeOptions({ captionWords: 2 }).captionWords).toBe(0);
        expect(normalizeOptions({ captionWords: 99 }).captionWords).toBe(8);
    });
});
