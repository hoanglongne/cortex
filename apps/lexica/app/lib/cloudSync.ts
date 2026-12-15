/**
 * Backs up Lexica progress to Cortex Core API (/v1/sync/backup) for users
 * signed in to Lexica (Supabase session; the API checks the token), and
 * restores it on a new device.
 *
 * The backup is the exact zustand-persisted blob in localStorage
 * ('lexica-storage'), so no store fields need to be mapped by hand.
 *
 * When two devices both changed since they last synced, their progress is
 * merged (mergeStates), not chosen by the newer save. Each upload names the
 * backup it was based on, and the server refuses it (409) if another device
 * saved since; the device then fetches, merges and tries again (issue #298).
 */

import { useSyncExternalStore } from 'react';
import { CORTEX_API_URL } from './cortexConfig';
import { useLexicaStore } from '../store/lexicaStore';
import { authHeaders, getCortexAuth, type CortexAuth } from './cortexAuth';
import { getSupabaseClient } from './supabase';

const STORE_KEY = 'lexica-storage';
const META_KEY = 'lexica_sync_meta';
const UPLOAD_DEBOUNCE_MS = 10_000;
/** Browsers cap keepalive request bodies at 64 KB. */
const KEEPALIVE_LIMIT = 60_000;

export type SyncMeta = {
    /** Cortex user the local progress was last synced for */
    userId: string | null;
    /** savedAt of the backup this device last uploaded or restored */
    lastSyncedAt: string | null;
    /** last time local progress changed */
    localModifiedAt: string | null;
};

export type BackupData = { savedAt: string; state: unknown };

export type SyncAction = 'restore' | 'upload' | 'merge' | 'none';

/**
 * What the learner can be told about the backup: when it last worked, and why it did not
 * (Tôi and Cài đặt show it). Before this, a failing backup was invisible.
 */
export type SyncStatus = { lastOkAt: string | null; error: 'too_big' | 'offline' | 'failed' | null };
let status: SyncStatus = { lastOkAt: null, error: null };
const statusListeners = new Set<() => void>();
function setStatus(next: Partial<SyncStatus>) {
    status = { ...status, ...next };
    statusListeners.forEach((l) => l());
}
export const getSyncStatus = () => status;
export function useSyncStatus(): SyncStatus {
    return useSyncExternalStore(
        (l) => {
            statusListeners.add(l);
            return () => void statusListeners.delete(l);
        },
        () => status,
        () => status,
    );
}

class BackupError extends Error {
    constructor(readonly kind: NonNullable<SyncStatus['error']>) {
        super(kind);
    }
}
const errorKind = (e: unknown): NonNullable<SyncStatus['error']> => (e instanceof BackupError ? e.kind : e instanceof TypeError ? 'offline' : 'failed');

/**
 * The body gzip-compressed when the browser can (a JSON backup shrinks to about a fifth),
 * so it travels faster and more often fits keepalive's 64 KB when the page is closing.
 * The server inflates it (Content-Encoding: gzip); an old server or browser takes plain JSON.
 */
export async function encodeBody(json: string): Promise<{ body: BodyInit; headers: Record<string, string>; size: number }> {
    if (typeof CompressionStream === 'undefined' || typeof Response === 'undefined') return { body: json, headers: {}, size: json.length };
    try {
        const zipped = await new Response(new Response(json).body!.pipeThrough(new CompressionStream('gzip'))).blob();
        return { body: zipped, headers: { 'Content-Encoding': 'gzip' }, size: zipped.size };
    } catch {
        return { body: json, headers: {}, size: json.length };
    }
}

const t = (iso: string | null | undefined) => (iso ? Date.parse(iso) || 0 : 0);

/** Pure decision logic, unit tested. */
export function decideSync(input: {
    userId: string;
    remoteSavedAt: string | null;
    meta: SyncMeta;
    localHasProgress: boolean;
}): SyncAction {
    const { userId, remoteSavedAt, meta, localHasProgress } = input;
    const localDirty = t(meta.localModifiedAt) > t(meta.lastSyncedAt);

    if (!remoteSavedAt) return localHasProgress ? 'upload' : 'none';
    // Local progress belongs to another Cortex account on this browser:
    // never push it into this account.
    if (meta.userId && meta.userId !== userId) return 'restore';
    // Fresh install or cleared storage: take whatever the cloud has.
    if (!localHasProgress) return 'restore';
    // Progress made here before ever signing in to this account: the cloud is the older, bigger
    // record, so it must not be overwritten by the newer timestamp (that lost a 100-word account to
    // 4 words tried on a new phone). Keep both.
    if (!meta.userId) return 'merge';

    // Any other backup than the one this device last synced with (by time, not text), even an older-looking one:
    // a device's save carries the time of its last change, which can be before this device's last sync.
    const remoteChangedElsewhere = t(remoteSavedAt) !== t(meta.lastSyncedAt);
    if (remoteChangedElsewhere && !localDirty) return 'restore';
    // Both devices learned since they last met: keep what each learned (issue #298).
    if (remoteChangedElsewhere && localDirty) return 'merge';
    return localDirty ? 'upload' : 'none';
}

