import type { DifficultyLevel } from '../../types/vocab';
import { getDeckCards } from '../content/repository';
import type { LearningPath } from './path';

/** Giao tiếp phrases at the learner's level that they have not started yet. */
export function talkNewLeft(progress: Record<string, unknown>, level: DifficultyLevel | 'all' | null): number {
    return getDeckCards().filter(
        (c) => c.branch === 'talk' && (!level || level === 'all' || c.level === level) && !progress[c.id],
    ).length;
}

/** True when a Giao tiếp learner who has begun has run out of new phrases (issue #218). */
export function talkRanOut(path: Pick<LearningPath, 'branch' | 'level'> | null, progress: Record<string, unknown>): boolean {
    if (!path || path.branch !== 'talk') return false;
    if (Object.keys(progress).length === 0) return false;
    return talkNewLeft(progress, path.level) === 0;
}
