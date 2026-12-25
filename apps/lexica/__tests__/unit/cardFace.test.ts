import { describe, expect, it } from 'vitest';
import { cardFace, CHAT_MAX_CHARS, fitWord, wordEm } from '../../app/lib/engagement/cardFace';

const face = (scenario: string, extra: { mine?: boolean } = {}) =>
    cardFace({ card: { scenario }, sentence: scenario, ...extra });

describe('cardFace', () => {
    it('shows a new word as a deck card', () => {
        expect(face('Sếp dời deadline sang thứ Hai.')).toBe('deck');
    });
    it('shows an everyday sentence as a chat', () => {
        expect(face('Crush nhắn tin mà mình không dám trả lời.')).toBe('chat');
    });
    it("never puts the learner's own sentence, or a long one, in the chat", () => {
        expect(face('Crush nhắn tin cho mình.', { mine: true })).toBe('deck');
        expect(face('Crush ' + 'a'.repeat(CHAT_MAX_CHARS))).toBe('deck');
    });
});

describe('fitWord', () => {
    it('caps a short word and divides the width by a long one', () => {
        expect(fitWord('get', { gutter: 40, height: 200, max: 90 })).toBe('min(90px, calc((100cqw - 40px) / 1.46))');
        expect(wordEm('industrialization')).toBeGreaterThan(wordEm('budget'));
    });
    it('sizes a phrase by its longest part and its line count', () => {
        expect(fitWord('get it', { height: 100, max: 90 })).toBe('min(50px, calc((100cqw - 0px) / 1.46))');
    });
});
