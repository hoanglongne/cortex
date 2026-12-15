import { describe, expect, it } from 'vitest';
import { nextMilestone, statsStory, type StoryInput } from '../../app/lib/statsStory';

const base: StoryInput = { reachedNow: 0, reachedBefore: 0, activeNow: 0, activeBefore: 0, streak: 0, longest: 0, learned: 0 };

describe('statsStory', () => {
    it('says how much faster than last week, against the learner only', () => {
        const s = statsStory({ ...base, reachedNow: 15, reachedBefore: 10, activeNow: 5, learned: 40 });
        expect(s.tone).toBe('up');
        expect(s.headline).toBe('Nhanh hơn tuần trước 50%');
    });
    it('is kind when the week is slower', () => {
        const s = statsStory({ ...base, reachedNow: 2, reachedBefore: 10 });
        expect(s.tone).toBe('down');
        expect(s.headline).toMatch(/chậm hơn một chút/);
        expect(s.sub).not.toMatch(/tệ|thua|kém/);
    });
    it('handles a first week and a steady one', () => {
        expect(statsStory({ ...base, reachedNow: 4 }).headline).toMatch(/4 từ lên bước mới/);
        expect(statsStory({ ...base, reachedNow: 5, reachedBefore: 5 }).tone).toBe('steady');
        expect(statsStory(base).tone).toBe('start');
    });
    it('picks the milestone closest to done', () => {
        expect(nextMilestone(6, 12)).toMatchObject({ kind: 'streak', goal: 7, left: 1 });
        expect(nextMilestone(0, 45)).toMatchObject({ kind: 'words', goal: 50, left: 5 });
        expect(nextMilestone(365, 2000)).toBeNull();
    });
    it('celebrates a milestone just reached', () => {
        expect(statsStory({ ...base, streak: 7, longest: 7 }).badge).toBe('Chuỗi 7 ngày');
        expect(statsStory({ ...base, streak: 7, longest: 7 }).reached).toEqual({ kind: 'streak', n: 7 });
        expect(statsStory({ ...base, streak: 2, longest: 9, learned: 100 }).reached).toEqual({ kind: 'words', n: 100 });
        expect(statsStory({ ...base, streak: 5, longest: 5 }).badge).toBe('Kỷ lục chuỗi của bạn');
        expect(statsStory({ ...base, streak: 2, longest: 9, learned: 100 }).badge).toBe('100 từ');
        expect(statsStory({ ...base, streak: 2, longest: 9, learned: 99 }).badge).toBeNull();
    });
});
