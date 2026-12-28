import { beforeEach, describe, expect, it } from 'vitest';
import { answer, bank, initialRisk, multiplier, pickNext, total } from '@/app/lib/engagement/risk';
import { getGhost, ghostCorrectAt, localDate, previousDate, recordRun } from '@/app/lib/engagement/ghost';
import { buildSets, MAX_SET_SIZE, setProgress, topicOf } from '@/app/lib/engagement/collection';
import { getAllCards } from '@/app/lib/content/repository';
import { freezeTarget, pendingClaims } from '@/app/lib/engagement/claims';
import { economyMessage, hasShield } from '@/app/lib/engagement/economy';
import { readShieldsUsed, spendShield } from '@/app/lib/engagement/shields';
import { wrapLines } from '@/app/lib/engagement/shareCard';
import { isComboMilestone, levelHint, nearestSet, newSession, nextSessionTeasers, recordSwipe, sessionDone, setHint } from '@/app/lib/engagement/session';

describe('Liều hay Dừng', () => {
    it('climbs the ladder and caps at x5', () => {
        let s = initialRisk();
        for (let i = 0; i < 6; i++) s = answer(s, true);
        // 10 + 15 + 20 + 30 + 50 + 50
        expect(s.pot).toBe(175);
        expect(multiplier(s)).toBe(5);
    });

    it('banking keeps points; a wrong answer only empties the pot', () => {
        let s = answer(answer(initialRisk(), true), true); // pot 25
        s = bank(s);
        expect(s).toMatchObject({ banked: 25, pot: 0, step: 0 });
        s = answer(s, true);
        s = answer(s, false);
        expect(s).toMatchObject({ banked: 25, pot: 0, step: 0, bestPot: 25 });
        expect(total(s)).toBe(25);
    });

    it('a shield keeps the pot on a wrong answer', () => {
        const s = answer(initialRisk(), true);
        expect(answer(s, false, true)).toEqual(s);
    });

    it('Liều picks the next harder word', () => {
        const qs = [{ elo: 900 }, { elo: 1300 }, { elo: 1100 }];
        expect(pickNext(qs, 1000, true)).toBe(2);
        expect(pickNext(qs, 1400, true)).toBe(1);
        expect(pickNext(qs, 1000, false)).toBe(0);
        expect(pickNext([], 1000, true)).toBe(-1);
    });
});

describe('ghost of yesterday', () => {
    beforeEach(() => localStorage.clear());

    const run = (date: string, score: number, correct = 3) => ({
        date,
        score,
        correct,
        total: 5,
        durationMs: 40_000,
        bestPot: score,
        timeline: [[5_000, 1], [10_000, 0], [15_000, 1], [20_000, 1]] as [number, 0 | 1][],
    });

    it('dates step back across months', () => {
        expect(previousDate('2026-03-01')).toBe('2026-02-28');
        expect(localDate(new Date(2026, 0, 5, 9).getTime())).toBe('2026-01-05');
    });

    it('replays yesterday and keeps only the best run of a day', () => {
        recordRun(run('2026-10-10', 50));
        recordRun(run('2026-10-10', 30));
        const ghost = getGhost('2026-10-11')!;
        expect(ghost.score).toBe(50);
        expect(ghostCorrectAt(ghost, 12_000)).toBe(1);
        expect(ghostCorrectAt(ghost, 60_000)).toBe(3);
    });

    it('counts a 3-day winning streak once', () => {
        recordRun(run('2026-10-07', 10));
        expect(recordRun(run('2026-10-08', 20)).winStreak).toBe(1);
        expect(recordRun(run('2026-10-09', 30)).winStreak).toBe(2);
        const third = recordRun(run('2026-10-10', 40));
        expect(third).toMatchObject({ beat: true, winStreak: 3, streakReached: true, scoreDiff: 10 });
        expect(recordRun(run('2026-10-10', 45)).streakReached).toBe(false);
        expect(recordRun(run('2026-10-11', 5)).beat).toBe(false);
    });

    it('has no ghost on the first day', () => {
        expect(recordRun(run('2026-10-10', 10)).beat).toBeNull();
    });
});

