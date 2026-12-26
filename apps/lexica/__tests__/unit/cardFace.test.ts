import { describe, expect, it } from 'vitest';
import { cardFace, FACE_MAX_CHARS, fitWord, wordEm } from '../../app/lib/engagement/cardFace';

const face = (scenario: string, extra: { mine?: boolean } = {}) =>
    cardFace({ card: { scenario }, sentence: scenario, ...extra });

describe('cardFace', () => {
    it('shows a new word as a deck card', () => {
        expect(face('Sếp dời deadline sang thứ Hai.')).toBe('deck');
    });
    it('shows an everyday sentence as a chat', () => {
        expect(face('Crush nhắn tin mà mình không dám trả lời.')).toBe('chat');
    });
    it('shows a trip as a ticket, even when the topic is a chat one', () => {
        expect(face('Khách sạn nằm ở vị trí CENTRAL, đi bộ năm phút là ra chợ.')).toBe('ticket');
        expect(face('Bố ACCOMPANY Linh ra sân bay, dặn dò đủ thứ.')).toBe('ticket');
    });
    it('shows real money as a receipt, not every "giá"', () => {
        expect(face('Tháng này mình đặt BUDGET chỉ hai triệu cho tiền ăn.')).toBe('bill');
        expect(face('Mỗi giáo viên có STYLE dạy riêng.')).toBe('deck');
        expect(face('Thầy đánh giá cao bài OBJECTIVE này.')).toBe('deck');
    });
    it('shows society and science as a clipping, and never reads "ai" as AI', () => {
        expect(face('LIMITATION của nghiên cứu là chỉ khảo sát học sinh ở một nơi.')).toBe('news');
        expect(face('Buổi học thêm kéo dài nên ai cũng thấy BORING.')).toBe('deck');
    });
    it("never puts the learner's own sentence, or a long one, in the chat", () => {
        expect(face('Crush nhắn tin cho mình.', { mine: true })).toBe('deck');
        expect(face('Crush ' + 'a'.repeat(FACE_MAX_CHARS.chat))).toBe('deck');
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
