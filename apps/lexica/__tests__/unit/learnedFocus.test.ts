import { describe, it, expect } from 'vitest';
import { learnedFocus } from '../../app/lib/engagement/learnedFocus';

describe('learnedFocus', () => {
    it('puts hard words first', () => expect(learnedFocus(3, 5)).toBe('hard'));
    it('falls back to fading words', () => expect(learnedFocus(0, 5)).toBe('fading'));
    it('shows no primary action when nothing is due', () => expect(learnedFocus(0, 0)).toBe('none'));
});
