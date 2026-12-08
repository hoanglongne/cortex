/**
 * Backs up Lexica progress to Cortex Core API (/v1/sync/backup) for users
 * signed in to Lexica (Supabase session; the API checks the token), and
 * restores it on a new device.
 *
 * The backup is the exact zustand-persisted blob in localStorage
 * ('lexica-storage'), so no store fields need to be mapped by hand.
 * A conflict (both sides changed) is merged, see mergeStates.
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

    const remoteChangedElsewhere = t(remoteSavedAt) > t(meta.lastSyncedAt);
    if (remoteChangedElsewhere && !localDirty) return 'restore';
    // Both sides changed since the last sync (two devices on one account): keep both, never pick a winner.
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

/**
 * The account's backup plus what this device learned before signing in: every word either side
 * knows, and for a word both know the more recent review. Everything else stays the account's.
 */
export function mergeStates(remote: unknown, local: unknown): unknown {
    type Blob = { state?: Record<string, unknown> };
    const r = (remote as Blob | null)?.state;
    const l = (local as Blob | null)?.state;
    if (!r || !l) return remote;
    const list = (v: unknown) => (Array.isArray(v) ? (v as string[]) : []);
    const progress = (v: unknown) => (v && typeof v === 'object' ? (v as Record<string, { lastReviewedAt?: number }>) : {});
    const cardProgress = { ...progress(r.cardProgress) };
    for (const [id, p] of Object.entries(progress(l.cardProgress))) {
        if (!cardProgress[id] || (p.lastReviewedAt ?? 0) > (cardProgress[id].lastReviewedAt ?? 0)) cardProgress[id] = p;
    }
    return {
        ...(remote as object),
        state: { ...r, cardProgress, learnedWords: [...new Set([...list(r.learnedWords), ...list(l.learnedWords)])] },
    };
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
 * A change made here goes through `syncNow`, which reads the cloud copy first: another device may
 * have saved since, and a blind upload would overwrite its progress. A closing page can't wait for
 * that read, so it uploads directly, but only if this device has synced with the account before.
 */
async function uploadChange(target: Target, opts: { keepalive?: boolean } = {}): Promise<void> {
    if (opts.keepalive && readMeta().userId === target.userId) return upload(target, opts);
    return syncNow();
}

async function upload(target: Target, opts: { keepalive?: boolean } = {}): Promise<void> {
    const raw = read(STORE_KEY);
    if (!raw) return;

    const savedAt = readMeta().localModifiedAt ?? new Date().toISOString();
    const body = JSON.stringify({
        userId: target.userId,
        appSource: 'lexica',
        data: { savedAt, state: JSON.parse(raw) } satisfies BackupData,
    });

    const encoded = await encodeBody(body);
    const res = await fetch(`${target.base}/v1/sync/backup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...encoded.headers, ...authHeaders(target) },
        body: encoded.body,
        keepalive: Boolean(opts.keepalive) && encoded.size < KEEPALIVE_LIMIT,
    });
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

async function restore(remote: BackupData, userId: string) {
    applyingRemote = true;
    try {
        write(STORE_KEY, JSON.stringify(remote.state));
        await useLexicaStore.persist.rehydrate();
        lastFingerprint = progressFingerprint(read(STORE_KEY));
        writeMeta({ userId, lastSyncedAt: remote.savedAt, localModifiedAt: remote.savedAt });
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
            do {
                rerun = false;
                await syncOnce();
            } while (rerun);
        } finally {
            inFlight = null;
        }
    })();
    return inFlight;
}

async function syncOnce(): Promise<void> {
    try {
        const target = await getTarget();
        if (!target) return;
        const remote = await fetchRemote(target);
        const action = decideSync({
            userId: target.userId,
            remoteSavedAt: remote?.savedAt ?? null,
            meta: readMeta(),
            localHasProgress: hasProgress(read(STORE_KEY)),
        });
        if (action === 'restore' && remote) await restore(remote, target.userId);
        else if (action === 'merge' && remote) {
            const state = mergeStates(remote.state, JSON.parse(read(STORE_KEY) ?? 'null'));
            await restore({ savedAt: new Date().toISOString(), state }, target.userId);
            await upload(target);
        } else if (action === 'upload') await upload(target);
        else setStatus({ lastOkAt: readMeta().lastSyncedAt, error: null });
        if (action === 'restore' || action === 'merge') setStatus({ lastOkAt: new Date().toISOString(), error: null });
    } catch (err) {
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
