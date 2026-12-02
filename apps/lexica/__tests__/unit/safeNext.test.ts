import { describe, expect, it } from 'vitest';
import { safeNext } from '../../app/lib/safeNext';

describe('safeNext', () => {
    it('keeps paths inside the app', () => {
        expect(safeNext('/me')).toBe('/me');
        expect(safeNext('/today?more=1')).toBe('/today?more=1');
    });
    it('sends everything else home', () => {
        for (const bad of [null, '', 'https://evil.example', '//evil.example', '/\\evil.example', 'me', 'javascript:alert(1)']) expect(safeNext(bad)).toBe('/');
    });
});
