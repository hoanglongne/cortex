import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { TRANSITION_WORDS } from './script';
import {
    activeStyle,
    ACCENTS,
    BACKDROPS,
    COVER_LAYOUTS,
    QUALITIES,
    MUSIC_LEVELS,
    FILLS,
    DECORS,
    IMAGE_MAX,
    PROGRESS_STYLES,
    SCENE_STYLES,
    WATERMARK_POS,
    CAPTION_LOOKS,
    CAPTION_POS,
    CAPTION_SIZES,
    DEFAULT_OPTIONS,
    FONTS,
    MOTIONS,
    normalizeOptions,
    STYLE_PRESETS,
    SHAPES,
    THEMES,
    VARIETIES,
    TRANSITIONS,
    VOICES,
} from './video-options';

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
        const bundle = STYLE_PRESETS.find(p => p.id === 'tiktok')!;
        expect(activeStyle({ ...DEFAULT_OPTIONS, ...bundle.options })).toBe('tiktok');
        // One choice changed by hand: no longer that bundle (the plain look under it is still found)
        expect(activeStyle({ ...DEFAULT_OPTIONS, ...bundle.options, decor: 'it' })).toBe('mac-dinh');
        for (const p of STYLE_PRESETS) expect(normalizeOptions(p.options)).toMatchObject(p.options);
    });

    it('knows tu-dong as a transition and the words of CHUYỂN match the transitions', () => {
        expect(normalizeOptions({ transition: 'tu-dong' }).transition).toBe('tu-dong');
        expect(Object.keys(TRANSITION_WORDS)).toEqual(TRANSITIONS.map(t => t.id).filter(id => id !== 'tu-dong'));
    });
    it('keeps the picture quality choice and drops unknown ones', () => {
        expect(normalizeOptions({ quality: 'nhe' }).quality).toBe('nhe');
        expect(normalizeOptions({ quality: '4k' }).quality).toBe('cao');
        expect(normalizeOptions({ fill: 'day' }).fill).toBe('day');
        expect(normalizeOptions({ fill: 'x' }).fill).toBe('chuan');
        expect(normalizeOptions({ musicLevel: 'to' }).musicLevel).toBe('to');
        expect(normalizeOptions({ musicLevel: 'max' }).musicLevel).toBe('vua');
    });

    it('has the same caption looks as the Python tool', () => {
        const py = readFileSync(resolve(__dirname, '../../../../tools/video/lexvid/options.py'), 'utf8');
        const list = (name: string) => [...py.match(new RegExp(`${name} = \\(([^)]*)\\)`))![1].matchAll(/'([a-z-]+)'/g)].map(m => m[1]);
        expect(CAPTION_LOOKS.map(l => l.id)).toEqual(list('CAPTION_LOOKS'));
        expect(CAPTION_POS.map(l => l.id)).toEqual(list('CAPTION_POS'));
        expect(CAPTION_SIZES.map(l => l.id)).toEqual(list('CAPTION_SIZES'));
    });
    it('has the same transitions and motions as the Python tool and the studio', () => {
        const root = resolve(__dirname, '../../../../tools/video');
        const py = readFileSync(resolve(root, 'lexvid/options.py'), 'utf8');
        const ids = (src: string, re: RegExp) => [...src.match(re)![1].matchAll(/'([a-z-]+)'/g)].map(m => m[1]);
        const tr = TRANSITIONS.map(l => l.id);
        const mo = MOTIONS.map(l => l.id);
        expect(tr).toEqual(ids(py, /TRANSITIONS = \(([^)]*)\)/));
        expect(mo).toEqual(ids(py, /MOTIONS = \(([^)]*)\)/));
        expect(tr).toEqual(ids(readFileSync(resolve(root, 'studio/src/transitions.ts'), 'utf8'), /TRANSITIONS = \[([^\]]*)\]/));
        expect(mo).toEqual(ids(readFileSync(resolve(root, 'studio/src/transitions.ts'), 'utf8'), /MOTIONS = \[([^\]]*)\]/));
        expect(normalizeOptions({ transition: 'quet', motion: 'manh' })).toMatchObject({ transition: 'quet', motion: 'manh' });
        expect(normalizeOptions({ transition: 'x', motion: 'y' })).toEqual(DEFAULT_OPTIONS);
    });
    it('has the same shapes, backdrops, fonts and accents as the Python tool and the studio', () => {
        const root = resolve(__dirname, '../../../../tools/video');
        const py = readFileSync(resolve(root, 'lexvid/options.py'), 'utf8');
        const theme = readFileSync(resolve(root, 'studio/src/theme.ts'), 'utf8');
        const ids = (src: string, re: RegExp) => [...src.match(re)![1].matchAll(/'([a-z-]+)'/g)].map(m => m[1]);
        for (const [name, list] of [
            ['SHAPES', SHAPES],
            ['BACKDROPS', BACKDROPS],
            ['FONTS', FONTS],
            ['PROGRESS_STYLES', PROGRESS_STYLES],
            ['WATERMARK_POS', WATERMARK_POS],
            ['COVER_LAYOUTS', COVER_LAYOUTS],
            ['SCENE_STYLES', SCENE_STYLES],
            ['DECORS', DECORS],
            ['VARIETIES', VARIETIES],
            ['QUALITIES', QUALITIES],
            ['MUSIC_LEVELS', MUSIC_LEVELS],
            ['FILLS', FILLS],
            ['PROGRESS_STYLES', PROGRESS_STYLES],
            ['WATERMARK_POS', WATERMARK_POS],
            ['COVER_LAYOUTS', COVER_LAYOUTS],
        ] as const) {
            const mine = list.map(l => l.id);
            expect(mine).toEqual(ids(py, new RegExp(`${name} = \\(([^)]*)\\)`)));
            expect(mine).toEqual(ids(theme, new RegExp(`${name} = \\[([^\\]]*)\\]`)));
        }
        expect([...ACCENTS]).toEqual(ids(py, /ACCENTS = \(([^)]*)\)/));
        for (const a of ACCENTS) expect(theme).toContain(a.includes('-') ? `'${a}':` : `${a}:`);
        expect(normalizeOptions({ shape: 'mem', backdrop: 'cham', font: 'lexend', accent: 'do' })).toMatchObject({ shape: 'mem', backdrop: 'cham', font: 'lexend', accent: 'do' });
        expect(normalizeOptions({ shape: 'x', backdrop: 'y', font: 'z', accent: 'w' })).toEqual(DEFAULT_OPTIONS);
    });
    it('keeps a logo only when it is a small png, svg or webp data URL', () => {
        const png = 'data:image/png;base64,iVBORw0KGgo=';
        expect(normalizeOptions({ watermark: 'anh', watermarkImage: png })).toMatchObject({ watermark: 'anh', watermarkImage: png });
        // No picture: the text mark instead
        expect(normalizeOptions({ watermark: 'anh' }).watermark).toBe('chu');
        expect(normalizeOptions({ watermark: 'anh', watermarkImage: 'https://x.test/a.png' })).toMatchObject({ watermark: 'chu', watermarkImage: '' });
        expect(normalizeOptions({ watermark: 'anh', watermarkImage: 'data:text/html;base64,AAAA' }).watermarkImage).toBe('');
        expect(normalizeOptions({ watermark: 'anh', watermarkImage: 'data:image/png;base64,' + 'A'.repeat(IMAGE_MAX) }).watermarkImage).toBe('');
        expect(normalizeOptions({ watermarkOpacity: 5 }).watermarkOpacity).toBe(1);
        expect(normalizeOptions({ watermarkOpacity: 0 }).watermarkOpacity).toBe(0.4);
        expect(normalizeOptions({ watermarkText: '  Lexica VN  ' }).watermarkText).toBe('Lexica VN');
        expect(normalizeOptions({ watermarkText: 'x'.repeat(50) }).watermarkText).toHaveLength(20);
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
