import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildBrief, extractScript } from './ai-brief';

const base = { guide: 'HD', title: 'T', hook: '', brief: '', script: '', issues: [], revisions: [] };

describe('buildBrief', () => {
    it('asks the AI to ask questions when there is no script', () => {
        const b = buildBrief({ ...base, brief: 'Video về kẹt xe' });
        expect(b).toContain('hỏi tôi tối đa 5 câu');
        expect(b).toContain('Video về kẹt xe');
        expect(b.endsWith('HD\n')).toBe(true);
    });
    it('asks for the edit when there is a script and open requests, leaving done ones out', () => {
        const b = buildBrief({
            ...base,
            script: '[0-3s]\nCHỮ: x',
            revisions: [
                { id: '1', text: 'Chậm hơn', done: false },
                { id: '2', text: 'Đã làm rồi', done: true },
            ],
        });
        expect(b).toContain('chỉ đổi đúng chỗ');
        expect(b).toContain('1. Chậm hơn');
        expect(b).not.toContain('Đã làm rồi');
    });
    it('lists the current check results', () => {
        const b = buildBrief({ ...base, script: 'x', issues: [{ scene: 2, at: 5, level: 'loi', text: 'thiếu {}' }] });
        expect(b).toContain('Lỗi, cảnh 2 (5s): thiếu {}');
    });
});

describe('extractScript', () => {
    it('takes the fenced block that holds scenes', () => {
        const a = 'Đây nhé:\n```\nghi chú\n```\n```text\n[0-3s]\nKIỂU: mở đầu\nCHỮ: Hi\n```\nTóm tắt…';
        expect(extractScript(a)).toBe('[0-3s]\nKIỂU: mở đầu\nCHỮ: Hi');
    });
    it('uses the whole answer when there is no fence', () => {
        expect(extractScript('  [0-3s]\nCHỮ: Hi  ')).toBe('[0-3s]\nCHỮ: Hi');
    });
});

describe('the guide copy served to the browser', () => {
    it('is the same as tools/video/AUTHORING.md (copy it: cp tools/video/AUTHORING.md apps/dashboard/public/video-authoring.md)', () => {
        const src = readFileSync(resolve(__dirname, '../../../../tools/video/AUTHORING.md'), 'utf8');
        const copy = readFileSync(resolve(__dirname, '../../public/video-authoring.md'), 'utf8');
        expect(copy).toBe(src);
    });
});
