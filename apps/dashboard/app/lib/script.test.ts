import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { chunk, parseScript, transitionId, recordPieces, scriptLength, slug, splitParts, toSrt, videoPackage } from './script';

// Same cases as the Python video tool (tools/video), so both read scripts alike
const FIXTURES = JSON.parse(readFileSync(resolve(__dirname, '../../../../tools/video/fixtures/scripts.json'), 'utf8')) as {
    cases: { name: string; script: string; scenes: { start: number; end: number; say: string; parts: [string, string][]; onScreen: string; shot: string; kind?: string; screen?: string[] }[] }[];
};

describe('shared script fixtures', () => {
    for (const c of FIXTURES.cases) {
        it(c.name, () => {
            const got = parseScript(c.script);
            expect(got).toHaveLength(c.scenes.length);
            got.forEach((s, i) => {
                const want = c.scenes[i];
                expect(s.start).toBeCloseTo(want.start, 3);
                expect(s.end).toBeCloseTo(want.end, 3);
                expect({ say: s.say, parts: s.parts.map(p => [p.lang, p.text]), onScreen: s.onScreen, shot: s.shot }).toEqual({
                    say: want.say,
                    parts: want.parts,
                    onScreen: want.onScreen,
                    shot: want.shot,
                });
                expect(s.kind).toBe(want.kind ?? 'card');
                if (want.screen) expect(s.screen).toEqual(want.screen);
            });
        });
    }

    it('splitParts merges neighbours of the same language', () => {
        expect(splitParts('a {b} {c} d')).toEqual([
            { lang: 'vi', text: 'a' },
            { lang: 'en', text: 'b c' },
            { lang: 'vi', text: 'd' },
        ]);
    });
});

const SCRIPT = `[0-4s]
NÓI: Kẹt xe mà nhắn sếp cả đoạn là hơi thừa nha.
CHỮ: "I'm so sorry…" (dài quá)
CẢNH: Cầm điện thoại

[4-12s]
NÓI: Người ta nhắn gọn vầy thôi: Running late, be there in 15.
CHỮ: Running late, be there in 15.`;

describe('parseScript', () => {
    it('reads timed scenes with what is said, on screen and the shot', () => {
        const s = parseScript(SCRIPT);
        expect(s).toHaveLength(2);
        expect(s[0]).toEqual({
            start: 0,
            end: 4,
            say: 'Kẹt xe mà nhắn sếp cả đoạn là hơi thừa nha.',
            parts: [{ lang: 'vi', text: 'Kẹt xe mà nhắn sếp cả đoạn là hơi thừa nha.' }],
            onScreen: '"I\'m so sorry…" (dài quá)',
            screen: ['"I\'m so sorry…" (dài quá)'],
            shot: 'Cầm điện thoại',
            kind: 'card',
            look: [],
            sticker: '',
            transition: '',
        });
        expect(s[1].start).toBe(4);
        expect(scriptLength(s)).toBe(12);
    });

    it('reads a CHUYỂN line as the way a scene arrives, not as on-screen text or speech', () => {
        const [a, b] = parseScript('[0-4s]\nNÓI: Một.\n\n[4-8s]\nNÓI: Hai.\nCHUYỂN: Lật\nCHỮ: Hai');
        expect(a.transition).toBe('');
        expect(b).toMatchObject({ say: 'Hai.', transition: 'Lật', onScreen: 'Hai' });
        expect(parseScript('[0-4s]\nNOI: x\nCHUYEN: day len')[0]).toMatchObject({ say: 'x', transition: 'day len' });
        expect(transitionId('Đẩy lên')).toBe('day-len');
        expect(transitionId('QUÉT MÀU')).toBe('quet');
        expect(transitionId('bay')).toBeNull();
    });

    it('reads an NHÃN line as a sticker, not as speech', () => {
        const [s] = parseScript('[0-4s]\nNÓI: Nói một câu.\nNHÃN:   🔥  Hay dùng\nKIỂU: thẻ\nCHỮ: Một dòng');
        expect(s).toMatchObject({ say: 'Nói một câu.', sticker: '🔥 Hay dùng', onScreen: 'Một dòng' });
        expect(parseScript('[0-4s]\nNOI: x\nNHAN: y')[0]).toMatchObject({ say: 'x', sticker: 'y' });
    });

    it('accepts an en dash and estimates missing times from the words', () => {
        const s = parseScript('[0–3s] Câu mở\nNÓI: một hai ba bốn năm\n\nNÓI: sáu bảy tám chín mười');
        expect(s[0]).toMatchObject({ start: 0, end: 3, say: 'Câu mở một hai ba bốn năm' });
        expect(s[1].start).toBe(3);
        expect(s[1].end).toBeCloseTo(5, 5);
    });

    it('treats untagged lines as speech and ignores an empty script', () => {
        expect(parseScript('Just say this.')[0].say).toBe('Just say this.');
        expect(parseScript('   ')).toEqual([]);
    });
});

