import { describe, expect, it } from 'vitest';
import { addWeeks, daysBetween, mondayOf, weekLabel } from './week';

describe('week helpers', () => {
    it('finds the Monday', () => {
        expect(mondayOf(new Date(2026, 11, 2))).toBe('2026-11-30'); // Wednesday
        expect(mondayOf(new Date(2026, 10, 30))).toBe('2026-11-30'); // Monday
        expect(mondayOf(new Date(2026, 11, 6))).toBe('2026-11-30'); // Sunday
    });
    it('adds weeks across months and years', () => {
        expect(addWeeks('2026-12-28', 1)).toBe('2027-01-04');
    });
    it('counts days', () => expect(daysBetween('2026-11-30', '2026-12-02')).toBe(2));
    it('labels a week', () => expect(weekLabel('2026-11-30')).toBe('30/11 – 06/12'));
});
