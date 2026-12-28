import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { canRetryReading, coversWords, generatedReading, READING_TIMEOUT_MS, readingFailureText, wordsIn } from '../../app/lib/content/generated';

const words = ['abundant', 'dilemma', 'convenient', 'coerce', 'encourage'].map((w, i) => ({ id: `c${i}`, word: w }));

describe('generated reading coverage', () => {
    it('finds the words with endings', () => {
        expect(wordsIn('He was encouraged. A dilemma, but convenient.', words).sort()).toEqual(['c1', 'c2', 'c4']);
    });

    it('accepts a text that holds enough of the words', () => {
        expect(coversWords('Fruit is abundant. It is a dilemma, so we encourage you. Convenient too.', words)).toBe(true);
    });

    it('rejects the text of the bug: none of the words', () => {
        expect(coversWords('Minh, are you coming to Dalat? Come on, it is a good opportunity to gather.', words)).toBe(false);
    });

    it('accepts any text when no words were asked', () => {
        expect(coversWords('anything', [])).toBe(true);
    });
});

vi.mock('../../app/lib/cortexConfig', async (orig) => ({ ...(await orig<object>()), CORTEX_API_URL: 'http://api.test' }));

describe('why a reading was not written', () => {
    const reasonOf = () => generatedReading(['v1', 'v2'], 'beginner').then(() => null, (e: { reason?: string }) => e.reason);
    const answer = (status: number, body: unknown = {}) => vi.stubGlobal('fetch', () => Promise.resolve(new Response(JSON.stringify(body), { status })));

    beforeEach(() => vi.stubGlobal('navigator', { onLine: true }));
    afterEach(() => {
        vi.useRealTimers();
        vi.unstubAllGlobals();
    });

    it('tells my limit from the shared one', async () => {
        answer(429, { limit: 'learner' });
        expect(await reasonOf()).toBe('limit');
        answer(429, { limit: 'shared' });
        expect(await reasonOf()).toBe('crowded');
        // An API from before `limit` was sent
        answer(429);
        expect(await reasonOf()).toBe('limit');
    });

    it('tells a busy server, no network and an unreachable server apart', async () => {
        answer(503);
        expect(await reasonOf()).toBe('busy');
        vi.stubGlobal('fetch', () => Promise.reject(new TypeError('Failed to fetch')));
        expect(await reasonOf()).toBe('unreachable');
        vi.stubGlobal('navigator', { onLine: false });
        expect(await reasonOf()).toBe('offline');
    });

    it('calls a long wait slow, not offline', async () => {
        vi.useFakeTimers();
        vi.stubGlobal('fetch', (_: string, init: RequestInit) => new Promise((_ok, no) => init.signal!.addEventListener('abort', () => no(new Error('aborted')))));
        const reason = reasonOf();
        await vi.advanceTimersByTimeAsync(READING_TIMEOUT_MS + 10);
        expect(await reason).toBe('slow');
    });

    it('offers another try only when it can help', () => {
        expect((['busy', 'slow', 'offline', 'unreachable'] as const).every(canRetryReading)).toBe(true);
        expect((['limit', 'crowded', 'words'] as const).some(canRetryReading)).toBe(false);
        expect(readingFailureText('crowded')).not.toBe(readingFailureText('limit'));
    });
});
