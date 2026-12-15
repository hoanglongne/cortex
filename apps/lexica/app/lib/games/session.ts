/**
 * One game being played, for measuring (docs/LEXICA_GAMES_DESIGN.md, section 5):
 * how long it took, and whether it was left before the end. Module state, since
 * the start (the game page) and the end (the shared end screen) are far apart.
 */
let current: { game: string; at: number; finished: boolean } | null = null;

export function startGame(game: string, now = Date.now()): void {
    current = { game, at: now, finished: false };
}

/** Marks the game finished; returns its length in ms (0 when nothing was started). */
export function finishGame(now = Date.now()): number {
    if (!current) return 0;
    current.finished = true;
    return Math.max(0, now - current.at);
}

/** When leaving a game: its length if it was left unfinished, else null. Clears it either way. */
export function leaveGame(now = Date.now()): { game: string; ms: number } | null {
    const c = current;
    current = null;
    if (!c || c.finished) return null;
    return { game: c.game, ms: Math.max(0, now - c.at) };
}
