import { describe, expect, it } from 'vitest';
import { filterRows, fold, sortRows, summarize, toRows, type WordRow } from '../../app/lib/journey/wordList';
import type { UserCardProgress } from '../../app/lib/eloAlgorithm';

const NOW = Date.parse('2026-12-16T00:00:00Z');
const DAY = 86_400_000;
const row = (o: Partial<WordRow>): WordRow => ({
    id: 'x',
    word: 'word',
    hint: '',
    level: 'beginner',
    state: 'sprout',
    nextReviewAt: NOW + DAY,
    wrongCount: 0,
    learnedAt: 1,
    hard: false,
    ...o,
});

const rows: WordRow[] = [
    row({
        id: 'a',
        word: 'abundant',
        hint: 'dồi dào',
        state: 'mastered',
        learnedAt: 10,
        nextReviewAt: NOW + 30 * DAY,
    }),
    row({
        id: 'b',
        word: 'mitigate',
        hint: 'giảm nhẹ',
        state: 'sprout',
        level: 'advanced',
        learnedAt: 30,
        nextReviewAt: NOW - DAY,
        wrongCount: 4,
        hard: true,
    }),
    row({
        id: 'c',
        word: 'wonder',
        hint: 'tự hỏi, kỳ diệu',
        state: 'seed',
        learnedAt: 20,
        nextReviewAt: NOW - 3 * DAY,
        wrongCount: 1,
    }),
    row({
        id: 'd',
        word: 'budget',
        hint: 'ngân sách',
        state: 'gold',
        level: 'intermediate',
        learnedAt: 5,
        nextReviewAt: NOW + 2 * DAY,
    }),
];

describe('word list', () => {
    it('folds accents, so Vietnamese can be searched without them', () => {
        expect(fold('Đồng ý')).toBe('dong y');
        expect(fold('  Tự HỎI ')).toBe('tu hoi');
    });

    it('searches the word and its meaning', () => {
        const q = (text: string) => filterRows(rows, { text, filter: 'all', level: '' }, NOW).map((r) => r.id);
        expect(q('mit')).toEqual(['b']);
        expect(q('tu hoi')).toEqual(['c']);
        expect(q('ngan sach')).toEqual(['d']);
        expect(q('')).toHaveLength(4);
        expect(q('zzz')).toEqual([]);
    });

    it('filters by due, hard, state and level, together with the search', () => {
        const f = (filter: Parameters<typeof filterRows>[1]['filter'], level = '', text = '') =>
            filterRows(rows, { text, filter, level }, NOW).map((r) => r.id);
        expect(f('due')).toEqual(['b', 'c']);
        expect(f('hard')).toEqual(['b']);
        expect(f('mastered')).toEqual(['a']);
        expect(f('all', 'intermediate')).toEqual(['d']);
        expect(f('due', '', 'won')).toEqual(['c']);
    });

    it('sorts by newest, A to Z, weakest and soonest to review', () => {
        const s = (sort: Parameters<typeof sortRows>[1]) => sortRows(rows, sort, NOW).map((r) => r.id);
        expect(s('recent')).toEqual(
            ['b', 'c', 'a', 'd'].sort(
                (x, y) => rows.find((r) => r.id === y)!.learnedAt - rows.find((r) => r.id === x)!.learnedAt,
            ),
        );
        expect(s('az')).toEqual(['a', 'd', 'b', 'c']);
        expect(s('weak')[0]).toBe('b');
        expect(s('weak')[s('weak').length - 1]).toBe('a');
        expect(s('due')).toEqual(['c', 'b', 'd', 'a']);
    });

    it('does not change the list it sorts', () => {
        const before = rows.map((r) => r.id);
        sortRows(rows, 'az', NOW);
        expect(rows.map((r) => r.id)).toEqual(before);
    });

    it('sums up the list', () => {
        const s = summarize(rows, NOW);
        expect(s).toMatchObject({
            total: 4,
            due: 2,
            hard: 1,
            byState: { seed: 1, sprout: 1, gold: 1, mastered: 1 },
        });
        expect(s.byLevel).toEqual({ beginner: 2, advanced: 1, intermediate: 1 });
    });

    it('builds rows from cards, progress and journeys, skipping ids without a card', () => {
        const cards: Record<string, { id: string; word: string; translationHint: string; level: string }> = {
            a: {
                id: 'a',
                word: 'abundant',
                translationHint: 'dồi dào',
                level: 'beginner',
            },
        };
        const progress = {
            a: {
                state: 'gold',
                nextReviewAt: 5,
                wrongCount: 0,
                reviewCount: 3,
                streak: 2,
            } as unknown as UserCardProgress,
        };
        const out = toRows(['a', 'gone'], (id) => cards[id], progress, {
            a: { understoodAt: 99, recalls: [] },
        });
        expect(out).toHaveLength(1);
        expect(out[0]).toMatchObject({
            id: 'a',
            state: 'gold',
            nextReviewAt: 5,
            learnedAt: 99,
            hard: false,
        });
    });
});
