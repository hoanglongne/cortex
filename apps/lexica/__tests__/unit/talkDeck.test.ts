import { describe, expect, it } from 'vitest';
import { TALK_CARDS, TALK_RETIRED } from '../../app/data/talkCards';
import { TALK_NOTES } from '../../app/data/talkNotes';
import { FIRST_PHRASES } from '../../app/components/TryFirst';
import { getDeckCards } from '../../app/lib/content/repository';
import { getDueCards } from '../../app/lib/eloAlgorithm';

/**
 * Quality bar for the bundled Giao tiếp cards (issue #218, docs/LEXICA_TALK_AUDIT.md).
 * The same bar applies to cards Studio publishes in the talk pack.
 */
describe('bundled Giao tiếp deck', () => {
    const dealt = TALK_CARDS.filter((c) => !TALK_RETIRED.has(c.id));

    it('has a month of phrases worth learning, at 10 a day', () => {
        expect(dealt.length).toBeGreaterThanOrEqual(280);
        for (const level of ['intermediate', 'advanced']) expect(dealt.filter((c) => c.level === level).length, level).toBeGreaterThanOrEqual(100);
    });

    it('deals a phrase only with a reason to learn it, and every reason belongs to a phrase', () => {
        const ids = new Set(TALK_CARDS.map((c) => c.id));
        expect(Object.keys(TALK_NOTES).filter((id) => !ids.has(id))).toEqual([]);
        for (const c of dealt) {
            expect(c.note?.length ?? 0, c.word).toBeGreaterThan(20);
            expect(c.note!.length, c.word).toBeLessThanOrEqual(110);
        }
        // No easy level any more: what is dealt starts at intermediate
        expect(dealt.filter((c) => c.level === 'beginner').map((c) => c.word)).toEqual([]);
    });

    it('never deals or reviews the phrases learners laughed at', () => {
        const dealtIds = new Set(getDeckCards().map((c) => c.id));
        const past = (cardId: string) => ({ cardId, state: 'seed' as const, lastReviewedAt: 0, nextReviewAt: 1, reviewCount: 1, wrongCount: 0 });
        for (const word of ['thanks a lot', 'turn left', 'happy birthday', 'take the subway', 'miss you', "I'm full", 'to go', 'the bill', 'excuse me', 'good luck']) {
            const c = TALK_CARDS.find((x) => x.word === word)!;
            expect(dealtIds.has(c.id), word).toBe(false);
            expect(getDueCards({ [c.id]: past(c.id) }), word).toEqual([]);
        }
        expect(getDueCards({ g174: past('g174') })).toHaveLength(1);
    });

    it('opens with phrases that are dealt', () => {
        for (const w of FIRST_PHRASES) expect(dealt.some((c) => c.word === w), w).toBe(true);
    });

    it('has unique ids and phrases', () => {
        expect(new Set(TALK_CARDS.map((c) => c.id)).size).toBe(TALK_CARDS.length);
        expect(new Set(TALK_CARDS.map((c) => c.word.toLowerCase())).size).toBe(TALK_CARDS.length);
        for (const c of TALK_CARDS) expect(c.id).toMatch(/^g\d{3}$/);
    });

    it('uses the phrase in its own sentence', () => {
        const missing = TALK_CARDS.filter((c) => !(c.scenario ?? '').toLowerCase().includes(c.word.toLowerCase())).map((c) => c.id);
        expect(missing).toEqual([]);
    });

    it('gives every card a situation to say it in, with a model answer that uses the phrase', () => {
        const bad = TALK_CARDS.filter((c) => !c.situation.prompt.trim() || !c.situation.model.trim() || !c.situation.model.toLowerCase().includes(c.word.toLowerCase())).map((c) => c.id);
        expect(bad).toEqual([]);
    });

    it('has a Vietnamese meaning and a level on every card', () => {
        for (const c of TALK_CARDS) {
            expect(c.translationHint.trim().length).toBeGreaterThan(2);
            expect(['beginner', 'intermediate', 'advanced']).toContain(c.level);
        }
    });

    it('keeps elo in step with the level', () => {
        const range = { beginner: [800, 899], intermediate: [900, 1199], advanced: [1100, 1500] } as const;
        const off = TALK_CARDS.filter((c) => c.elo < range[c.level as keyof typeof range][0] || c.elo > range[c.level as keyof typeof range][1]).map((c) => c.id);
        expect(off).toEqual([]);
    });

    it('has the deeper phrases: idioms, phrasal verbs and polite wording', () => {
        const words = TALK_CARDS.map((c) => c.word.toLowerCase());
        ['i was wondering if', 'i hate to bother you', 'with all due respect', 'break the ice', 'burn the midnight oil', 'call off', 'come across'].forEach((w) => expect(words, w).toContain(w));
    });
});
