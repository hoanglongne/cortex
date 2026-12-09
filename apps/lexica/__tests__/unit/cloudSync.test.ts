import { describe, expect, it, vi } from 'vitest';

// cloudSync imports the store; the decision logic under test doesn't need it
vi.mock('@/app/store/lexicaStore', () => ({ useLexicaStore: {} }));

import { decideSync, hasProgress, mergeStates, progressFingerprint, type SyncMeta } from '@/app/lib/cloudSync';

const U = 'user-1';
const meta = (m: Partial<SyncMeta> = {}): SyncMeta => ({
    userId: U,
    lastSyncedAt: null,
    localModifiedAt: null,
    ...m,
});

describe('decideSync', () => {
    // The data-loss bug: a new device with a few words, then signing in to an account with many.
    it('never overwrites the cloud with progress from a device that has not synced with this account', () => {
        const action = decideSync({
            userId: U,
            remoteSavedAt: '2026-10-01T00:00:00Z', // the account's 100 words, saved weeks ago
            meta: meta({ userId: null, lastSyncedAt: null, localModifiedAt: '2026-12-08T10:00:00Z' }), // 4 words, just now
            localHasProgress: true,
        });
        expect(action).toBe('merge');
    });

    it('uploads local progress when the cloud has nothing', () => {
        expect(decideSync({ userId: U, remoteSavedAt: null, meta: meta(), localHasProgress: true })).toBe('upload');
    });

    it('does nothing when both sides are empty', () => {
        expect(decideSync({ userId: U, remoteSavedAt: null, meta: meta(), localHasProgress: false })).toBe('none');
    });

    it('restores on a fresh device', () => {
        expect(
            decideSync({ userId: U, remoteSavedAt: '2026-10-01T00:00:00Z', meta: meta(), localHasProgress: false }),
        ).toBe('restore');
    });

    it('restores when another device synced since and nothing changed here', () => {
        expect(
            decideSync({
                userId: U,
                remoteSavedAt: '2026-10-02T00:00:00Z',
                meta: meta({ lastSyncedAt: '2026-10-01T00:00:00Z', localModifiedAt: '2026-10-01T00:00:00Z' }),
                localHasProgress: true,
            }),
        ).toBe('restore');
    });

    it('uploads local changes when the cloud has not moved', () => {
        expect(
            decideSync({
                userId: U,
                remoteSavedAt: '2026-10-01T00:00:00Z',
                meta: meta({ lastSyncedAt: '2026-10-01T00:00:00Z', localModifiedAt: '2026-10-03T00:00:00Z' }),
                localHasProgress: true,
            }),
        ).toBe('upload');
    });

    it('is in sync when neither side changed', () => {
        expect(
            decideSync({
                userId: U,
                remoteSavedAt: '2026-10-01T00:00:00Z',
                meta: meta({ lastSyncedAt: '2026-10-01T00:00:00Z', localModifiedAt: '2026-10-01T00:00:00Z' }),
                localHasProgress: true,
            }),
        ).toBe('none');
    });

    it('merges when both this device and another one changed since they last synced (#298)', () => {
        const base = { lastSyncedAt: '2026-10-01T00:00:00Z' };
        for (const [remoteSavedAt, localModifiedAt] of [['2026-10-05T00:00:00Z', '2026-10-03T00:00:00Z'], ['2026-10-03T00:00:00Z', '2026-10-05T00:00:00Z']]) {
            expect(decideSync({ userId: U, remoteSavedAt, meta: meta({ ...base, localModifiedAt }), localHasProgress: true })).toBe('merge');
        }
    });

    it('sees a backup saved elsewhere even when its time is before this device last synced', () => {
        // Another device saves the time of its last change, which can be earlier than this device's last sync.
        expect(
            decideSync({
                userId: U,
                remoteSavedAt: '2026-09-30T00:00:00Z',
                meta: meta({ lastSyncedAt: '2026-10-01T00:00:00Z', localModifiedAt: '2026-10-01T00:00:00Z' }),
                localHasProgress: true,
            }),
        ).toBe('restore');
    });

    it("never pushes another account's local progress over this account's backup", () => {
        expect(
            decideSync({
                userId: 'user-2',
                remoteSavedAt: '2026-10-01T00:00:00Z',
                meta: meta({ userId: U, lastSyncedAt: '2026-10-01T00:00:00Z', localModifiedAt: '2026-10-09T00:00:00Z' }),
                localHasProgress: true,
            }),
        ).toBe('restore');
    });

    it('compares Supabase-style and Z timestamps by time, not text', () => {
        expect(
            decideSync({
                userId: U,
                remoteSavedAt: '2026-10-01T00:00:00.000+00:00',
                meta: meta({ lastSyncedAt: '2026-10-01T00:00:00Z', localModifiedAt: '2026-10-01T00:00:00Z' }),
                localHasProgress: true,
            }),
        ).toBe('none');
    });
});

