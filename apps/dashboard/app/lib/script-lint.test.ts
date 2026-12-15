import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseScript } from './script';
import { addScene, lintScript, looksEnglish, SCENE_TEMPLATES } from './script-lint';

describe('lintScript: sticker', () => {
    it('flags a sticker that is too long', () => {
        const issues = lintScript(parseScript('[0-4s]\nNÓI: Một câu.\nNHÃN: ' + 'x'.repeat(30) + '\nCHỮ: Dòng'));
        expect(issues.map(i => i.text)).toEqual(['NHÃN dài 30 ký tự; chỉ giữ 24 ký tự đầu.']);
    });
});

describe('lintScript: transition', () => {
    it('flags a CHUYỂN word that matches nothing', () => {
        const scenes = parseScript('[0-4s]\nNÓI: Một.\n\n[4-8s]\nNÓI: Hai.\nCHUYỂN: bay');
        expect(lintScript(scenes).some(i => i.text.includes('CHUYỂN không có từ khoá "bay"'))).toBe(true);
        expect(lintScript(parseScript('[0-4s]\nNÓI: Một.\n\n[4-8s]\nNÓI: Hai.\nCHUYỂN: lật')).some(i => i.text.includes('CHUYỂN'))).toBe(false);
    });
});

describe('lintScript: clips', () => {
    it('asks for a clip line, and for a clip that was not added', () => {
        const scene = (screen: string[]) => ({ ...parseScript('KIỂU: clip\nCHỮ: x.mp4\nNÓI: Xin chào.')[0], screen });
        expect(lintScript([scene(['Chú thích'])]).some(i => i.text.includes('ten-file.mp4'))).toBe(true);
        expect(lintScript([scene(['chua-co.mp4'])]).some(i => i.text.includes('Clip của tôi'))).toBe(true);
    });
});

describe('lintScript: pictures', () => {
    const scene = (screen: string[]) => ({ ...parseScript('KIỂU: hình\nCHỮ: x.png\nNÓI: Xin chào.')[0], screen });
    it('asks for a picture line, and for a picture that was not added', () => {
        expect(lintScript([scene(['Chú thích'])]).some(i => i.text.includes('ten-file.png'))).toBe(true);
        expect(lintScript([scene(['chua-co.png'])]).some(i => i.text.includes('Hình của tôi'))).toBe(true);
    });
});

describe('lintScript', () => {
    it('flags English left outside braces', () => {
        const issues = lintScript(parseScript('[0-5s]\nNÓI: Number one. Your boss asks where you are.\nKIỂU: tin nhắn\nCHỮ: Sếp: Where?'));
        expect(issues.some(i => i.level === 'loi' && i.text.includes('{ }'))).toBe(true);
    });
    it('does not flag Vietnamese or braced English', () => {
        expect(lintScript(parseScript('[0-5s]\nNÓI: Kẹt xe mà nhắn sếp cả đoạn dài là hơi thừa nha. {Running late.}\nCHỮ: Running late.'))).toEqual([]);
        expect(looksEnglish('Kẹt xe thì nhắn gọn')).toBe(false);
    });
    it('passes on the scene problems the builder reports', () => {
        const issues = lintScript(parseScript('[0-5s]\nKIỂU: so sánh\nCHỮ: chỉ một dòng\n\n[5-9s]\nKIỂU: bay lượn\nCHỮ: x'));
        expect(issues.map(i => i.text).join(' ')).toMatch(/so sánh/);
        expect(issues.map(i => i.text).join(' ')).toMatch(/bay lượn/);
    });
});

describe('scene templates', () => {
    it('every template parses into its own kind with no problems', () => {
        for (const [kind, block] of Object.entries(SCENE_TEMPLATES)) {
            const scenes = parseScript(addScene('', [], kind));
            expect(scenes, kind).toHaveLength(1);
            expect(scenes[0].kind, kind).toBe(kind);
            expect(lintScript(scenes), kind).toEqual([]);
            expect(block.length).toBeGreaterThan(0);
        }
    });
    it('are timed after the last scene', () => {
        const base = '[0-5s]\nNÓI: {Hi.}\nCHỮ: Hi';
        expect(addScene(base, parseScript(base), 'quote')).toContain('[5-11s]');
    });
});

const FIXTURE = JSON.parse(readFileSync(resolve(__dirname, '../../../../tools/video/fixtures/lint.json'), 'utf8')) as { cases: { name: string; script: string; issues: unknown[] }[] };

describe('same issues as lexvid lint (Python)', () => {
    for (const c of FIXTURE.cases) {
        it(c.name, () => {
            expect(lintScript(parseScript(c.script), 'x')).toEqual(c.issues);
        });
    }
});
