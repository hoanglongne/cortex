/** The one thing the "Từ của tôi" page asks the learner to do first. */
export type LearnedFocus = 'hard' | 'fading' | 'none';

/** Hard words first (the ones being missed), then words about to slip, else nothing. */
export function learnedFocus(hardCount: number, fadingCount: number): LearnedFocus {
    if (hardCount > 0) return 'hard';
    if (fadingCount > 0) return 'fading';
    return 'none';
}
