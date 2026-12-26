import { beforeEach, describe, expect, it } from 'vitest';
import { CERT_TOO_EASY } from '../../app/data/certTooEasy';
import { VOCAB_DATABASE } from '../../app/data/vocabCards';
import { getAlbumCards, getCard, getDeckCards, isTooEasy } from '../../app/lib/content/repository';
import { generateInitialDeck } from '../../app/lib/eloAlgorithm';
import { certTarget, nearTarget, outgrown } from '../../app/lib/journey/certLevel';
import { useLexicaStore } from '../../app/store/lexicaStore';

const stats = { currentElo: 1000, totalSwipes: 0, correctSwipes: 0, wrongSwipes: 0, recentSwipes: [], seenCardIds: [] };
const card = (id: string) => ({ elo: Number(id) });
const base = { level: 'beginner' as const, elo: 1000, progress: {}, known: {} };
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const deal = (known: Record<string, number>, since = 0) => Array.from({ length: 30 }, () => generateInitialDeck(stats, {}, 'beginner', [], false, 'cert', known, since)).flat();
const urgent = VOCAB_DATABASE.filter((c) => c.word === 'URGENT').map((c) => c.id);

describe('Chứng chỉ difficulty', () => {
    it('starts inside the chosen level and climbs past what the learner already knows', () => {
        expect(certTarget(base, card)).toBe(900);
        expect(certTarget({ ...base, elo: 820 }, card)).toBe(820);
        expect(certTarget({ ...base, level: 'advanced' }, card)).toBe(1150);
        expect(certTarget({ ...base, known: { 900: 1, 910: 2 } }, card)).toBe(900);
        expect(certTarget({ ...base, known: { 930: 1, 940: 2, 950: 3 } }, card)).toBe(1000);
        // Stepping down to an easier level starts afresh
        expect(certTarget({ ...base, known: { 1200: 1, 1210: 2, 1220: 3 }, since: 10 }, card)).toBe(900);
    });

    it('says which level the learner has climbed into', () => {
        expect(outgrown('beginner', 940)).toBeNull();
        expect(outgrown('beginner', 1000)).toBe('intermediate');
        expect(outgrown('expert', 1500)).toBeNull();
        expect(outgrown('all', 1300)).toBeNull();
    });

    it('widens the pool when few words are left near the target', () => {
        const cards = Array.from({ length: 50 }, (_, i) => ({ elo: 800 + i * 10 }));
        expect(nearTarget(cards, 1300)).toHaveLength(30);
        expect(nearTarget(cards.slice(0, 5), 1300)).toHaveLength(5);
    });

    it('deals harder words, past the level, to someone who knows the first ones', () => {
        const hard = getDeckCards().filter((c) => c.branch !== 'talk' && c.elo >= 1040 && c.elo <= 1060).slice(0, 4);
        const known = Object.fromEntries(hard.map((c, i) => [c.id, i + 1]));
        expect(mean(deal({}).map((c) => c.elo))).toBeLessThan(950);
        expect(mean(deal(known).map((c) => c.elo))).toBeGreaterThan(1050);
        expect(mean(deal(known, 100).map((c) => c.elo))).toBeLessThan(950);
    });
});

describe('Chứng chỉ words', () => {
    it('never deals a word too easy to teach, and lists only words of the deck', () => {
        const words = new Set(VOCAB_DATABASE.map((c) => c.word.toLowerCase()));
        for (const w of CERT_TOO_EASY) expect(words.has(w), w).toBe(true);
        expect(getDeckCards().some((c) => c.branch !== 'talk' && CERT_TOO_EASY.has(c.word.toLowerCase()))).toBe(false);
        const hungry = VOCAB_DATABASE.find((c) => c.word === 'HUNGRY')!;
        expect(isTooEasy(hungry.id)).toBe(true);
        expect(getCard(hungry.id)).toBeDefined();
    });

    it('deals each word once, and not again once met under another card', () => {
        expect(urgent.length).toBeGreaterThan(1);
        const words = getDeckCards().filter((c) => c.branch !== 'talk').map((c) => c.word);
        expect(new Set(words).size).toBe(words.length);
        const met = { [urgent[1]]: { cardId: urgent[1], state: 'seed' as const, lastReviewedAt: 1, nextReviewAt: 9e15, reviewCount: 1, wrongCount: 0 } };
        const dealt = Array.from({ length: 60 }, () => generateInitialDeck({ ...stats, currentElo: 845 }, met, 'beginner')).flat();
        expect(dealt.some((c) => c.word === 'URGENT')).toBe(false);
        // The album keeps the copy the learner has
        expect(getAlbumCards(met).filter((c) => c.word === 'URGENT').map((c) => c.id)).toEqual([urgent[1]]);
        expect(getAlbumCards().filter((c) => c.word === 'URGENT').map((c) => c.id)).toEqual([urgent[0]]);
    });

    it('does not queue a word already met under another card', () => {
        useLexicaStore.setState({ cardProgress: {}, knownWords: { [urgent[0]]: 1 }, queuedCardIds: [], currentDeck: [] });
        expect(useLexicaStore.getState().queueCards([urgent[1]])).toBe(0);
    });
});

describe('the deck in hand', () => {
    beforeEach(() => useLexicaStore.setState({ cardProgress: {}, knownWords: {}, queuedCardIds: [], selectedLevel: 'beginner', levelSince: 0, path: { branch: 'cert', pace: 10, level: 'beginner', startDate: '2026-12-26', seen: [] } }));

    it('swaps easy words out after three known harder ones, keeping the learner’s own picks', () => {
        const deck = getDeckCards().filter((c) => c.branch !== 'talk');
        const hard = deck.filter((c) => c.elo === 950 || c.elo === 960).slice(0, 3);
        const [easy, mine] = deck.filter((c) => c.elo <= 830);
        useLexicaStore.setState({ currentDeck: [...hard, easy].map((c) => ({ ...c, state: 'seed' as const })).concat({ ...mine, state: 'seed' as const, queued: true }) });
        for (const c of hard) useLexicaStore.getState().markKnown(c.id);
        const ids = useLexicaStore.getState().currentDeck.map((c) => c.id);
        expect(ids).toContain(mine.id);
        expect(ids).not.toContain(easy.id);
        expect(ids).toHaveLength(2);
    });
});
