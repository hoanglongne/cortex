import { getDeckCards } from '../content/repository';
import type { KnownWords } from './known';
import type { LearningPath } from './path';

/** Giao tiếp phrases the learner has not started, nor said they know. The branch has no level wall (talkLevel.ts). */
export function talkNewLeft(progress: Record<string, unknown>, known: KnownWords = {}): number {
    return getDeckCards().filter(
        (c) => c.branch === 'talk' && !progress[c.id] && known[c.id] === undefined,
    ).length;
}

/** True when a Giao tiếp learner who has begun has run out of new phrases (issue #218). */
export function talkRanOut(path: Pick<LearningPath, 'branch'> | null, progress: Record<string, unknown>, known: KnownWords = {}): boolean {
    if (!path || path.branch !== 'talk') return false;
    if (Object.keys(progress).length === 0) return false;
    return talkNewLeft(progress, known) === 0;
}
