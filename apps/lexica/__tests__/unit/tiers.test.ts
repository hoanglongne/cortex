import { describe, expect, it } from 'vitest';
import { featureTier, nextTierHint, studyDays } from '../../app/lib/tiers';

describe('featureTier', () => {
    it('starts at F0', () => {
        expect(featureTier({ days: 0, words: 0 })).toBe(0);
        expect(featureTier({ days: 2, words: 29 })).toBe(0);
    });
    it('opens F1 after 3 days or 30 words', () => {
        expect(featureTier({ days: 3, words: 0 })).toBe(1);
        expect(featureTier({ days: 1, words: 30 })).toBe(1);
        expect(featureTier({ days: 6, words: 500 })).toBe(1);
    });
    it('opens F2 after 7 days', () => {
        expect(featureTier({ days: 7, words: 0 })).toBe(2);
    });
    it('lets the learner open everything early', () => {
        expect(featureTier({ days: 0, words: 0, unlocked: 2 })).toBe(2);
    });
});

describe('studyDays', () => {
    it('counts a day once across both records', () => {
        expect(studyDays(['2026-11-01', '2026-11-02'], { '2026-11-02': {}, '2026-11-03': {} })).toBe(3);
    });
});

describe('nextTierHint', () => {
    it('says what opens next', () => {
        expect(nextTierHint(0, 1, 12)).toContain('2 ngày');
        expect(nextTierHint(0, 1, 12)).toContain('còn 18');
        expect(nextTierHint(1, 4, 40)).toContain('3 ngày');
        expect(nextTierHint(2, 9, 40)).toBeNull();
    });
});
