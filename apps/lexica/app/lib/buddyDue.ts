/**
 * "Đố đúng lúc sắp quên" (issue #278, supabase/migrations/0012_buddy_features.sql).
 * Each learner publishes the card ids that fall due in the next 2 days, so a
 * buddy who sets a quiz can pick those: asking from memory right before a word
 * fades is what keeps it longest. Only ids leave the device. Pure, unit tested.
 */
import type { UserCardProgress } from './eloAlgorithm';

const DAY = 24 * 60 * 60 * 1000;
export const DUE_DAYS = 2;
export const DUE_CAP = 30;

/** Card ids due within `days` (overdue first), mastered ones left out, at most `cap`. */
export function dueSoon(progress: Record<string, Pick<UserCardProgress, 'nextReviewAt' | 'state'>>, now: number, days = DUE_DAYS, cap = DUE_CAP): string[] {
    return Object.entries(progress)
        .filter(([, p]) => p.state !== 'mastered' && p.nextReviewAt <= now + days * DAY)
        .sort((a, b) => a[1].nextReviewAt - b[1].nextReviewAt)
        .slice(0, cap)
        .map(([id]) => id);
}

/** The buddy's due words that exist in this deck, at most `max`, in the order they came. */
export function quizPicks(due: readonly string[], inDeck: (id: string) => boolean, max: number): string[] {
    return due.filter(inDeck).slice(0, max);
}

/** Same ids, so the list need not be sent again. */
export const sameIds = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((id, i) => id === b[i]);
