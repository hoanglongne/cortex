import { describe, expect, it } from 'vitest';
import { TALK_CARDS, TALK_RETIRED } from '../../app/data/talkCards';
import { getDeckCards } from '../../app/lib/content/repository';

/**
 * Quality bar for the bundled Giao tiếp cards (issue #218, docs/LEXICA_TALK_AUDIT.md).
 * The same bar applies to cards Studio publishes in the talk pack.
 */
describe('bundled Giao tiếp deck', () => {
    it('is big enough for half the 30-day path, with room for the three levels', () => {
        expect(TALK_CARDS.length).toBeGreaterThanOrEqual(450);
        for (const level of ['beginner', 'intermediate', 'advanced']) expect(TALK_CARDS.filter((c) => c.level === level).length).toBeGreaterThanOrEqual(20);
        // A new learner takes 10 words a day: the beginner cards alone should last more than a week
        expect(TALK_CARDS.filter((c) => c.level === 'beginner').length).toBeGreaterThanOrEqual(70);
    });

    it('covers the everyday topics the audit found empty', () => {
        const words = TALK_CARDS.map((c) => c.word.toLowerCase());
        const has = (w: string) => expect(words, w).toContain(w);
        // sorry / thanks / favours, greetings, food, shopping, travel, phone, health, interview, complaints, home and tech
        ['sorry about that', 'thanks a lot', 'could you', 'nice to meet you', "i'll have", 'how much is', 'excuse me', 'boarding pass', 'let me know', 'i have a fever', 'my strengths', "i'd like a refund", 'log in'].forEach(has);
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

    it('stops dealing the phrases that are too easy (#339), but keeps them for progress already made', () => {
        const ids = new Set(TALK_CARDS.map((c) => c.id));
        expect([...TALK_RETIRED].filter((id) => !ids.has(id))).toEqual([]);
        const dealt = new Set(getDeckCards().map((c) => c.id));
        for (const id of ['g043', 'g096', 'g273', 'g287', 'g440']) {
            expect(dealt.has(id), id).toBe(false);
            expect(TALK_CARDS.some((c) => c.id === id), id).toBe(true);
        }
        // What is still dealt: enough for a week at the first level, and plenty above it
        const left = TALK_CARDS.filter((c) => !TALK_RETIRED.has(c.id));
        expect(left.filter((c) => c.level === 'beginner').length).toBeGreaterThanOrEqual(55);
        expect(left.filter((c) => c.level === 'intermediate').length).toBeGreaterThanOrEqual(200);
        expect(left.filter((c) => c.level === 'advanced').length).toBeGreaterThanOrEqual(90);
    });

    it('has the deeper phrases: idioms, phrasal verbs and polite wording', () => {
        const words = TALK_CARDS.map((c) => c.word.toLowerCase());
        ['i was wondering if', 'i hate to bother you', 'with all due respect', 'break the ice', 'burn the midnight oil', 'call off', 'come across'].forEach((w) => expect(words, w).toContain(w));
    });
});
