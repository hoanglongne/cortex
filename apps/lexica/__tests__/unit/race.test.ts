import { beforeEach, describe, expect, it } from 'vitest';
import { loadLastRace, msGap, raceAt, raceFromLog, raceLine, raceReview, raceVerdict, saveLastRace, sortRaces, type LoggedAnswer, type RaceListItem, type RaceResult } from '../../app/lib/race';

const ans = (i: number, over: Partial<LoggedAnswer> = {}): LoggedAnswer => ({ cardId: `c${i}`, type: 'word-to-meaning', prompt: `Word ${i}`, options: [`a${i}`, `b${i}`, `c${i}`, `d${i}`], answer: `b${i}`, correct: i % 2 === 0, at: i * 1000, ...over });

describe('raceFromLog', () => {
    it('keeps the multiple-choice questions in the order they were answered, with their times', () => {
        const run = raceFromLog([1, 2, 3, 4, 5, 6].map((i) => ans(i)))!;
        expect(run.questions).toHaveLength(6);
        expect(run.questions[0]).toMatchObject({ card_id: 'c1', kind: 'meaning', answer: 1 });
        expect(run.timeline).toEqual([[1000, 0], [2000, 1], [3000, 0], [4000, 1], [5000, 0], [6000, 1]]);
    });

    it('leaves out typed, spoken and unfit questions', () => {
        const log = [
            ...[1, 2, 3, 4].map((i) => ans(i)),
            ans(5, { type: 'meaning-to-word', options: [] }),
            ans(6, { type: 'listen-meaning' }),
            ans(7, { options: ['same', 'Same', 'x', 'y'], answer: 'x' }),
            ans(8, { options: ['a', 'b', 'c', 'd'], answer: 'zzz' }),
            ans(9, { options: ['a'.repeat(81), 'b', 'c', 'd'], answer: 'b' }),
        ];
        expect(raceFromLog(log)).toBeNull();
        expect(raceFromLog([...log, ans(10)])!.questions.map((q) => q.card_id)).toEqual(['c1', 'c2', 'c3', 'c4', 'c10']);
    });

    it('stops at 10 questions and never lets time run backwards', () => {
        const log = Array.from({ length: 14 }, (_, k) => ans(k + 1, { at: k === 3 ? 100 : (k + 1) * 1000 }));
        const run = raceFromLog(log)!;
        expect(run.questions).toHaveLength(10);
        expect(run.timeline[3][0]).toBe(3000);
        expect(run.timeline.every(([t], i, a) => i === 0 || t >= a[i - 1][0])).toBe(true);
    });
});

describe('raceAt', () => {
    it('counts the sender\'s right answers up to a time', () => {
        const tl: [number, 0 | 1][] = [[1000, 1], [2000, 0], [3000, 1]];
        expect(raceAt(tl, 500)).toBe(0);
        expect(raceAt(tl, 1000)).toBe(1);
        expect(raceAt(tl, 2500)).toBe(1);
        expect(raceAt(tl, 9000)).toBe(2);
    });
});

const result = (over: Partial<RaceResult> = {}): RaceResult => ({
    id: 'r1', with_name: 'Hà', sent_by_me: false, total: 3,
    sender: { correct: 2, ms: 9000, timeline: [[1000, 1], [2000, 1], [3000, 0]] },
    receiver: { correct: 3, ms: 8000, timeline: [[1000, 1], [2000, 1], [3000, 1]] },
    winner: 'receiver',
    questions: [0, 1, 2].map((i) => ({ card_id: `c${i}`, kind: 'meaning', prompt: `p${i}`, options: ['a', 'b'], answer: 1 })),
    ...over,
});

describe('raceVerdict', () => {
    it('reads the result from my side', () => {
        expect(raceVerdict(result())).toMatchObject({ won: true, mine: 3, theirs: 2 });
        expect(raceVerdict(result({ sent_by_me: true }))).toMatchObject({ won: false, mine: 2, theirs: 3 });
        expect(raceVerdict(result({ winner: 'tie' })).won).toBeNull();
    });
    it('says the time gap in words', () => {
        expect(msGap(9000, 7800)).toBe('1,2 giây');
    });
});

describe('raceReview', () => {
    it('puts the receiver\'s misses back into review', () => {
        const r = raceReview(result({ receiver: { correct: 2, ms: 1, timeline: [[1, 1], [2, 0], [3, 1]] } }));
        expect(r.room_id).toBe('race:r1');
        expect(r.answers.map((a) => [a.card_id, a.correct])).toEqual([['c0', true], ['c1', false], ['c2', true]]);
    });
});

const item = (over: Partial<RaceListItem> = {}): RaceListItem => ({ id: 'r', created_at: '2026-12-06T10:00:00Z', expires_at: '2026-12-09T10:00:00Z', mine: false, with_id: 'u', with_name: 'Hà', state: 'open', total: 8, sender_correct: 6, receiver_correct: null, ...over });
const now = Date.parse('2026-12-07T10:00:00Z');

describe('raceLine / sortRaces', () => {
    it('says what to do next', () => {
        expect(raceLine(item(), now)).toMatchObject({ action: 'play', text: 'Hà gửi bản đua 6/8 câu đúng · còn 48 giờ' });
        expect(raceLine(item({ mine: true }), now)).toMatchObject({ action: 'wait' });
        expect(raceLine(item({ state: 'expired' }), now)).toMatchObject({ action: 'none' });
        expect(raceLine(item({ state: 'done', receiver_correct: 7 }), now)).toMatchObject({ action: 'result', text: 'Bạn hơn: 7–6' });
        expect(raceLine(item({ state: 'done', mine: true, receiver_correct: 7 }), now).text).toBe('Hà hơn: 6–7');
    });
    it('puts races waiting for me first', () => {
        const list = [item({ id: 'done', state: 'done' }), item({ id: 'sent', mine: true }), item({ id: 'play' })];
        expect(sortRaces(list).map((r) => r.id)).toEqual(['play', 'sent', 'done']);
    });
});

describe('the saved session', () => {
    beforeEach(() => localStorage.clear());
    it('is kept for today only', () => {
        const run = raceFromLog([1, 2, 3, 4, 5].map((i) => ans(i)))!;
        saveLastRace(run, '2026-12-06');
        expect(loadLastRace('2026-12-06')).toEqual(run);
        expect(loadLastRace('2026-12-07')).toBeNull();
    });
});
