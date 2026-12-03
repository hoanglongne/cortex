import { describe, expect, it } from 'vitest';
import { chunk, parseScript, scriptLength, toSrt } from './script';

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
        expect(s[0]).toEqual({ start: 0, end: 4, say: 'Kẹt xe mà nhắn sếp cả đoạn là hơi thừa nha.', onScreen: '"I\'m so sorry…" (dài quá)', shot: 'Cầm điện thoại' });
        expect(s[1].start).toBe(4);
        expect(scriptLength(s)).toBe(12);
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
