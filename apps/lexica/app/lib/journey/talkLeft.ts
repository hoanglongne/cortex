import { getDeckCards } from '../content/repository';
import type { KnownWords } from './known';
import type { Branch, LearningPath } from './path';

/** Cards of a branch the learner has not started, nor said they know. Neither branch has a level wall (talkLevel.ts, certLevel.ts). */
export function newCardsLeft(branch: Branch, progress: Record<string, unknown>, known: KnownWords = {}): number {
    return getDeckCards().filter((c) => (c.branch ?? 'cert') === branch && !progress[c.id] && known[c.id] === undefined).length;
}

export const talkNewLeft = (progress: Record<string, unknown>, known: KnownWords = {}): number => newCardsLeft('talk', progress, known);

/** All the words a branch holds: a path never promises more than this. */
export const branchSize = (branch: Branch): number => newCardsLeft(branch, {});

/** True when a Giao tiếp learner who has begun has run out of new phrases (issue #218). */
export function talkRanOut(path: Pick<LearningPath, 'branch'> | null, progress: Record<string, unknown>, known: KnownWords = {}): boolean {
    if (!path || path.branch !== 'talk') return false;
    if (Object.keys(progress).length === 0) return false;
    return talkNewLeft(progress, known) === 0;
}
