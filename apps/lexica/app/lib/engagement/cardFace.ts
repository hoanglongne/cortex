import { topicOf, type TopicId } from './collection';
import type { VocabCardData } from '../../types/vocab';

/**
 * Which face a learn card wears (docs/LEXICA_DESIGN_B.md, "Ba mặt thẻ học").
 * It follows the sentence, never chance, so a card always looks the same:
 *
 * - chat: an everyday sentence, as a message from a friend.
 * - deck: everything else, as a collectible card in its topic colour.
 *
 * The third face, the poster (the word itself, huge), is the review question
 * in components/ReviewSession.tsx: words met before are only asked there.
 */
export type CardFace = 'deck' | 'chat';

/** Topics whose sentences read like something a friend would text. */
const CHAT_TOPICS: readonly TopicId[] = ['love', 'social', 'people'];

/** Longer sentences leave no room for the reply bubble. */
export const CHAT_MAX_CHARS = 95;

export function cardFace(input: {
    card: Pick<VocabCardData, 'scenario'>;
    /** The sentence on the card. */
    sentence: string;
    /** The sentence is the learner's own ("Câu của bạn"): never put in a friend's mouth. */
    mine?: boolean;
}): CardFace {
    if (!input.mine && input.sentence.length <= CHAT_MAX_CHARS && CHAT_TOPICS.includes(topicOf(input.card))) return 'chat';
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
