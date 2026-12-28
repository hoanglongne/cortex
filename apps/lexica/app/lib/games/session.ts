/**
 * One game being played, for measuring (docs/LEXICA_GAMES_DESIGN.md, section 5):
 * how long it took, and whether it was left before the end; and the answers given
 * so far, so leaving early keeps them. Module state, since the start (the game
 * page) and the end (the shared end screen) are far apart.
 */
import type { GameAnswer } from './rounds';

interface Session {
    game: string;
    at: number;
    finished: boolean;
    answers?: readonly GameAnswer[];
    /** The game sent its answers to review itself, one by one (Chợ Đêm): only count them. */
    graded?: boolean;
}
let current: Session | null = null;

export function startGame(game: string, now = Date.now()): void {
    current = { game, at: now, finished: false };
}

/** The answers given so far in the running game (all of them, each time). */
export function noteAnswers(answers: readonly GameAnswer[], graded = false): void {
    if (current && !current.finished) current = { ...current, answers, graded };
}

/** Marks the game finished; returns its length in ms (0 when nothing was started). */
export function finishGame(now = Date.now()): number {
    if (!current) return 0;
    current.finished = true;
    return Math.max(0, now - current.at);
}

export interface Left {
    game: string;
    ms: number;
    /** Answers given before leaving, to grade now; `words` is how many count for the daily goal. */
    answers: readonly GameAnswer[];
    words: number;
}

/** When leaving a game: its length and what was answered if it was left unfinished, else null. Clears it either way. */
export function leaveGame(now = Date.now()): Left | null {
    const c = current;
    current = null;
    if (!c || c.finished) return null;
    const given = c.answers ?? [];
    return { game: c.game, ms: Math.max(0, now - c.at), answers: c.graded ? [] : given, words: given.length };
}
