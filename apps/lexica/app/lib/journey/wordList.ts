/**
 * "Từ đã học" as a list a learner can search, filter, sort and see the shape of: with 200 words or more a
 * plain list is too long to use. Pure and unit tested; the page only draws what these return.
 */
import type { UserCardProgress } from '../eloAlgorithm';
import { isHard } from '../engagement/hard';
import type { Journeys } from './steps';

export type StateKey = 'seed' | 'sprout' | 'gold' | 'mastered';
export type SortKey = 'recent' | 'az' | 'weak' | 'due';
export type FilterKey = 'all' | 'due' | 'hard' | StateKey;

export const STATE_ORDER: readonly StateKey[] = ['seed', 'sprout', 'gold', 'mastered'];

export interface WordRow {
    id: string;
    word: string;
    hint: string;
    level: string;
    state: StateKey;
    nextReviewAt: number | null;
    wrongCount: number;
    /** When the word was first understood (ms), 0 when unknown. */
    learnedAt: number;
    hard: boolean;
}

export interface CardLike {
    id: string;
    word: string;
    translationHint?: string;
    level: string;
}

export function toRows(
    ids: readonly string[],
    cardOf: (id: string) => CardLike | undefined,
    progress: Record<string, UserCardProgress>,
    journeys: Journeys,
): WordRow[] {
    const rows: WordRow[] = [];
    for (const id of ids) {
        const card = cardOf(id);
        if (!card) continue;
        const p = progress[id];
        rows.push({
            id,
            word: card.word,
            hint: card.translationHint ?? '',
            level: card.level,
            state: p?.state ?? 'seed',
            nextReviewAt: p?.nextReviewAt ?? null,
            wrongCount: p?.wrongCount ?? 0,
            learnedAt: journeys[id]?.understoodAt ?? 0,
            hard: isHard(p),
        });
    }
    return rows;
}

/** Lower case without accents, so "tu" finds "từ" and "dong" finds "đồng". */
export const fold = (s: string): string =>
    s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').trim();

export const isDue = (r: WordRow, now: number): boolean =>
    r.state !== 'mastered' && r.nextReviewAt !== null && r.nextReviewAt <= now;

export interface Query {
    text: string;
    filter: FilterKey;
    /** '' for every level */
    level: string;
}

export function filterRows(rows: readonly WordRow[], q: Query, now: number): WordRow[] {
    const text = fold(q.text);
    return rows.filter((r) => {
        if (q.level && r.level !== q.level) return false;
        if (q.filter === 'due' && !isDue(r, now)) return false;
        if (q.filter === 'hard' && !r.hard) return false;
        if (STATE_ORDER.includes(q.filter as StateKey) && r.state !== q.filter) return false;
        return !text || fold(r.word).includes(text) || fold(r.hint).includes(text);
    });
}

export function sortRows(rows: readonly WordRow[], sort: SortKey, now: number): WordRow[] {
    const out = [...rows];
    const byWord = (a: WordRow, b: WordRow) => a.word.localeCompare(b.word, 'en', { sensitivity: 'base' });
    switch (sort) {
        case 'az':
            return out.sort(byWord);
        case 'recent':
            return out.sort((a, b) => b.learnedAt - a.learnedAt || byWord(a, b));
        case 'due':
            // Due first (the most overdue), then the later ones, mastered last
            return out.sort((a, b) => {
                const ka = a.state === 'mastered' || a.nextReviewAt === null ? Infinity : a.nextReviewAt;
                const kb = b.state === 'mastered' || b.nextReviewAt === null ? Infinity : b.nextReviewAt;
                return ka - kb || byWord(a, b);
            });
        case 'weak':
            return out.sort(
                (a, b) =>
                    Number(b.hard) - Number(a.hard) ||
                    b.wrongCount - a.wrongCount ||
                    STATE_ORDER.indexOf(a.state) - STATE_ORDER.indexOf(b.state) ||
                    Number(isDue(b, now)) - Number(isDue(a, now)) ||
                    byWord(a, b),
            );
    }
}

export interface Summary {
    total: number;
    byState: Record<StateKey, number>;
    due: number;
    hard: number;
    byLevel: Record<string, number>;
}

export function summarize(rows: readonly WordRow[], now: number): Summary {
    const s: Summary = {
        total: rows.length,
        byState: { seed: 0, sprout: 0, gold: 0, mastered: 0 },
        due: 0,
        hard: 0,
        byLevel: {},
    };
    for (const r of rows) {
        s.byState[r.state]++;
        if (isDue(r, now)) s.due++;
        if (r.hard) s.hard++;
        s.byLevel[r.level] = (s.byLevel[r.level] ?? 0) + 1;
    }
    return s;
}