/**
 * Fingerprint of the fields that are real learning progress. Opening the app
 * changes other persisted fields (energy reset, daily counters), which must
 * not count as "newer" or a reopened device would overwrite another device.
 */
export function progressFingerprint(rawState: string | null): string {
    if (!rawState) return '';
    try {
        const s = (JSON.parse(rawState) as { state?: Record<string, unknown> }).state ?? {};
        return JSON.stringify([
            s.cardProgress,
            s.learnedWords,
            s.userStats,
            s.studyHistory,
            s.mySentences,
            s.speakMisses,
            s.journeys,
            s.path,
            s.daysDone,
        ]);
    } catch {
        return '';
    }
}

type Rec = Record<string, unknown>;
const rec = (v: unknown): Rec => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Rec) : {});
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
const at = (v: unknown, key: string) => num(rec(v)[key]);

/** Every key of both; for a key both have, `pick` decides. */
function byKey(a: unknown, b: unknown, pick: (x: unknown, y: unknown) => unknown): Rec {
    const out: Rec = { ...rec(a) };
    for (const [k, v] of Object.entries(rec(b))) out[k] = k in out ? pick(out[k], v) : v;
    return out;
}
const larger = (x: unknown, y: unknown) => (num(y) > num(x) ? y : x);
/** Field by field, the larger number (counters only go up). */
const largerFields = (x: unknown, y: unknown) => byKey(x, y, (p, q) => (typeof p === 'number' && typeof q === 'number' ? Math.max(p, q) : p));
/** [right, wrong]-style pairs: each the larger. */
const largerPair = (x: unknown, y: unknown) => list(x).map((v, i) => Math.max(num(v), num(list(y)[i])));
const union = (a: unknown, b: unknown) => [...new Set([...list(a), ...list(b)].map((v) => (typeof v === 'string' ? v : JSON.stringify(v))))].map((v) => {
    try {
        return v.startsWith('{') || v.startsWith('[') ? JSON.parse(v) : v;
    } catch {
        return v;
    }
});
const laterDay = (x: unknown, y: unknown) => (String(y ?? '') > String(x ?? '') ? y : x);

/**
 * Two copies of the learner's progress made one: everything either side learned is kept.
 *
 * - `base` gives everything that is not progress (settings, today's screen state), and wins ties.
 * - A word known on both sides takes the more recent review; its four steps (journeys) follow that
 *   review, keeping the earliest date each later step was reached on either side.
 * - Lists of words, days and sentences are joined; counters per day or per word take the larger.
 *
 * Used when a device first signs in to an account that already has progress (base: the account),
 * and when two devices both learned since they last synced (base: the newer save; issue #298).
 */