describe('progressFingerprint', () => {
    const raw = (state: object) => JSON.stringify({ state, version: 0 });

    it('ignores fields that change just from opening the app', () => {
        const a = raw({ cardProgress: { v001: 1 }, energy: 30, lastEnergyReset: 1 });
        const b = raw({ cardProgress: { v001: 1 }, energy: 12, lastEnergyReset: 2 });
        expect(progressFingerprint(a)).toBe(progressFingerprint(b));
    });

    it('changes when learning progress changes', () => {
        const a = raw({ cardProgress: { v001: 1 } });
        const b = raw({ cardProgress: { v001: 2 } });
        expect(progressFingerprint(a)).not.toBe(progressFingerprint(b));
    });

    it('changes when the learner saves their own sentence', () => {
        const a = raw({ cardProgress: { v001: 1 } });
        const b = raw({ cardProgress: { v001: 1 }, mySentences: { v001: { text: 'x ABUNDANT', kind: 'written', at: 1 } } });
        expect(progressFingerprint(a)).not.toBe(progressFingerprint(b));
    });
});

describe('hasProgress', () => {
    it('detects learned cards', () => {
        expect(hasProgress(JSON.stringify({ state: { cardProgress: { v001: {} } } }))).toBe(true);
        expect(hasProgress(JSON.stringify({ state: { cardProgress: {} } }))).toBe(false);
        expect(hasProgress(null)).toBe(false);
        expect(hasProgress('not json')).toBe(false);
    });
});


describe('mergeStates', () => {
    const card = (id: string, lastReviewedAt: number, reviewCount = 1) => ({ cardId: id, state: 'sprout', lastReviewedAt, nextReviewAt: 0, reviewCount, wrongCount: 0 });
    const blob = (words: string[], progress: Record<string, unknown>, extra: Record<string, unknown> = {}) => ({
        version: 0,
        state: { learnedWords: words, cardProgress: progress, currentStreak: 5, ...extra },
    });

    it('keeps everything in the account and adds what this device learned', () => {
        const remote = blob(['a', 'b', 'c'], { a: card('a', 10), b: card('b', 10), c: card('c', 10) });
        const local = blob(['d', 'e'], { d: card('d', 20), e: card('e', 20) }, { currentStreak: 1 });
        const merged = mergeStates(remote, local) as ReturnType<typeof blob>;
        expect([...merged.state.learnedWords].sort()).toEqual(['a', 'b', 'c', 'd', 'e']);
        expect(Object.keys(merged.state.cardProgress).sort()).toEqual(['a', 'b', 'c', 'd', 'e']);
        expect(merged.state.currentStreak).toBe(5); // other fields stay the account's
    });

    it('takes the more recent review of a word that both sides know', () => {
        const remote = blob(['a'], { a: card('a', 10, 3) });
        const local = blob(['a'], { a: card('a', 20, 4) });
        const merged = mergeStates(remote, local) as ReturnType<typeof blob>;
        expect((merged.state.cardProgress.a as { reviewCount: number }).reviewCount).toBe(4);
        expect(((mergeStates(local, remote) as ReturnType<typeof blob>).state.cardProgress.a as { reviewCount: number }).reviewCount).toBe(4);
    });

    it('returns the account as it is when this device has nothing usable', () => {
        const remote = blob(['a'], { a: card('a', 10) });
        expect(mergeStates(remote, null)).toBe(remote);
        expect(mergeStates(remote, { version: 0 })).toBe(remote);
    });
});

