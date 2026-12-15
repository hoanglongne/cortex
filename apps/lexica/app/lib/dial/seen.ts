/**
 * Whether to introduce Blend on Home (issue #221). Nobody found Blend: no menu
 * linked to it. The card shows to a learner who has enough words for Blend to
 * find some in a text, until they try it, and goes away for a week when put away.
 */
export const BLEND_MIN_WORDS = 10;
const TRIED_KEY = 'lexica-blend-tried-v1';

export function showBlendIntro(input: { words: number; tried: boolean; dismissed: boolean }): boolean {
    return input.words >= BLEND_MIN_WORDS && !input.tried && !input.dismissed;
}

export function blendTried(): boolean {
    try {
        return localStorage.getItem(TRIED_KEY) === '1';
    } catch {
        return false;
    }
}

/** Remember that Blend was tried; true the first time only (so the event is sent once). */
export function markBlendTried(): boolean {
    if (blendTried()) return false;
    try {
        localStorage.setItem(TRIED_KEY, '1');
    } catch {
        // Private mode: the card may show again, no harm.
    }
    return true;
}
