/**
 * Blend's place on Home (issue #221): shown to a learner who has enough words for
 * Blend to find some in a text, and whether they tried it yet.
 */
export const BLEND_MIN_WORDS = 10;
const TRIED_KEY = 'lexica-blend-tried-v1';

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
        // Private mode: the first-try event may be sent again, no harm.
    }
    return true;
}