describe('mergeStates, two devices that both learned (#298)', () => {
    const card = (id: string, lastReviewedAt: number) => ({ cardId: id, state: 'sprout', lastReviewedAt, nextReviewAt: 0, reviewCount: 1, wrongCount: 0 });
    const a = {
        version: 0,
        state: {
            cardProgress: { w1: card('w1', 10), w2: card('w2', 30) },
            learnedWords: ['w1', 'w2'],
            journeys: { w1: { understoodAt: 10, recalls: [], metAt: 50 }, w2: { understoodAt: 30, recalls: [], rememberedAt: 30 } },
            daysDone: ['2026-12-01', '2026-12-03'],
            gameLog: { '2026-12-03': { plays: 2, best: 90 } },
            mySentences: { w1: { text: 'old', kind: 'own', at: 1 } },
            userStats: { currentElo: 1100, totalSwipes: 40, correctSwipes: 30, wrongSwipes: 10, seenCardIds: ['w1', 'w2'] },
            currentStreak: 3,
            longestStreak: 7,
            soundEnabled: true,
        },
    };
    const b = {
        version: 0,
        state: {
            cardProgress: { w1: card('w1', 20), w3: card('w3', 25) },
            learnedWords: ['w1', 'w3'],
            journeys: { w1: { understoodAt: 5, recalls: [], rememberedAt: 20 }, w3: { understoodAt: 25, recalls: [] } },
            daysDone: ['2026-12-02', '2026-12-03'],
            gameLog: { '2026-12-03': { plays: 5, best: 70 } },
            mySentences: { w1: { text: 'new', kind: 'own', at: 2 } },
            userStats: { currentElo: 1050, totalSwipes: 55, correctSwipes: 35, wrongSwipes: 20, seenCardIds: ['w1', 'w3'] },
            currentStreak: 4,
            longestStreak: 6,
            soundEnabled: false,
        },
    };
    type S = { state: Record<string, any> }; // eslint-disable-line @typescript-eslint/no-explicit-any
    const m = mergeStates(a, b) as S;

    it('keeps every word either device learned', () => {
        expect([...m.state.learnedWords].sort()).toEqual(['w1', 'w2', 'w3']);
        expect(Object.keys(m.state.cardProgress).sort()).toEqual(['w1', 'w2', 'w3']);
        expect(m.state.cardProgress.w1.lastReviewedAt).toBe(20);
    });

    it("follows the newer review for a word's steps, keeping the earliest date of each later step", () => {
        expect(m.state.journeys.w1).toMatchObject({ understoodAt: 5, rememberedAt: 20, metAt: 50 });
        expect(m.state.journeys.w2.rememberedAt).toBe(30);
        expect(m.state.journeys.w3.understoodAt).toBe(25);
    });

    it('joins days and keeps the larger counters', () => {
        expect(m.state.daysDone).toEqual(['2026-12-01', '2026-12-02', '2026-12-03']);
        expect(m.state.gameLog['2026-12-03']).toEqual({ plays: 5, best: 90 });
        expect(m.state.mySentences.w1.text).toBe('new');
        expect(m.state.userStats).toMatchObject({ totalSwipes: 55, correctSwipes: 35, wrongSwipes: 20, currentElo: 1050 });
        expect([...m.state.userStats.seenCardIds].sort()).toEqual(['w1', 'w2', 'w3']);
        expect(m.state.currentStreak).toBe(4);
        expect(m.state.longestStreak).toBe(7);
    });

    it('takes settings from the base, and is the same progress either way round', () => {
        expect(m.state.soundEnabled).toBe(true);
        expect((mergeStates(b, a) as S).state.soundEnabled).toBe(false);
        // Same content, in any key order
        const canon = (v: unknown): unknown => (Array.isArray(v) ? v.map(canon).sort() : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, canon((v as Record<string, unknown>)[k])])) : v);
        const strip = (x: S) => JSON.stringify(canon(Object.fromEntries(Object.entries(x.state).filter(([k]) => k !== 'soundEnabled' && k !== 'userStats'))));
        expect(strip(mergeStates(b, a) as S)).toBe(strip(m));
    });

    it('does not add fields neither side had', () => {
        expect('speakMisses' in m.state).toBe(false);
    });
});

