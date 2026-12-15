import { describe, expect, it } from 'vitest';
import { dueSoon, quizPicks, sameIds } from '../../app/lib/buddyDue';

const DAY = 24 * 60 * 60 * 1000;
const now = Date.UTC(2026, 11, 6, 12);
const p = (days: number, state: 'seed' | 'sprout' | 'gold' | 'mastered' = 'sprout') => ({ nextReviewAt: now + days * DAY, state });

describe('dueSoon', () => {
    it('lists words due in the next 2 days, most overdue first', () => {
        const progress = { later: p(5), soon: p(1.5), overdue: p(-3), today: p(0) };
        expect(dueSoon(progress, now)).toEqual(['overdue', 'today', 'soon']);
    });

    it('leaves out mastered words and caps the list', () => {
        const progress = { done: p(0, 'mastered'), a: p(0), b: p(0.1), c: p(0.2) };
        expect(dueSoon(progress, now)).not.toContain('done');
        expect(dueSoon(progress, now, 2, 2)).toEqual(['a', 'b']);
    });

    it('is empty with no progress', () => {
        expect(dueSoon({}, now)).toEqual([]);
    });
});

describe('quizPicks', () => {
    it('keeps the words this deck has, up to the limit', () => {
        expect(quizPicks(['a', 'x', 'b', 'c'], (id) => id !== 'x', 2)).toEqual(['a', 'b']);
    });
});

describe('sameIds', () => {
    it('compares order and content', () => {
        expect(sameIds(['a', 'b'], ['a', 'b'])).toBe(true);
        expect(sameIds(['a', 'b'], ['b', 'a'])).toBe(false);
        expect(sameIds(['a'], ['a', 'b'])).toBe(false);
    });
});
