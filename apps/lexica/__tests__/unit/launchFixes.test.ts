import { beforeEach, describe, expect, it } from 'vitest';
import { getDeckCards } from '../../app/lib/content/repository';
import { CHUNK_BOOT, isChunkError, takeAutoReload } from '../../app/lib/chunkError';
import { RETEST_AFTER, retestAfter } from '../../app/lib/engagement/recall';
import { newSession, recordSwipe } from '../../app/lib/engagement/session';
import { expectedBy } from '../../app/lib/journey/path';
import { branchSize, newCardsLeft } from '../../app/lib/journey/talkLeft';
import { talkSamples } from '../../app/lib/journey/talkLevel';
import { learnSize, planToday } from '../../app/lib/journey/today';
import { filesToKeep } from '../../app/lib/serviceWorker';

describe('a first day where every word is new', () => {
    it('asks every word shown before the session ends', () => {
        // Plays a session of `size` new cards, each one seen and put back, like the deck does
        for (const size of [1, 2, 3, 5, 10, 13]) {
            const deck = Array.from({ length: size + 10 }, (_, i) => i);
            const waiting = new Set<number>();
            let count = 0;
            while (count < size) {
                const card = deck.shift()!;
                if (waiting.delete(card)) count++;
                else {
                    waiting.add(card);
                    deck.splice(retestAfter(size - count), 0, card);
                }
            }
            expect([...waiting], `size ${size}`).toEqual([]);
        }
        expect(retestAfter(10)).toBe(RETEST_AFTER);
    });

    it('keeps the words met but not remembered, for the recap', () => {
        const s = recordSwipe(recordSwipe(newSession(0), { cardId: 'a', known: false }), { cardId: 'b', known: true });
        expect(s.missed).toEqual(['a']);
        expect(s.newCards).toEqual(['b']);
    });

    it('does not tick Nghe when it was never offered', () => {
        const log = { date: '2026-12-27', done: ['learn' as const, 'read' as const], start: { hieu: 0, nho: 0, gap: 0, dung: 0 } };
        const base = { log, dueCount: 0, newLeft: 0, canRead: true, speakCount: 3 };
        const listen = (canListen: boolean) => planToday({ ...base, canListen }).stages.find((s) => s.stage === 'listen')?.status;
        expect(listen(false)).toBe('empty');
        expect(listen(true)).toBe('done');
    });
});

describe('a branch never promises more words than it has', () => {
    it('caps the day and the 30-day goal', () => {
        expect(learnSize({ newLeft: 10, pending: 0, onlyPending: 0, available: 4 })).toBe(4);
        expect(learnSize({ newLeft: 10, pending: 0, onlyPending: 0, available: 0 })).toBe(0);
        // A teacher's words still come when the branch itself has run out
        expect(learnSize({ newLeft: 0, pending: 3, onlyPending: 0, available: 0 })).toBe(3);
        expect(expectedBy(30, 30, 292)).toEqual({ nho: 292, goal: 292 });
        expect(expectedBy(5, 30, 292).goal).toBe(150);
    });

    it('counts what is left per branch', () => {
        const talk = getDeckCards().filter((c) => c.branch === 'talk');
        expect(branchSize('talk')).toBe(talk.length);
        expect(newCardsLeft('talk', { [talk[0].id]: {} }, { [talk[1].id]: 1 })).toBe(talk.length - 2);
    });

    it('shows phrases for every Giao tiếp level, harder as it goes up', () => {
        const talk = getDeckCards().filter((c) => c.branch === 'talk');
        const seen = (['beginner', 'intermediate', 'advanced', 'expert'] as const).map((l) => talkSamples(talk, l));
        for (const s of seen) expect(s).toHaveLength(3);
        expect(new Set(seen.flat()).size).toBe(12);
    });
});

describe('a file of the app that does not load', () => {
    beforeEach(() => sessionStorage.clear());

    it('knows a file error from another crash', () => {
        expect(isChunkError(Object.assign(new Error('x'), { name: 'ChunkLoadError' }))).toBe(true);
        expect(isChunkError(new Error('Loading chunk 123 failed.'))).toBe(true);
        expect(isChunkError(new Error('Failed to fetch dynamically imported module: /a.js'))).toBe(true);
        expect(isChunkError(new TypeError('x is undefined'))).toBe(false);
        expect(isChunkError(null)).toBe(false);
    });

    it('reloads by itself once, never in a loop', () => {
        const e = new Error('Loading chunk 123 failed.');
        expect(takeAutoReload(new TypeError('x'), 1_000_000)).toBe(false);
        expect(takeAutoReload(e, 1_000_000)).toBe(true);
        expect(takeAutoReload(e, 1_005_000)).toBe(false);
        expect(takeAutoReload(e, 1_100_000)).toBe(true);
    });

    it('has a boot script that parses', () => {
        expect(() => new Function(CHUNK_BOOT)).not.toThrow();
        expect(CHUNK_BOOT).toContain('/\\/_next\\/static\\//');
    });
});

it('keeps only the app\'s own files from the first visit', () => {
    const o = 'https://lexica.test';
    expect(filesToKeep([`${o}/_next/static/chunks/a.js`, `${o}/_next/static/chunks/a.js`, `${o}/deck/core.json`, `${o}/api/x`, 'https://other.test/_next/static/b.js', `${o}.evil/_next/static/c.js`], o)).toEqual({
        statics: ['/_next/static/chunks/a.js'],
        deck: ['/deck/core.json'],
    });
});
