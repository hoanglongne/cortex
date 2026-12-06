import { describe, expect, it } from 'vitest';
import { MAX_VERSIONS, pushVersion, versionSummary } from './script-versions';

describe('pushVersion', () => {
    it('keeps the previous script when it changed', () => {
        expect(pushVersion([], 'a', 'b', 't1')).toEqual([{ at: 't1', script: 'a' }]);
    });
    it('does nothing when unchanged, empty or already the newest version', () => {
        expect(pushVersion([], 'a', ' a ', 't')).toEqual([]);
        expect(pushVersion([], '', 'b', 't')).toEqual([]);
        expect(pushVersion([], null, 'b', 't')).toEqual([]);
        const v = [{ at: 't0', script: 'a' }];
        expect(pushVersion(v, 'a', 'c', 't')).toBe(v);
    });
    it('keeps only the newest five', () => {
        let v: ReturnType<typeof pushVersion> = [];
        for (let i = 0; i < 8; i++) v = pushVersion(v, `s${i}`, `s${i + 1}`, `t${i}`);
        expect(v).toHaveLength(MAX_VERSIONS);
        expect(v[0].script).toBe('s7');
        expect(v[4].script).toBe('s3');
    });
    it('summarises scenes', () => {
        expect(versionSummary({ at: 't', script: '[0-3s]\nCHỮ: a\n\n[3-6s]\nCHỮ: b' })).toBe('2 cảnh · 28 ký tự');
    });
});
