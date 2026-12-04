import { describe, expect, it } from 'vitest';
import { CURRENT_PHASE, PHASES, conditionMet } from './plan';

const n = { active3plus: 12, d1Known: true, d7Known: false, interview2: 5 };

describe('conditionMet', () => {
    it('measures what the dashboard can see', () => {
        expect(conditionMet({ kind: 'active3plus', min: 30 }, n)).toEqual({ met: false, now: '12/30' });
        expect(conditionMet({ kind: 'd1' }, n)?.met).toBe(true);
        expect(conditionMet({ kind: 'd7' }, n)?.met).toBe(false);
        expect(conditionMet({ kind: 'interview2', min: 5 }, n)?.met).toBe(true);
    });
    it('leaves manual conditions to you', () => {
        expect(conditionMet({ kind: 'manual' }, n)).toBeNull();
    });
});

describe('PHASES', () => {
    it('has exactly one current phase, and it ends on 15/01/2027', () => {
        expect(PHASES.filter(p => p.status === 'dang')).toHaveLength(1);
        expect(CURRENT_PHASE.end).toBe('2027-01-15');
    });
});
