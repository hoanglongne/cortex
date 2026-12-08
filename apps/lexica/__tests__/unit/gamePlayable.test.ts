import { describe, expect, it } from 'vitest';
import { TALK_CARDS } from '../../app/data/talkCards';
import { VOCAB_DATABASE } from '../../app/data/vocabCards';
import { blockedReason, playable } from '../../app/lib/games/playable';
import { todaysPicks, type PickId } from '../../app/lib/games/picks';
import { finishGame, leaveGame, startGame } from '../../app/lib/games/session';
import type { GameCard } from '../../app/lib/games/rounds';

const talk = TALK_CARDS as unknown as GameCard[];
const cert = VOCAB_DATABASE.slice(0, 200) as unknown as GameCard[];

describe('games playable with the learner’s words (#220)', () => {
    it('blocks the single-word games for a phrase-only (Giao tiếp) pool', () => {
        for (const g of ['rain', 'grid', 'detective']) {
            expect(playable(g, talk)).toBe(false);
            expect(blockedReason(g, talk)).toMatch(/từ đơn/);
        }
        expect(playable('blitz', talk)).toBe(true);
        expect(blockedReason('boss', talk)).toBeNull();
    });

    it('lets them through with enough single words', () => {
        for (const g of ['rain', 'grid', 'detective']) expect(playable(g, cert)).toBe(true);
    });

    it('never picks an unplayable game, on any day', () => {
        const can = (id: PickId) => playable(id, talk);
        for (let d = 1; d <= 28; d++) {
            const picks = todaysPicks(`2026-12-${String(d).padStart(2, '0')}`, 'talk', 0, can);
            expect(picks).toHaveLength(3);
            for (const p of picks) expect(can(p.id)).toBe(true);
        }
    });
});

describe('game session timing', () => {
    it('reports a finished game’s length and nothing on leave', () => {
        startGame('blitz', 1000);
        expect(finishGame(4000)).toBe(3000);
        expect(leaveGame(5000)).toBeNull();
    });
    it('reports a game left before the end', () => {
        startGame('rain', 1000);
        expect(leaveGame(2500)).toEqual({ game: 'rain', ms: 1500 });
        expect(leaveGame(3000)).toBeNull();
    });
});
