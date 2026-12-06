import { beforeEach, describe, expect, it } from 'vitest';
import { EXPLAIN_MAX, cleanExplain, explainCandidates, explainFor, explainProblem, explainReady, readSkipped, skipToday, type ExplainReceived } from '../../app/lib/explain';

describe('explainCandidates', () => {
    const none = new Set<string>();
    it('picks words the buddy keeps missing and I know', () => {
        expect(explainCandidates(['a', 'b', 'c'], ['b', 'c', 'x'], none, {}, '2026-12-06', 5)).toEqual(['b', 'c']);
    });
    it('leaves out words that are hard for me too', () => {
        expect(explainCandidates(['a', 'b'], ['a', 'b'], new Set(['a']), {}, '2026-12-06')).toEqual(['b']);
    });
    it('leaves out words I skipped today, but not ones skipped before', () => {
        expect(explainCandidates(['a', 'b'], ['a', 'b'], none, { a: '2026-12-06', b: '2026-12-05' }, '2026-12-06', 5)).toEqual(['b']);
    });
    it('gives one by default', () => {
        expect(explainCandidates(['a', 'b'], ['a', 'b'], none, {}, 'd')).toHaveLength(1);
    });
});

describe('explain text', () => {
    it('collapses spaces', () => {
        expect(cleanExplain('  a   b\n c ')).toBe('a b c');
    });
    it('is ready between 8 and 140 characters', () => {
        expect(explainReady('short')).toBe(false);
        expect(explainReady('It means a lot of something.')).toBe(true);
        expect(explainReady('x'.repeat(EXPLAIN_MAX + 1))).toBe(false);
    });
    it('refuses links, emails and phone numbers', () => {
        expect(explainProblem('see www.example.com now')).toMatch(/đường dẫn/);
        expect(explainProblem('mail a@b.c please ok')).toMatch(/đường dẫn/);
        expect(explainProblem('call 090 123 4567 today')).toMatch(/đường dẫn/);
        expect(explainProblem('Abundant means a lot.')).toBeNull();
    });
});

describe('skipped words', () => {
    beforeEach(() => localStorage.clear());
    it('remembers a skip for today and drops old ones', () => {
        skipToday('a', '2026-12-05');
        skipToday('b', '2026-12-06');
        expect(readSkipped()).toEqual({ b: '2026-12-06' });
    });
});

describe('explainFor', () => {
    const r = (card_id: string): ExplainReceived => ({ id: card_id, from_name: 'Hà', card_id, body: 'x', created_at: 't', helpful: null });
    it('finds the explanation for a word', () => {
        expect(explainFor({ received: [r('a'), r('b')] }, 'b')?.id).toBe('b');
        expect(explainFor({ received: [] }, 'b')).toBeNull();
        expect(explainFor(null, 'b')).toBeNull();
    });
});
