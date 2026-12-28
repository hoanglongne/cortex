import { describe, expect, it } from 'vitest';
import { parseThemePref, resolveTheme, THEME_BOOT } from '../../app/lib/theme';

describe('theme (#146 round 3)', () => {
    it('defaults to cream and follows the system when asked', () => {
        expect(parseThemePref(null)).toBe('light');
        expect(parseThemePref('nope')).toBe('light');
        expect(resolveTheme('light', true)).toBe('light');
        expect(resolveTheme('system', true)).toBe('dark');
        expect(resolveTheme('system', false)).toBe('light');
    });
    it('keeps an explicit dark choice', () => {
        expect(parseThemePref('dark')).toBe('dark');
        expect(resolveTheme('dark', false)).toBe('dark');
    });
    it('boot script is valid JS', () => {
        expect(() => new Function(THEME_BOOT)).not.toThrow();
    });
});
