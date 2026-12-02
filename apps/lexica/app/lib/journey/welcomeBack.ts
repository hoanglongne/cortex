/**
 * "Chào mừng quay lại" (docs: .agents/churn-prevention-2026-11.md): a learner
 * who did at least one day and then stayed away a few days sees a warm line on
 * Home, with what they already have. No guilt, no streak talk. Pure functions.
 */

/** Days away before the card shows (a guess; tune from the real gaps people take). */
export const WELCOME_BACK_AFTER_DAYS = 3;

const dayNumber = (date: string): number => {
    const [y, m, d] = date.split('-').map(Number);
    return Math.round(Date.UTC(y, m - 1, d) / 86_400_000);
};

/** Whole days from `from` to `to` ('YYYY-MM-DD', local dates). */
export function daysBetween(from: string, to: string): number {
    return dayNumber(to) - dayNumber(from);
}

export interface WelcomeBack {
    /** Days since the last activity. */
    gap: number;
    /** Key to put the card away until the next gap. */
    id: string;
}

/**
 * The card to show, or null. Needs a past activity, at least one finished day,
 * a gap of WELCOME_BACK_AFTER_DAYS or more, and the card not put away for this gap.
 */
export function welcomeBack(opts: {
    lastActivityDate: string | null;
    today: string;
    daysDone: number;
    dismissed: Record<string, string>;
}): WelcomeBack | null {
    const { lastActivityDate, today, daysDone, dismissed } = opts;
    if (!lastActivityDate || daysDone < 1) return null;
    const gap = daysBetween(lastActivityDate, today);
    if (gap < WELCOME_BACK_AFTER_DAYS) return null;
    const id = `welcome-back-${lastActivityDate}`;
    if (dismissed[id]) return null;
    return { gap, id };
}

/** What they already have, in words: the most meaningful number first. */
export function haveLine(counts: { hieu: number; dung: number }): string | null {
    if (counts.dung > 0) return `Bạn đã dùng được ${counts.dung} từ. Chúng vẫn ở đây.`;
    if (counts.hieu > 0) return `Bạn đã học ${counts.hieu} từ. Chúng vẫn ở đây.`;
    return null;
}