export function mergeStates(base: unknown, other: unknown): unknown {
    type Blob = { state?: Rec };
    const r = (base as Blob | null)?.state;
    const l = (other as Blob | null)?.state;
    if (!r || !l) return base;

    const progress = (v: unknown) => rec(v) as Record<string, { lastReviewedAt?: number }>;
    const cardProgress: Rec = { ...progress(r.cardProgress) };
    const otherWon = new Set<string>();
    for (const [id, p] of Object.entries(progress(l.cardProgress))) {
        const mine = cardProgress[id] as { lastReviewedAt?: number } | undefined;
        if (!mine || (p.lastReviewedAt ?? 0) > (mine.lastReviewedAt ?? 0)) {
            cardProgress[id] = p;
            otherWon.add(id);
        }
    }

    const LATER_STEPS = ['metAt', 'usedAt', 'oratioAt', 'livedAt'] as const;
    // Every word's journey; one both sides have is merged below, once we know whose review won.
    const journeys = byKey(r.journeys, l.journeys, (x) => x);
    for (const id of Object.keys(journeys)) {
        const a = rec(rec(r.journeys)[id]);
        const b = rec(rec(l.journeys)[id]);
        if (!Object.keys(a).length || !Object.keys(b).length) continue;
        const win = otherWon.has(id) ? b : a;
        const merged: Rec = { ...win, understoodAt: Math.min(num(a.understoodAt) || Infinity, num(b.understoodAt) || Infinity) };
        for (const k of LATER_STEPS) {
            const d = [a[k], b[k]].filter((v): v is number => typeof v === 'number');
            if (d.length) merged[k] = Math.min(...d);
        }
        if (!Number.isFinite(merged.understoodAt as number)) delete merged.understoodAt;
        journeys[id] = merged;
    }

    const userStatsWin = at(l.userStats, 'totalSwipes') > at(r.userStats, 'totalSwipes') ? rec(l.userStats) : rec(r.userStats);
    const userStats = {
        ...userStatsWin,
        ...Object.fromEntries((['totalSwipes', 'correctSwipes', 'wrongSwipes'] as const).map((k) => [k, Math.max(at(r.userStats, k), at(l.userStats, k))])),
        ...(Array.isArray(rec(r.userStats).seenCardIds) || Array.isArray(rec(l.userStats).seenCardIds) ? { seenCardIds: union(rec(r.userStats).seenCardIds, rec(l.userStats).seenCardIds) } : {}),
    };

    const sameDay = (k: string) => r[k] === l[k];
    const state: Rec = {
        ...r,
        cardProgress,
        learnedWords: union(r.learnedWords, l.learnedWords),
        journeys,
        userStats,
        knownWords: byKey(r.knownWords, l.knownWords, (x) => x),
        mySentences: byKey(r.mySentences, l.mySentences, (x, y) => (at(y, 'at') > at(x, 'at') ? y : x)),
        speakMisses: byKey(r.speakMisses, l.speakMisses, larger),
        spokenAt: byKey(r.spokenAt, l.spokenAt, larger),
        selfChecks: byKey(r.selfChecks, l.selfChecks, larger),
        dialKnown: byKey(r.dialKnown, l.dialKnown, larger),
        reviewLog: byKey(r.reviewLog, l.reviewLog, largerPair),
        soundLog: byKey(r.soundLog, l.soundLog, (x, y) => byKey(x, y, largerPair)),
        studyHistory: byKey(r.studyHistory, l.studyHistory, largerFields),
        gameLog: byKey(r.gameLog, l.gameLog, largerFields),
        stepHistory: byKey(r.stepHistory, l.stepHistory, largerFields),
        daysDone: (union(r.daysDone, l.daysDone) as string[]).sort().slice(-400),
        arenaApplied: union(r.arenaApplied, l.arenaApplied),
        sightings: union(r.sightings, l.sightings),
        currentStreak: Math.max(num(r.currentStreak), num(l.currentStreak)),
        longestStreak: Math.max(num(r.longestStreak), num(l.longestStreak)),
        highestElo: Math.max(num(r.highestElo), num(l.highestElo)),
        lastActivityDate: laterDay(r.lastActivityDate, l.lastActivityDate),
        // Today's counters: joined when both are about the same day, else the later day's.
        todayLearnedWords: sameDay('lastLearnedWordsReset') ? union(r.todayLearnedWords, l.todayLearnedWords) : String(l.lastLearnedWordsReset ?? '') > String(r.lastLearnedWordsReset ?? '') ? l.todayLearnedWords : r.todayLearnedWords,
        lastLearnedWordsReset: laterDay(r.lastLearnedWordsReset, l.lastLearnedWordsReset),
        dailyProgress: sameDay('lastGoalSetDate') ? Math.max(num(r.dailyProgress), num(l.dailyProgress)) : String(l.lastGoalSetDate ?? '') > String(r.lastGoalSetDate ?? '') ? l.dailyProgress : r.dailyProgress,
        lastGoalSetDate: laterDay(r.lastGoalSetDate, l.lastGoalSetDate),
    };
    // Fields neither side had stay absent (an old backup must not gain empty ones it never had).
    for (const k of Object.keys(state)) if (!(k in r) && !(k in l)) delete state[k];
    return { ...(base as object), state };
}

export function hasProgress(rawState: string | null): boolean {
    if (!rawState) return false;
    try {
        const parsed = JSON.parse(rawState) as { state?: { cardProgress?: object } };
        return Object.keys(parsed.state?.cardProgress ?? {}).length > 0;
    } catch {
        return false;
    }
}

// ---------------------------------------------------------------------------
// Browser wiring
// ---------------------------------------------------------------------------

