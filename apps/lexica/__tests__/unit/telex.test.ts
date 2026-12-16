import { describe, expect, it } from 'vitest';
import { fromTelex } from '../../app/lib/telex';

describe('fromTelex', () => {
    it('leaves plain English alone', () => {
        expect(fromTelex('wonder')).toBe('wonder');
        expect(fromTelex('')).toBe('');
        expect(fromTelex('look forward to')).toBe('look forward to');
    });
    it('gives back the w that Telex made into ư', () => {
        expect(fromTelex('ưhat')).toBe('what');
        expect(fromTelex('ƯHAT')).toBe('WHAT');
        expect(fromTelex('ưondẻ')).toBe('wonder');
        expect(fromTelex('ươ')).toBe('wow');
    });
    it('gives back ow, aw, aa, ee, oo, dd', () => {
        expect(fromTelex('shơ')).toBe('show');
        expect(fromTelex('lăn')).toBe('lawn');
        expect(fromTelex('câr')).toBe('caar');
        expect(fromTelex('sêe')).toBe('seee');
        expect(fromTelex('adđress')).toBe('adddress');
        expect(fromTelex('đ')).toBe('dd');
        expect(fromTelex('Đ')).toBe('DD');
    });
    it('gives back tone keys', () => {
        expect(fromTelex('ák')).toBe('ask');
        expect(fromTelex('dổ')).toBe('door');
        expect(fromTelex('ÁK')).toBe('ASK');
    });
});