describe('subtitles', () => {
    it('splits long lines at words', () => {
        expect(chunk('one two three four', 9)).toEqual(['one two', 'three', 'four']);
        expect(chunk('Kẹt xe mà nhắn sếp cả đoạn là hơi thừa nha.')).toEqual(['Kẹt xe mà nhắn sếp cả đoạn', 'là hơi thừa nha.']);
        expect(chunk('Người ta nhắn gọn vầy thôi: Running late, be there in 15.')).toEqual(['Người ta nhắn gọn vầy thôi:', 'Running late, be there in 15.']);
    });

    it('writes SubRip cues inside each scene', () => {
        const srt = toSrt(parseScript(SCRIPT));
        expect(srt.startsWith('1\n00:00:00,000 --> ')).toBe(true);
        expect(srt).toContain('Running late, be there in 15.');
        const last = srt.trim().split('\n\n').at(-1)!;
        expect(last).toContain('--> 00:00:12,000');
    });
});

describe('video package', () => {
    it('makes an ASCII slug from a Vietnamese title', () => {
        expect(slug('"Push back" có hai nghĩa (video ngắn)')).toBe('push-back-co-hai-nghia-video-ngan');
        expect(slug('Đường về đích')).toBe('duong-ve-dich');
        expect(slug('!!!')).toBe('video');
    });

    it('lists the Vietnamese pieces to record and packs the scenes', () => {
        const scenes = parseScript(FIXTURES.cases[0].script);
        expect(recordPieces(scenes)).toEqual([
            { scene: 0, text: 'Kẹt xe mà nhắn sếp cả đoạn' },
            { scene: 0, text: 'là hơi thừa nha.' },
            { scene: 1, text: 'Người ta nhắn gọn vầy thôi:' },
        ]);
        const pkg = videoPackage({ title: 'Running late (video ngắn)', pillar: 'Công việc' }, scenes);
        expect(pkg).toMatchObject({ format: 'lexica-video/1', slug: 'running-late-video-ngan', record: 3, pillar: 'Công việc', hook: null });
        expect(pkg.scenes[1].parts[1]).toEqual({ lang: 'en', text: 'Running late, be there in 15.' });
    });
    it('carries only the pictures a hình scene names', () => {
        const scenes = parseScript('KIỂU: hình\nCHỮ: Cat Meo.png\nNÓI: Xin chào.\n\nKIỂU: thẻ\nCHỮ: dog.png\nNÓI: Hi.');
        const lib = { 'cat-meo.png': 'data:image/png;base64,AAAA', 'dog.png': 'data:image/png;base64,BBBB' };
        expect(videoPackage({ title: 'T' }, scenes, undefined, lib).images).toEqual({ 'cat-meo.png': 'data:image/png;base64,AAAA' });
        expect(videoPackage({ title: 'T' }, scenes).images).toBeUndefined();
    });
});
