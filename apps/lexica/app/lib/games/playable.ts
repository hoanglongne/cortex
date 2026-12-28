/**
 * Whether a game has enough words of the right shape to be played (issue #220,
 * docs/LEXICA_GAMES_AUDIT.md section 3). Bẫy chữ and Thám tử từ work on single
 * words of letters only, Mưa từ on words and short phrases, and the Giao tiếp deck is almost all phrases, so
 * a learner on that branch can have plenty of words and still an empty game.
 * Pure, unit tested.
 */
import { typable } from './rain';
import { MAX_LEN as GRID_MAX, MIN_LEN as GRID_MIN } from './grid';
import type { GameCard } from './rounds';

const single = (c: GameCard) => /^[a-z]+$/i.test(c.word.trim());

/** Fewest fitting words each shape-limited game needs; other games only need the general minimum. */
export const NEEDS: Record<string, { min: number; fits: (c: GameCard) => boolean; what?: string }> = {
    rain: { min: 6, fits: typable, what: 'từ hoặc cụm ngắn' },
    grid: { min: 5, fits: (c) => single(c) && c.word.trim().length >= GRID_MIN && c.word.trim().length <= GRID_MAX },
    // One case per word, eight cases a game; fewer than that and the lineup often cannot be built.
    detective: { min: 8, fits: single },
};

/** How many of `known` the game can use, and how many it needs; null when the game takes any word. */
export function shapeNeed(game: string, known: readonly GameCard[]): { have: number; need: number } | null {
    const rule = NEEDS[game];
    if (!rule) return null;
    return { have: known.filter(rule.fits).length, need: rule.min };
}

export function playable(game: string, known: readonly GameCard[]): boolean {
    const n = shapeNeed(game, known);
    return !n || n.have >= n.need;
}

/** Why a game cannot be played yet, in one line for its tile. */
export function blockedReason(game: string, known: readonly GameCard[]): string | null {
    const n = shapeNeed(game, known);
    if (!n || n.have >= n.need) return null;
    const what = NEEDS[game].what;
    if (what) return `Cần ${n.need} ${what} đã học (bạn có ${n.have}).`;
    return `Cần ${n.need} từ đơn đã học (bạn có ${n.have}). Cụm Giao tiếp chưa dùng được ở game này.`;
}
