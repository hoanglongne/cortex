import { describe, expect, it } from 'vitest';
import { TALK_CARDS } from '../../app/data/talkCards';

/**
 * Quality bar for the bundled Giao tiếp cards (issue #218, docs/LEXICA_TALK_AUDIT.md).
 * The same bar applies to cards Studio publishes in the talk pack.
 */
describe('bundled Giao tiếp deck', () => {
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
        const bad = TALK_CARDS.filter((c) => !c.situation.prompt.trim() || !c.situation.model.trim() || !c.situation.model.toLowerCase().includes(c.word.toLowerCase().split(' ')[0])).map((c) => c.id);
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
});
