import { describe, expect, it } from 'vitest';
import { daysBetween, haveLine, welcomeBack } from '../../app/lib/journey/welcomeBack';

const base = { today: '2026-11-22', daysDone: 3, dismissed: {} as Record<string, string> };

describe('welcomeBack', () => {
    it('counts whole days, also across a month end', () => {
        expect(daysBetween('2026-11-22', '2026-11-22')).toBe(0);
        expect(daysBetween('2026-10-30', '2026-11-02')).toBe(3);
    });

    it('shows after 3 days away, with the gap', () => {
        expect(welcomeBack({ ...base, lastActivityDate: '2026-11-19' })).toEqual({ gap: 3, id: 'welcome-back-2026-11-19' });
    });

    it('stays quiet for a short break, a brand new learner, or no activity', () => {
        expect(welcomeBack({ ...base, lastActivityDate: '2026-11-21' })).toBeNull();
        expect(welcomeBack({ ...base, lastActivityDate: '2026-11-20' })).toBeNull();
        expect(welcomeBack({ ...base, lastActivityDate: '2026-11-10', daysDone: 0 })).toBeNull();
        expect(welcomeBack({ ...base, lastActivityDate: null })).toBeNull();
    });

    it('stays away once put away, and comes back for the next gap', () => {
        const put = { 'welcome-back-2026-11-19': '2026-11-22' };
        expect(welcomeBack({ ...base, lastActivityDate: '2026-11-19', dismissed: put })).toBeNull();
        expect(welcomeBack({ ...base, today: '2026-12-10', lastActivityDate: '2026-12-01', dismissed: put })).not.toBeNull();
    });

    it('says what they have, the most meaningful number first', () => {
        expect(haveLine({ hieu: 20, dung: 4 })).toContain('dùng được 4 từ');
        expect(haveLine({ hieu: 20, dung: 0 })).toContain('học 20 từ');
        expect(haveLine({ hieu: 0, dung: 0 })).toBeNull();
    });
});
