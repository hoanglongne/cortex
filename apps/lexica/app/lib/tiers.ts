/**
 * Feature tiers (docs/LEXICA_DECK_AND_TIERS_PLAN.md, part B): which places the
 * navigation shows. A tier never hides a page: a direct link (a class, a share,
 * Blend) always opens. It only decides when a place appears in the menus.
 *
 * - F0, from day 1: Hôm nay, Ôn tập, Từ của tôi, Tôi.
 * - F1, after 3 days of study or 30 words: Luyện (listening, speaking, reading,
 *   writing, games), Bạn học, the 30-day path, statistics, the vocabulary score.
 * - F2, after 7 days: Album, Đấu trường, Nhật ký, Bắt gặp.
 *
 * The learner can open everything early from Tôi ("Hiện mọi tính năng").
 */

export type Tier = 0 | 1 | 2;

export const F1_DAYS = 3;
export const F1_WORDS = 30;
export const F2_DAYS = 7;

/** Days with any study: a finished Today session or a day in the swipe history. */
export function studyDays(daysDone: readonly string[], studyHistory: Readonly<Record<string, unknown>>): number {
    return new Set([...daysDone, ...Object.keys(studyHistory)]).size;
}

export function featureTier(input: { days: number; words: number; unlocked?: number }): Tier {
    const unlocked = input.unlocked ?? 0;
    if (unlocked >= 2 || input.days >= F2_DAYS) return 2;
    if (unlocked >= 1 || input.days >= F1_DAYS || input.words >= F1_WORDS) return 1;
    return 0;
}

/** What a tier opens, for the one-time note on Home. */
export const TIER_NOTE: Record<1 | 2, { title: string; body: string; href: string }> = {
    1: { title: 'Đã mở Luyện và Bạn học', body: 'Nghe, nói, đọc, viết, chơi với từ của bạn, và rủ bạn bè học cùng.', href: '/practice' },
    2: { title: 'Đã mở Album', body: 'Sưu tập thẻ từ những từ bạn đã thuộc.', href: '/learned?view=album' },
};

/** What the learner still waits for, in words (Tôi). */
export function nextTierHint(tier: Tier, days: number, words: number): string | null {
    if (tier === 0) {
        const d = F1_DAYS - days;
        const w = F1_WORDS - words;
        return `Luyện mở sau ${d} ngày học nữa, hoặc khi bạn có ${F1_WORDS} từ (còn ${w}).`;
    }
    if (tier === 1) return `Album mở sau ${F2_DAYS - days} ngày học nữa.`;
    return null;
}