describe('album sets', () => {
    it('puts every core card in exactly one topic set of at most MAX_SET_SIZE', () => {
        const cards = getAllCards();
        const unique = new Set(cards.map((c) => c.id)).size;
        const sets = buildSets(cards);
        const ids = sets.flatMap((s) => s.cardIds);
        expect(ids.length).toBe(unique);
        expect(new Set(ids).size).toBe(unique);
        expect(Math.max(...sets.map((s) => s.cardIds.length))).toBeLessThanOrEqual(MAX_SET_SIZE);
        expect(new Set(sets.map((s) => s.id)).size).toBe(sets.length);
    });

    it('groups Trend Drop cards into a season set', () => {
        const base = { word: 'X', elo: 1000, level: 'intermediate' as const, translationHint: 'x' };
        const sets = buildSets(
            [
                { ...base, id: 'ta', scenario: 'lương chưa về', trend: { label: 'bill', dropId: '2026-w41', expiresAt: '2026-10-20T00:00:00Z' } },
                { ...base, id: 'v1', scenario: 'lương chưa về' },
            ],
            { '2026-w41': 'Drop tuần 41' },
        );
        expect(sets[0]).toMatchObject({ id: 'season-2026-w41', label: 'Drop tuần 41', kind: 'season', cardIds: ['ta'] });
        expect(topicOf({ scenario: 'sếp hối deadline' })).toBe('work');
    });

    it.each([
        ['Mỗi giáo viên có STYLE dạy riêng.', 'study'],
        ['Bức tranh rất ABSTRACT, xem mãi không hiểu.', 'life'],
        ['Nhiệt độ tăng RAPIDLY rồi xuống thấp.', 'life'],
        ['Chiều nay LIKELY sẽ có mưa to.', 'life'],
        ['Hồ sơ phải đủ các yêu cầu của phường.', 'life'],
        ['Cây cầu xây xong sau ba tháng.', 'life'],
        ['Mục tiêu nhỏ mỗi ngày dễ đạt hơn.', 'life'],
        ['Khách nói tiếng Anh rất FLUENT.', 'study'],
        ['Ba mẹ dặn về sớm.', 'people'],
        ['Giá thuê nhà lại tăng.', 'money'],
        ['Đang yêu, nên cười suốt.', 'love'],
        ['Cả nhóm rủ nhau đi ăn.', 'food'],
    ] as const)('reads whole words: %s', (scenario, topic) => {
        expect(topicOf({ scenario })).toBe(topic);
    });

    it('reports owned and completed sets', () => {
        const set = { id: 's', label: 'S', kind: 'topic' as const, cardIds: ['a', 'b'] };
        const p = (state: 'seed' | 'mastered') => ({ cardId: 'x', state, lastReviewedAt: 0, nextReviewAt: 0, reviewCount: 1, wrongCount: 0 });
        expect(setProgress(set, { a: p('mastered') })).toEqual({ owned: 1, mastered: 1, total: 2, complete: false });
        expect(setProgress(set, { a: p('seed'), b: p('seed') }).complete).toBe(true);
    });
});