let started = false;
let applyingRemote = false;
let inFlight: Promise<void> | null = null;
let rerun = false;
let uploadTimer: ReturnType<typeof setTimeout> | null = null;
let lastFingerprint = '';

function read(key: string): string | null {
    try {
        return localStorage.getItem(key);
    } catch {
        return null;
    }
}

function write(key: string, value: string) {
    try {
        localStorage.setItem(key, value);
    } catch {
        // storage full or blocked; sync is best-effort
    }
}

function readMeta(): SyncMeta {
    try {
        const parsed = JSON.parse(read(META_KEY) || '{}') as Partial<SyncMeta>;
        return {
            userId: parsed.userId ?? null,
            lastSyncedAt: parsed.lastSyncedAt ?? null,
            localModifiedAt: parsed.localModifiedAt ?? null,
        };
    } catch {
        return { userId: null, lastSyncedAt: null, localModifiedAt: null };
    }
}

function writeMeta(meta: SyncMeta) {
    write(META_KEY, JSON.stringify(meta));
}

type Target = CortexAuth & { base: string };

/** Signed-in user + API base, or null when sync can't run. */
async function getTarget(): Promise<Target | null> {
    if (!CORTEX_API_URL) return null;
    const auth = await getCortexAuth();
    return auth ? { ...auth, base: CORTEX_API_URL } : null;
}

/**
 * A change made here is uploaded only once this device has synced with the account at least once:
 * before that the cloud may hold more (a failed first sync must not let the next edit overwrite it).
 * `syncNow` decides, and uploads if that is right.
 */
async function uploadChange(target: Target, opts: { keepalive?: boolean } = {}): Promise<void> {
    if (readMeta().userId !== target.userId) return syncNow();
    try {
        return await upload(target, opts);
    } catch (e) {
        // Another device saved since: fetch it and merge (syncNow decides 'merge').
        if (e instanceof ConflictError && !opts.keepalive) return syncNow();
        throw e;
    }
}

/** The server holds a newer backup than the one this upload was based on (issue #298). */
class ConflictError extends Error {}

/**
 * `base` is the savedAt of the backup this state was built on (null: none); the server refuses
 * the upload with 409 if what it holds is no longer that one. By default, the last one synced.
 */
