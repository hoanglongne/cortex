import { describe, expect, it } from 'vitest';
import { parseScript } from './script';
import { addScene, lintScript, looksEnglish, SCENE_TEMPLATES } from './script-lint';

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
