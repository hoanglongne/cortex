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

    it('resolves a conflict by the newer save', () => {
        const base = { lastSyncedAt: '2026-10-01T00:00:00Z' };
        expect(
            decideSync({
                userId: U,
                remoteSavedAt: '2026-10-05T00:00:00Z',
                meta: meta({ ...base, localModifiedAt: '2026-10-03T00:00:00Z' }),
                localHasProgress: true,
            }),
        ).toBe('restore');
        expect(
            decideSync({
                userId: U,
                remoteSavedAt: '2026-10-03T00:00:00Z',
                meta: meta({ ...base, localModifiedAt: '2026-10-05T00:00:00Z' }),
                localHasProgress: true,
            }),
        ).toBe('upload');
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