describe('economy helpers', () => {
    const base = { today: '2026-10-13', dailyProgress: 15, dailyGoal: 15, progressDate: '2026-10-13', currentStreak: 8, claimed: new Set<string>() };

    it('claims the daily goal and reached streak milestones once', () => {
        expect(pendingClaims(base).map((c) => `${c.kind}:${c.ref}`)).toEqual(['daily_goal:2026-10-13', 'streak_7:7']);
        expect(pendingClaims({ ...base, claimed: new Set(['daily_goal:2026-10-13', 'streak_7:7']) })).toEqual([]);
        expect(pendingClaims({ ...base, progressDate: '2026-10-12', currentStreak: 2 })).toEqual([]);
    });

    it('covers exactly one missed day with a freeze', () => {
        expect(freezeTarget('2026-10-11', '2026-10-13', previousDate)).toBe('2026-10-12');
        expect(freezeTarget('2026-10-12', '2026-10-13', previousDate)).toBeNull();
        expect(freezeTarget('2026-10-01', '2026-10-13', previousDate)).toBeNull();
        expect(freezeTarget(null, '2026-10-13', previousDate)).toBeNull();
    });

    it('shields only from Holo up, once per word per day', () => {
        expect(hasShield({ edition: 'silver', serial: null, rerolls: 0 })).toBe(false);
        expect(hasShield({ edition: 'holo', serial: null, rerolls: 0 })).toBe(true);
        localStorage.clear();
        spendShield('v1', '2026-10-13');
        expect(readShieldsUsed('2026-10-13').has('v1')).toBe(true);
        expect(readShieldsUsed('2026-10-14').has('v1')).toBe(false);
    });

    it('translates server errors and wraps share text', () => {
        expect(economyMessage('no boxes')).toBe('Bạn chưa có hộp nào.');
        expect(economyMessage('Failed to fetch')).toMatch(/kết nối/);
        expect(wrapLines('một hai ba bốn năm sáu', 8)).toEqual(['một hai', 'ba bốn', 'năm sáu']);
    });
});

describe('swipe sessions', () => {
    const prog = (state: 'seed' | 'sprout' | 'gold' | 'mastered', reviewCount = 1) => ({ cardId: 'x', state, lastReviewedAt: 0, nextReviewAt: 0, reviewCount, wrongCount: 0 });

    it('counts combo, new cards and level-ups, and ends after 10 cards', () => {
        let s = newSession(0);
        s = recordSwipe(s, { cardId: 'a', known: true, after: prog('seed') });
        s = recordSwipe(s, { cardId: 'b', known: true, before: prog('seed'), after: prog('sprout') });
        s = recordSwipe(s, { cardId: 'c', known: false, before: prog('gold'), after: prog('seed') });
        expect(s).toMatchObject({ count: 3, known: 2, combo: 0, maxCombo: 2, newCards: ['a'] });
        expect(s.levelUps).toEqual([{ cardId: 'b', from: 'seed', to: 'sprout' }]);
        // Only words seen before and remembered now are offered for "Câu của bạn".
        expect(s.remembered).toEqual(['b']);
        for (let i = 0; i < 7; i++) s = recordSwipe(s, { cardId: `k${i}`, known: true });
        expect(sessionDone(s)).toBe(true);
        expect(s.maxCombo).toBe(7);
        expect(isComboMilestone(5)).toBe(true);
        expect(isComboMilestone(6)).toBe(false);
    });

    it('hints at the next level and a set within reach', () => {
        expect(levelHint(prog('seed', 1), 'x')).toBe('Nhớ lần này → lên Đang nhớ');
        expect(levelHint(prog('mastered', 9), 'x')).toBeNull();
        expect(levelHint(undefined, 'x')).toBeNull();
        const sets = [{ id: 's', label: 'Tiền bạc I', kind: 'topic' as const, cardIds: ['a', 'b', 'c'] }];
        expect(setHint('c', sets, { a: prog('seed'), b: prog('seed') })).toBe('Từ cuối cùng của bộ Tiền bạc I');
        expect(setHint('c', sets, { a: prog('seed') })).toBe('Còn 2 từ là đủ bộ Tiền bạc I');
        expect(setHint('a', sets, { a: prog('seed') })).toBeNull();
        expect(nearestSet(sets, { a: prog('seed') })).toEqual({ label: 'Tiền bạc I', missing: 2 });
    });

    it('teases lucky and trend cards in the next session', () => {
        expect(nextSessionTeasers({ upcoming: [{ id: 'a' }, { id: 'b', trend: {} }], luckyIds: new Set(['a']) })).toEqual([
            'Phiên sau có 1 thẻ may mắn',
            'Phiên sau có 1 thẻ Trend mới',
        ]);
        expect(nextSessionTeasers({ upcoming: [{ id: 'a' }], luckyIds: new Set() })).toEqual([]);
    });
});
