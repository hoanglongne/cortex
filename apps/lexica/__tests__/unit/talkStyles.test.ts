import { describe, expect, it } from 'vitest';
import { TALK_CARDS } from '../../app/data/talkCards';
import { TALK_STYLES } from '../../app/data/talkStyles';
import { generateInitialDeck } from '../../app/lib/eloAlgorithm';
import { scenarioFor } from '../../app/lib/content/persona';

describe('Câu ví dụ theo đời bạn', () => {
    const cards = new Map(TALK_CARDS.map((c) => [c.id, c]));

    it('holds the phrase word for word, in four different sentences', () => {
        const bad: string[] = [];
        for (const [id, styles] of Object.entries(TALK_STYLES)) {
            const card = cards.get(id);
            if (!card) { bad.push(`${id}: no card`); continue; }
            const all = [card.scenario, ...Object.values(styles)];
            if (new Set(all).size !== 4) bad.push(`${id}: repeated sentence`);
            for (const [style, text] of Object.entries(styles)) {
                if (!text.toLowerCase().includes(card.word.toLowerCase())) bad.push(`${id} ${style}: no "${card.word}"`);
                if (text.length > 120) bad.push(`${id} ${style}: too long`);
            }
        }
        expect(bad).toEqual([]);
    });

    it('are dealt more often to someone who chose a style, and never only them', () => {
        const stats = { currentElo: 1000, totalSwipes: 0, correctSwipes: 0, wrongSwipes: 0, recentSwipes: [], seenCardIds: [] };
        const share = (style: 'tech' | null) => {
            const dealt = Array.from({ length: 80 }, () => generateInitialDeck(stats, {}, 'intermediate', [], false, 'talk', {}, 0, style)).flat();
            return dealt.filter((c) => TALK_STYLES[c.id]).length / dealt.length;
        };
        const [plain, tech] = [share(null), share('tech')];
        expect(tech).toBeGreaterThan(plain + 0.15);
        expect(tech).toBeLessThan(1);
    });

    it('shows the learner\'s style, and the everyday sentence for the rest', () => {
        const card = cards.get('g017')!;
        expect(scenarioFor(card, 'tech')).toBe(TALK_STYLES.g017.tech);
        expect(scenarioFor(card, 'casual')).toBe(card.scenario);
        expect(scenarioFor(card, null)).toBe(card.scenario);
    });
});
