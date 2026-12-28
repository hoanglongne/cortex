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

/** Where a Giao tiếp learner of this level starts. */
export const talkStart = (level: DifficultyLevel): number => START[level] ?? 1000;

/** Three phrases a learner of this level meets first: the ones nearest its starting point. */
export function talkSamples(cards: readonly { id: string; word: string; elo: number }[], level: DifficultyLevel, n = 3): string[] {
    const at = talkStart(level);
    return [...cards].sort((a, b) => Math.abs(a.elo - at) - Math.abs(b.elo - at) || a.word.length - b.word.length || a.id.localeCompare(b.id)).slice(0, n).map((c) => c.word.toLowerCase());
}

type Lookup = (cardId: string) => { elo: number; branch?: 'cert' | 'talk' } | undefined;

/** Difficulty of the last few words of a branch the learner knew at first sight, newest first. */
export function knownElos(branch: 'cert' | 'talk', progress: Record<string, UserCardProgress>, known: KnownWords, card: Lookup, since = 0): number[] {
    const signals: [cardId: string, at: number][] = [
        ...Object.entries(known),
        ...Object.values(progress).filter((p) => (p.intervalDays ?? 0) >= KNOWN_DAYS && p.wrongCount === 0 && p.reviewCount <= 1).map((p): [string, number] => [p.cardId, p.lastReviewedAt]),
    ];
    return signals
        .filter(([, at]) => at >= since)
        .sort((a, b) => b[1] - a[1])
        .map(([id]) => card(id))
        .filter((c) => c && (c.branch ?? 'cert') === branch)
        .slice(0, WINDOW)
        .map((c) => c!.elo);
}

export function talkTarget(level: DifficultyLevel | 'all' | null | undefined, progress: Record<string, UserCardProgress>, known: KnownWords, card: Lookup): number {
    const start = level && level !== 'all' ? talkStart(level) : 1000;
    const elos = knownElos('talk', progress, known, card);
    if (elos.length < ENOUGH) return start;
    const mean = elos.reduce((a, b) => a + b, 0) / elos.length;
    return Math.min(TALK_TARGET_MAX, Math.max(start, Math.round(mean) + STEP));
}
