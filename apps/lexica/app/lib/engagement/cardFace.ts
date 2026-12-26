import { topicOf, type TopicId } from './collection';
import type { VocabCardData } from '../../types/vocab';

/**
 * Which face a learn card wears (docs/LEXICA_DESIGN_B.md, "Các mặt thẻ học").
 * It follows the sentence, never chance, so a card always looks the same:
 *
 * - ticket: a sentence about a trip, as a boarding pass whose stub tears off.
 * - chat: an everyday sentence, as a message from a friend.
 * - bill: a sentence about money, as a receipt that prints the meaning.
 * - news: a sentence about society, technology or science, as a clipping.
 * - deck: everything else, as a collectible card in its topic colour.
 *
 * One more face, the poster (the word itself, huge), is the review question
 * in components/ReviewSession.tsx: words met before are only asked there.
 */
export type CardFace = 'deck' | 'chat' | 'ticket' | 'bill' | 'news';

/** Topics whose sentences read like something a friend would text. */
const CHAT_TOPICS: readonly TopicId[] = ['love', 'social', 'people'];

/** The longest sentence each face has room for, with the meaning open. */
export const FACE_MAX_CHARS: Record<CardFace, number> = { chat: 95, ticket: 95, bill: 100, news: 105, deck: Infinity };

// JavaScript's \b only knows ASCII letters, so it is used here next to ASCII letters only.
const TRIP = /sân bay|chuyến bay|máy bay|vé (tàu|xe khách|khứ hồi)|du lịch|khách sạn|homestay|resort|hành lý|hộ chiếu|\bvisa\b|đi phượt/i;
/** Place names, with their capitals: "xã hội an toàn" is not Hội An. */
const PLACE = /Đà Lạt|Phú Quốc|Sa Pa|Hội An|Nha Trang/;
/** Real money, stricter than the Tiền bạc topic, whose pattern also catches "giáo viên" and "đánh giá". */
const MONEY = /tiền|lương|giá (vàng|xăng|dầu|thuê|nhà|vé|rẻ|cả|bán|cao|tăng|giảm|gốc)|tăng giá|giảm giá|mua (hàng|sắm|nhà|xe|đồ|chịu)|ngân hàng|trả góp|voucher|hoá đơn|hóa đơn|tiết kiệm|đầu tư|chứng khoán|khoản (nợ|vay|chi)|nợ /i;
const NEWS = /công nghệ|chính phủ|chính sách|nhà nước|báo chí|tin tức|khí hậu|bảo vệ môi trường|ô nhiễm|kinh tế|dân số|nghiên cứu|quốc gia|bầu cử|trận lũ|trận bão|động đất|nhà khoa học|dịch bệnh|đợt dịch|virus|người dân|thế giới|thành phố (sẽ|đang|vừa|cấm|quyết)/i;

export function cardFace(input: {
    card: Pick<VocabCardData, 'scenario'>;
    /** The sentence on the card. */
    sentence: string;
    /** The sentence is the learner's own ("Câu của bạn"): never put in a friend's mouth, or in the news. */
    mine?: boolean;
}): CardFace {
    const { sentence, mine } = input;
    if (mine) return 'deck';
    const topic = topicOf(input.card);
    const fits = (face: CardFace) => sentence.length <= FACE_MAX_CHARS[face];
    if ((TRIP.test(sentence) || PLACE.test(sentence)) && fits('ticket')) return 'ticket';
    if (CHAT_TOPICS.includes(topic) && fits('chat')) return 'chat';
    if (topic === 'money' && MONEY.test(sentence.replace(/đánh giá/gi, '')) && fits('bill')) return 'bill';
    if (NEWS.test(sentence) && fits('news')) return 'news';
    return 'deck';
}

/** Width of a word in em, in lowercase Bricolage 800 with -0.05em tracking. Rounded up per letter. */
export function wordEm(word: string): number {
    let em = 0;
    for (const ch of word.toLowerCase()) em += /[mw]/.test(ch) ? 0.86 : /[ijlftr.,'-]/.test(ch) ? 0.38 : 0.54;
    return em;
}

/**
 * A CSS font size that keeps the longest part of a word or phrase on one line.
 * Needs a parent with `container-type: inline-size`; `gutter` is the px of that
 * width the word cannot use. All lines together stay inside `height` px.
 */
export function fitWord(word: string, { gutter = 0, height, max }: { gutter?: number; height: number; max: number }): string {
    const parts = word.trim().split(/\s+/);
    const longest = Math.max(...parts.map(wordEm), 0.5);
    const cap = Math.floor(Math.min(max, height / parts.length));
    return `min(${cap}px, calc((100cqw - ${gutter}px) / ${longest.toFixed(2)}))`;
}
