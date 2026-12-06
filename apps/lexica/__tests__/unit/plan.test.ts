import { describe, expect, it } from 'vitest';
import { CUES, cueLabel, planMessage, planSentence, validTime } from '../../app/lib/plan';

describe('plan (issue #283)', () => {
    it('writes the plan as one if-then sentence', () => expect(planSentence({ cue: 'dinner', at_time: '20:30' })).toBe('Nếu sau bữa tối thì mình học Lexica lúc 20:30.'));
    it('knows its cues and falls back to the raw id', () => {
        expect(CUES).toHaveLength(5);
        expect(cueLabel('bed')).toBe('Trước khi ngủ');
        expect(cueLabel('x')).toBe('x');
    });
    it('accepts only real times', () => {
        expect(['00:00', '07:05', '23:59'].every(validTime)).toBe(true);
        expect(['24:00', '7:05', '12:60', ''].some(validTime)).toBe(false);
    });
    it('explains server errors', () => {
        expect(planMessage('error: nudged today')).toMatch(/Mai nhắc/);
        expect(planMessage('odd')).toBe('odd');
    });
});
