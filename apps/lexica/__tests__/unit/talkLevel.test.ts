import { beforeEach, describe, expect, it } from 'vitest';
import { getCard } from '../../app/lib/content/repository';
import { generateInitialDeck } from '../../app/lib/eloAlgorithm';
import { TALK_TARGET_MAX, talkTarget } from '../../app/lib/journey/talkLevel';
import { useLexicaStore } from '../../app/store/lexicaStore';

const stats = { currentElo: 1000, totalSwipes: 0, correctSwipes: 0, wrongSwipes: 0, recentSwipes: [], seenCardIds: [] };
const card = (id: string) => ({ elo: Number(id), branch: 'talk' as const });
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

describe('Giao tiếp difficulty', () => {
    it('starts at the level and climbs past what the learner already knows', () => {
        expect(talkTarget('beginner', {}, {}, card)).toBe(1000);
        expect(talkTarget('advanced', {}, {}, card)).toBeGreaterThan(talkTarget('intermediate', {}, {}, card));
        // One tap may be a slip; two move it
        expect(talkTarget('beginner', {}, { 1100: 1 }, card)).toBe(1000);
        expect(talkTarget('beginner', {}, { 1100: 1, 1120: 2 }, card)).toBe(1180);
        // Only the latest count, never below the start, never past the top
        expect(talkTarget('beginner', {}, { 900: 1, 1200: 2, 1201: 3, 1202: 4, 1203: 5, 1204: 6 }, card)).toBe(1272);
        expect(talkTarget('beginner', {}, { 800: 1, 810: 2 }, card)).toBe(1000);
        expect(talkTarget('beginner', {}, { 1290: 1, 1291: 2 }, card)).toBe(TALK_TARGET_MAX);
    });

    it('deals harder phrases to someone who knows the first ones, whatever level is saved', () => {
        const elos = (known: Record<string, number>) => Array.from({ length: 30 }, () => generateInitialDeck(stats, {}, 'beginner', [], false, 'talk', known)).flat().map((c) => c.elo);
        const known = { g025: 1, g120: 2, g477: 3, g480: 4 }; // about 1025
        const before = elos({});
        const after = elos({ ...known, g174: 5, g505: 6, g231: 7 });
        expect(before.length).toBe(300);
        expect(mean(after)).toBeGreaterThan(mean(before) + 60);
    });

    describe('in the store', () => {
        beforeEach(() => {
            useLexicaStore.setState({ cardProgress: {}, knownWords: {}, queuedCardIds: [], selectedLevel: 'beginner', path: { branch: 'talk', pace: 10, level: 'beginner', startDate: '2026-12-26', seen: [] } });
        });

        it('swaps easy phrases out of the deck in hand, and keeps the ones the learner added', () => {
            const at = (id: string, queued = false) => ({ ...getCard(id)!, state: 'seed' as const, ...(queued ? { queued } : {}) });
            useLexicaStore.setState({ currentDeck: [at('g505'), at('g231'), at('g174'), at('g002', true), at('g008')] });
            const { markKnown } = useLexicaStore.getState();
            markKnown('g505');
            markKnown('g231');
            const deck = useLexicaStore.getState().currentDeck.map((c) => c.id);
            expect(deck).toContain('g002');
            expect(deck).toContain('g174');
            expect(deck).not.toContain('g008');
            expect(deck).not.toContain('g505');
            expect(new Set(deck).size).toBe(deck.length);
            expect(deck.length).toBe(3);
        });
    });
});