async function upload(target: Target, opts: { keepalive?: boolean; base?: string | null } = {}): Promise<void> {
    const raw = read(STORE_KEY);
    if (!raw) return;

    const meta = readMeta();
    const savedAt = meta.localModifiedAt ?? new Date().toISOString();
    const baseSavedAt = opts.base !== undefined ? opts.base : meta.userId === target.userId ? meta.lastSyncedAt : null;
    const body = JSON.stringify({
        userId: target.userId,
        appSource: 'lexica',
        baseSavedAt,
        data: { savedAt, state: JSON.parse(raw) } satisfies BackupData,
    });

    const encoded = await encodeBody(body);
    const res = await fetch(`${target.base}/v1/sync/backup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...encoded.headers, ...authHeaders(target) },
        body: encoded.body,
        keepalive: Boolean(opts.keepalive) && encoded.size < KEEPALIVE_LIMIT,
    });
    if (res.status === 409) throw new ConflictError('backup changed on another device');
    if (!res.ok) throw new BackupError(res.status === 413 || res.status === 400 ? 'too_big' : 'failed');
    writeMeta({ ...readMeta(), userId: target.userId, lastSyncedAt: savedAt });
    setStatus({ lastOkAt: new Date().toISOString(), error: null });
}

async function fetchRemote(target: Target): Promise<BackupData | null> {
    const res = await fetch(
        `${target.base}/v1/sync/backup/${encodeURIComponent(target.userId)}/lexica`,
        { headers: authHeaders(target) },
    );
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`Fetch backup failed: ${res.status}`);
    const body = (await res.json()) as { data?: BackupData };
    return body.data?.savedAt && body.data.state ? body.data : null;
}

/** `syncedWith`: the server's backup this state is based on (a merge is based on one, but is not it yet). */
async function restore(remote: BackupData, userId: string, syncedWith = remote.savedAt) {
    applyingRemote = true;
    try {
        write(STORE_KEY, JSON.stringify(remote.state));
        await useLexicaStore.persist.rehydrate();
        lastFingerprint = progressFingerprint(read(STORE_KEY));
        writeMeta({ userId, lastSyncedAt: syncedWith, localModifiedAt: remote.savedAt });
    } finally {
        applyingRemote = false;
    }
}

/**
 * Pull/push once. A call made while a sync is running is not dropped: the
 * running sync is followed by one more pass, and both callers wait for it.
 */
export function syncNow(): Promise<void> {
    if (inFlight) {
        rerun = true;
        return inFlight;
    }
    inFlight = (async () => {
        try {
            let conflicts = 0;
            do {
                rerun = false;
                // A conflict means another device saved meanwhile: go again (fetch, merge, upload), a few times at most.
                if ((await syncOnce()) === 'conflict' && ++conflicts <= MAX_CONFLICT_RETRIES) rerun = true;
            } while (rerun);
        } finally {
            inFlight = null;
        }
    })();
    return inFlight;
}

const MAX_CONFLICT_RETRIES = 3;

async function syncOnce(): Promise<'conflict' | void> {
    try {
        const target = await getTarget();
        if (!target) return;
        const remote = await fetchRemote(target);
        const meta = readMeta();
        const action = decideSync({
            userId: target.userId,
            remoteSavedAt: remote?.savedAt ?? null,
            meta,
            localHasProgress: hasProgress(read(STORE_KEY)),
        });
        if (action === 'restore' && remote) await restore(remote, target.userId);
        else if (action === 'merge' && remote) {
            const local = JSON.parse(read(STORE_KEY) ?? 'null');
            // Signing in for the first time: the account is the base. Two devices that both learned: the newer save is.
            const localNewer = meta.userId === target.userId && t(meta.localModifiedAt) > t(remote.savedAt);
            const state = localNewer ? mergeStates(local, remote.state) : mergeStates(remote.state, local);
            // Until the upload lands, this device is "changed since remote.savedAt": a failed upload is retried, not lost.
            await restore({ savedAt: new Date().toISOString(), state }, target.userId, remote.savedAt);
            await upload(target, { base: remote.savedAt });
        } else if (action === 'upload') await upload(target, { base: remote?.savedAt ?? null });
        else setStatus({ lastOkAt: readMeta().lastSyncedAt, error: null });
        if (action === 'restore' || action === 'merge') setStatus({ lastOkAt: new Date().toISOString(), error: null });
    } catch (err) {
        if (err instanceof ConflictError) return 'conflict';
        setStatus({ error: errorKind(err) });
        if (process.env.NODE_ENV === 'development') console.warn('[CloudSync]', err);
    }
}

function scheduleUpload() {
    if (uploadTimer) clearTimeout(uploadTimer);
    uploadTimer = setTimeout(() => {
        uploadTimer = null;
        void getTarget()
            .then((target) => target && uploadChange(target))
            .catch((e: unknown) => setStatus({ error: errorKind(e) }));
    }, UPLOAD_DEBOUNCE_MS);
}

/** Wire up once per page load (called from <CloudSync />). */
export function startCloudSync(): () => void {
    if (started || typeof window === 'undefined') return () => {};
    started = true;

    lastFingerprint = progressFingerprint(read(STORE_KEY));
    const unsubscribe = useLexicaStore.subscribe(() => {
        if (applyingRemote) return;
        // zustand persist notifies listeners before it writes localStorage; wait a microtask so the
        // fingerprint sees this change, not the previous one (else a single last change never uploads)
        queueMicrotask(() => {
            if (applyingRemote) return;
            const fingerprint = progressFingerprint(read(STORE_KEY));
            if (fingerprint === lastFingerprint) return;
            lastFingerprint = fingerprint;
            writeMeta({ ...readMeta(), localModifiedAt: new Date().toISOString() });
            scheduleUpload();
        });
    });

    const onVisibility = () => {
        if (document.visibilityState === 'visible') {
            void syncNow();
        } else if (uploadTimer) {
            // Leaving the page with an upload pending: flush it now
            clearTimeout(uploadTimer);
            uploadTimer = null;
            void getTarget()
                .then((target) => target && uploadChange(target, { keepalive: true }))
                .catch(() => {});
        }
    };
    document.addEventListener('visibilitychange', onVisibility);

    // Signing in on this device: restore or back up right away
    const authSub = getSupabaseClient()?.auth.onAuthStateChange((event) => {
        if (event === 'SIGNED_IN') void syncNow();
        if (event === 'SIGNED_OUT') {
            try {
                localStorage.removeItem('cortex_user_id');
            } catch {
                // ignore
            }
        }
    });

    void syncNow();

    return () => {
        started = false;
        unsubscribe();
        document.removeEventListener('visibilitychange', onVisibility);
        authSub?.data.subscription.unsubscribe();
        if (uploadTimer) clearTimeout(uploadTimer);
    };
}
