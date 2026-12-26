/**
 * How hard the next new Giao tiếp phrases should be. The branch has no level wall: a learner starts
 * at their level, and every phrase they say they already know moves the target past it. Pure.
 */
import type { DifficultyLevel } from '../../types/vocab';
import type { UserCardProgress } from '../eloAlgorithm';
import type { KnownWords } from './known';

const START: Partial<Record<DifficultyLevel, number>> = { beginner: 1000, intermediate: 1060, advanced: 1180, expert: 1220 };
export const TALK_TARGET_MAX = 1280;
/** The last phrases that count, and how many of them it takes to move. */
const WINDOW = 5;
const ENOUGH = 2;
/** Dealt this far above what they already know. */
const STEP = 70;
/** A phrase known at first sight is scheduled this far out (markAsMastered in the store). */
const KNOWN_DAYS = 30;

type Lookup = (cardId: string) => { elo: number; branch?: 'cert' | 'talk' } | undefined;

export function talkTarget(level: DifficultyLevel | 'all' | null | undefined, progress: Record<string, UserCardProgress>, known: KnownWords, card: Lookup): number {
    const start = (level && level !== 'all' && START[level]) || 1000;
    const signals: [cardId: string, at: number][] = [
        ...Object.entries(known),
        ...Object.values(progress).filter((p) => (p.intervalDays ?? 0) >= KNOWN_DAYS && p.wrongCount === 0).map((p): [string, number] => [p.cardId, p.lastReviewedAt]),
    ];
    const elos = signals
        .sort((a, b) => b[1] - a[1])
        .map(([id]) => card(id))
        .filter((c) => c?.branch === 'talk')
        .slice(0, WINDOW)
        .map((c) => c!.elo);
    if (elos.length < ENOUGH) return start;
    const mean = elos.reduce((a, b) => a + b, 0) / elos.length;
    return Math.min(TALK_TARGET_MAX, Math.max(start, Math.round(mean) + STEP));
}
