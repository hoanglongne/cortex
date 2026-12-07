import { describe, expect, it } from 'vitest';
import { took } from '../noi-dung/VideoBuilds';

describe('took', () => {
    const at = (a: string, b: string) => took({ status: 'xong', started_at: `2026-12-07T10:${a}Z`, finished_at: `2026-12-07T10:${b}Z` });
    it('says how long a finished build took', () => {
        expect(at('00:00', '04:12')).toBe('4 phút 12 giây');
        expect(at('00:00', '00:45')).toBe('45 giây');
    });
    it('says nothing for a build that is running, failed or missing a time', () => {
        expect(took({ status: 'dang_dung', started_at: '2026-12-07T10:00:00Z', finished_at: null })).toBe('');
        expect(took({ status: 'loi', started_at: '2026-12-07T10:00:00Z', finished_at: '2026-12-07T10:01:00Z' })).toBe('');
        expect(took({ status: 'xong', started_at: null, finished_at: null })).toBe('');
    });
});
