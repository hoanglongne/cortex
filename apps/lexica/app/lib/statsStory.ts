/**
 * The story at the top of "Thống kê" (issue #215): this week against the
 * learner's own last week, the next milestone, and a note when one was just
 * reached. Only ever against themselves, never against other people. Pure.
 */
export const STREAK_MILESTONES = [3, 7, 14, 30, 60, 100, 200, 365] as const;
export const WORD_MILESTONES = [10, 25, 50, 100, 200, 300, 500, 750, 1000, 1500, 2000] as const;

export interface StoryInput {
    /** Words that reached a new step in the last 7 days, and in the 7 before. */
    reachedNow: number;
    reachedBefore: number;
    activeNow: number;
    activeBefore: number;
    streak: number;
    longest: number;
    learned: number;
}

export interface Milestone {
    kind: 'streak' | 'words';
    label: string;
    have: number;
    goal: number;
    left: number;
}

export interface Story {
    tone: 'start' | 'up' | 'steady' | 'down' | 'quiet';
    headline: string;
    sub: string;
    next: Milestone | null;
    /** A milestone reached right now, to celebrate. */
    badge: string | null;
    /** The same milestone as data, for its badge art. */
    reached: { kind: 'streak' | 'words'; n: number } | null;
}

const nextOf = (have: number, steps: readonly number[]): number | null => steps.find((n) => n > have) ?? null;

export function nextMilestone(streak: number, learned: number): Milestone | null {
    const s = nextOf(streak, STREAK_MILESTONES);
    const w = nextOf(learned, WORD_MILESTONES);
    const cands: Milestone[] = [];
    if (s !== null) cands.push({ kind: 'streak', label: `Chuỗi ${s} ngày`, have: streak, goal: s, left: s - streak });
    if (w !== null) cands.push({ kind: 'words', label: `${w} từ`, have: learned, goal: w, left: w - learned });
    // The one that is closest to done (largest share), so there is always something near
    cands.sort((a, b) => b.have / b.goal - a.have / a.goal);
    return cands[0] ?? null;
}

export function statsStory(i: StoryInput): Story {
    const next = nextMilestone(i.streak, i.learned);
    let badge: string | null = null;
    let reached: Story['reached'] = null;
    if ((STREAK_MILESTONES as readonly number[]).includes(i.streak)) {
        badge = `Chuỗi ${i.streak} ngày`;
        reached = { kind: 'streak', n: i.streak };
    } else if (i.streak >= 3 && i.streak === i.longest) {
        badge = 'Kỷ lục chuỗi của bạn';
        reached = { kind: 'streak', n: i.streak };
    } else if ((WORD_MILESTONES as readonly number[]).includes(i.learned)) {
        badge = `${i.learned} từ`;
        reached = { kind: 'words', n: i.learned };
    }

    if (i.reachedNow === 0 && i.reachedBefore === 0) {
        return { tone: i.activeNow > 0 ? 'quiet' : 'start', headline: i.activeNow > 0 ? `Tuần này bạn học ${i.activeNow}/7 ngày` : 'Tuần này chưa có từ nào lên bước mới', sub: 'Một phiên 5 phút là đủ để bắt đầu chuỗi mới.', next, badge, reached };
    }
    if (i.reachedBefore === 0) {
        return { tone: 'up', headline: `Tuần này bạn đưa ${i.reachedNow} từ lên bước mới`, sub: `Tuần trước chưa có từ nào. Bạn đã học ${i.activeNow}/7 ngày.`, next, badge, reached };
    }
    const diff = i.reachedNow - i.reachedBefore;
    if (diff > 0) {
        const pct = Math.round((diff / i.reachedBefore) * 100);
        return { tone: 'up', headline: `Nhanh hơn tuần trước ${pct}%`, sub: `${i.reachedNow} từ lên bước mới, tuần trước ${i.reachedBefore}. Bạn học ${i.activeNow}/7 ngày.`, next, badge, reached };
    }
    if (diff === 0) {
        return { tone: 'steady', headline: 'Giữ nhịp như tuần trước', sub: `${i.reachedNow} từ lên bước mới, đều tay. Bạn học ${i.activeNow}/7 ngày.`, next, badge, reached };
    }
    return { tone: 'down', headline: 'Tuần này chậm hơn một chút', sub: `${i.reachedNow} từ lên bước mới so với ${i.reachedBefore}. Một phiên ngắn hôm nay là kéo lại được.`, next, badge, reached };
}
