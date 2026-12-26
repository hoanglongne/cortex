/**
 * How hard the next new Chứng chỉ words should be. The learner starts where the level test (or the
 * level they chose) puts them, and every word they say they already know moves the target past it,
 * into the next level when need be, instead of holding them inside one level's word list. Pure.
 */
import type { DifficultyLevel } from '../../types/vocab';
import type { UserCardProgress } from '../eloAlgorithm';
import { ELO_CEIL, LEVELS, levelForElo } from '../levels';
import type { KnownWords } from './known';
import { knownElos } from './talkLevel';

/** It takes this many known words to move: one or two easy ones are found at every level. */
const ENOUGH = 3;
const STEP = 60;
const EDGE = 50;
/** New words come from this far around the target… */
const BAND = 60;
/** …widened until there are this many to pick from. */
const MIN_POOL = 30;

type Lookup = (cardId: string) => { elo: number; branch?: 'cert' | 'talk' } | undefined;

export interface CertTargetInput {
    level: DifficultyLevel | 'all' | null | undefined;
    /** The learner's ELO: moves only with the level test. */
    elo: number;
    progress: Record<string, UserCardProgress>;
    known: KnownWords;
    /** When the level was last chosen: words known before that do not count, so stepping down works. */
    since?: number;
}

export function certTarget({ level, elo, progress, known, since = 0 }: CertTargetInput, card: Lookup): number {
    const own = LEVELS.find((l) => l.id === level);
    // Never right at the level's top edge: half of the first words would come from the next level.
    const start = own ? Math.min(own.eloMax - EDGE, Math.max(own.eloMin, elo)) : elo;
    const elos = knownElos('cert', progress, known, card, since);
    if (elos.length < ENOUGH) return start;
    const mean = elos.reduce((a, b) => a + b, 0) / elos.length;
    return Math.min(ELO_CEIL, Math.max(start, Math.round(mean) + STEP));
}

/** The cards nearest the target: enough of them that a deck is not always the same ten. */
export function nearTarget<T extends { elo: number }>(cards: readonly T[], target: number): T[] {
    const near = [...cards].sort((a, b) => Math.abs(a.elo - target) - Math.abs(b.elo - target));
    const inBand = near.filter((c) => Math.abs(c.elo - target) <= BAND);
    return inBand.length >= MIN_POOL ? inBand : near.slice(0, MIN_POOL);
}

/** The higher level the learner has climbed into by words they already knew, or null. */
export function outgrown(level: DifficultyLevel | 'all' | null | undefined, target: number): DifficultyLevel | null {
    const at = LEVELS.findIndex((l) => l.id === level);
    const now = LEVELS.findIndex((l) => l.id === levelForElo(target));
    return at >= 0 && now > at && target > LEVELS[at].eloMax ? LEVELS[at + 1].id : null;
}
