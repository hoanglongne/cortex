import { describe, expect, it } from 'vitest';
import { TALK_CARDS } from '../../app/data/talkCards';
import { VOCAB_DATABASE } from '../../app/data/vocabCards';
import { blockedReason, playable } from '../../app/lib/games/playable';
import { todaysPicks, type PickId } from '../../app/lib/games/picks';
import { finishGame, leaveGame, noteAnswers, startGame } from '../../app/lib/games/session';
import type { GameCard } from '../../app/lib/games/rounds';

const talk = TALK_CARDS as unknown as GameCard[];
const cert = VOCAB_DATABASE.slice(0, 200) as unknown as GameCard[];

describe('games playable with the learner’s words (#220)', () => {
    it('blocks the single-word games for a phrase-only (Giao tiếp) pool', () => {
        for (const g of ['grid', 'detective']) {
            expect(playable(g, talk)).toBe(false);
            expect(blockedReason(g, talk)).toMatch(/từ đơn/);
        }
        // Mưa từ takes short phrases
        expect(playable('rain', talk)).toBe(true);
        expect(blockedReason('rain', talk.slice(0, 2))).toMatch(/cụm ngắn/);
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
        expect(leaveGame(2500)).toEqual({ game: 'rain', ms: 1500, answers: [], words: 0 });
        expect(leaveGame(3000)).toBeNull();
    });
    it('hands over what was answered before leaving, and only counts what a game graded itself', () => {
        const answers = [{ cardId: 'a', correct: true }, { cardId: 'b', correct: false }];
        startGame('spell', 0);
        noteAnswers(answers);
        expect(leaveGame(10)).toMatchObject({ answers, words: 2 });
        startGame('market', 0);
        noteAnswers(answers, true);
        expect(leaveGame(10)).toMatchObject({ answers: [], words: 2 });
        startGame('spell', 0);
        noteAnswers(answers);
        finishGame(5);
        expect(leaveGame(10)).toBeNull();
    });
});
