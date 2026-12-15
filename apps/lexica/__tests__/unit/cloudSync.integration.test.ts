/**
 * Two "devices" sharing one fake Cortex API: progress made on device A is
 * restored on a fresh device B, and B opening the app does not overwrite A.
 */
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { gunzipSync } from 'node:zlib';

const API = 'https://api.test';
const USER = '3f2b8c1e-9a4d-4e6f-8b7a-1c2d3e4f5a6b';

type Store = typeof import('@/app/store/lexicaStore');
type Sync = typeof import('@/app/lib/cloudSync');

let server: Map<string, unknown>;

// Signed-in Lexica session (null = signed out). The fake API below enforces
// the same rule as Cortex: valid token required, only your own userId.
let session: { userId: string; token: string } | null = null;
const TOKENS: Record<string, string> = { 'token-for-user': USER };

vi.mock('@/app/lib/cortexAuth', () => ({
    getCortexAuth: () => Promise.resolve(session),
    authHeaders: (a: { token: string }) => ({ Authorization: `Bearer ${a.token}` }),
}));

function caller(init?: RequestInit): string | null {
    const header = new Headers(init?.headers).get('Authorization') ?? '';
    return TOKENS[header.replace('Bearer ', '')] ?? null;
}

// Node's own (the jsdom test environment has none; browsers do)
const nodeCompressionStream = ((await import('node:stream/web')) as unknown as { CompressionStream: unknown }).CompressionStream;

/** The request body as the server sees it: gunzipped when the client said Content-Encoding: gzip (express does this). */
async function bodyText(init: RequestInit): Promise<string> {
    const gz = new Headers(init.headers).get('Content-Encoding') === 'gzip';
    if (!gz) return String(init.body);
    const bytes = new Uint8Array(await new Response(init.body as Blob).arrayBuffer());
    return gunzipSync(bytes).toString('utf8');
}
/** Cortex API's own caps (apps/cortex-core-api/src/modules/sync/sync.service.ts). */
const DEFAULT_CAP = 3 * 1024 * 1024;
let MAX_BACKUP_BYTES = DEFAULT_CAP;
const sent: { gzip: boolean; wire: number; decoded: number }[] = [];
/** Runs once the server has accepted an upload, before it stores it (a test can sneak in another device's save first). */
let beforeSave: (() => void) | null = null;

async function fakeFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
    const url = String(input);
    const who = caller(init);
    if (!who) return new Response('{}', { status: 401 });
    if (init?.method === 'POST' && url === `${API}/v1/sync/backup`) {
        const text = await bodyText(init);
        const body = JSON.parse(text) as { userId: string; data: unknown; baseSavedAt?: string | null };
        const wire = typeof init.body === 'string' ? init.body.length : (init.body as Blob).size;
        sent.push({ gzip: new Headers(init.headers).get('Content-Encoding') === 'gzip', wire, decoded: text.length });
        if (body.userId !== who) return new Response('{}', { status: 403 });
        if (JSON.stringify(body.data).length > MAX_BACKUP_BYTES) return new Response('{}', { status: 400 });
        // Compare-and-set, as Cortex does (issue #298): the upload must be based on what the server holds.
        if ('baseSavedAt' in body) {
            const held = server.get(body.userId) as { savedAt?: string } | undefined;
            if (body.baseSavedAt === null ? held : held?.savedAt !== body.baseSavedAt) return new Response('{}', { status: 409 });
        }
        beforeSave?.();
        server.set(body.userId, body.data);
        return new Response('{}', { status: 201 });
    }
    const m = url.match(/\/v1\/sync\/backup\/([^/]+)\/lexica$/);
    if (m) {
        if (decodeURIComponent(m[1]) !== who) return new Response('{}', { status: 403 });
        const data = server.get(decodeURIComponent(m[1]));
        return data ? new Response(JSON.stringify({ data }), { status: 200 }) : new Response('{}', { status: 404 });
    }
    throw new Error(`unexpected ${url}`);
}

/** Fresh module instances = a fresh page load on a device. */
async function bootDevice(): Promise<{ store: Store['useLexicaStore']; sync: Sync }> {
    vi.resetModules();
    const { useLexicaStore } = (await import('@/app/store/lexicaStore')) as Store;
    const sync = (await import('@/app/lib/cloudSync')) as Sync;
    return { store: useLexicaStore, sync };
}

// Each device boot re-evaluates the store, which pulls in the 12k-line
// vocabulary module. Warm the transform cache once so the tests measure sync,
// not module loading (slow when CI runs several apps' builds in parallel).
beforeAll(async () => {
    await import('@/app/store/lexicaStore');
    await import('@/app/lib/cloudSync');
}, 60_000);

beforeEach(() => {
    server = new Map();
    sent.length = 0;
    beforeSave = null;
    MAX_BACKUP_BYTES = DEFAULT_CAP;
    vi.stubGlobal('CompressionStream', nodeCompressionStream);
    session = { userId: USER, token: 'token-for-user' };
    localStorage.clear();
    vi.stubEnv('NEXT_PUBLIC_CORTEX_API_URL', API);
    vi.stubGlobal('fetch', vi.fn(fakeFetch));
});

afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
});

describe('cloud sync across devices', { timeout: 20_000 }, () => {
    it('restores device A progress on a fresh device B', async () => {
        // Device A: connected user learns a card, then syncs
        const a = await bootDevice();
        const stop = a.sync.startCloudSync();
        a.store.setState({ cardProgress: { v001: { cardId: 'v001' } as never } });
        await a.sync.syncNow();
        stop();
        expect(server.has(USER)).toBe(true);

        // Device B: empty storage, same Cortex user
        localStorage.clear();
        const b = await bootDevice();
        expect(Object.keys(b.store.getState().cardProgress)).toHaveLength(0);
        await b.sync.syncNow();
        expect(Object.keys(b.store.getState().cardProgress)).toEqual(['v001']);
    });

    it('merges two devices on one account that both learned since their last sync', async () => {
        const card = (id: string) => ({ cardId: id, lastReviewedAt: 1 }) as never;
        const dump = () => Object.fromEntries(Object.entries(localStorage));
        const load = (d: Record<string, string>) => {
            localStorage.clear();
            for (const [k, v] of Object.entries(d)) localStorage.setItem(k, v);
        };

        // A learns v001 and backs up; B restores it
        const a = await bootDevice();
        a.store.setState({ cardProgress: { v001: card('v001') } });
        await a.sync.syncNow();
        const aDump = dump();
        localStorage.clear();
        const b = await bootDevice();
        await b.sync.syncNow();
        const bDump = dump();

        // A learns v002 and syncs (cloud: v001+v002)
        load(aDump);
        const a2 = await bootDevice();
        a2.sync.startCloudSync();
        a2.store.setState({ cardProgress: { v001: card('v001'), v002: card('v002') } });
        await Promise.resolve();
        await a2.sync.syncNow();

        // B, still on the old copy, learns v003: it must not overwrite v002
        load(bDump);
        const b2 = await bootDevice();
        b2.sync.startCloudSync();
        b2.store.setState({ cardProgress: { v001: card('v001'), v003: card('v003') } });
        await Promise.resolve();
        await b2.sync.syncNow();

        const cloud = (server.get(USER) as { state: { state: { cardProgress: object } } }).state.state.cardProgress;
        expect(Object.keys(cloud).sort()).toEqual(['v001', 'v002', 'v003']);
        expect(Object.keys(b2.store.getState().cardProgress).sort()).toEqual(['v001', 'v002', 'v003']);
    });

    it('keeps a 100-word account when a new phone with 4 words signs in (data-loss bug)', async () => {
        const ids = Array.from({ length: 100 }, (_, i) => `w${String(i).padStart(3, '0')}`);
        const card = (cardId: string, lastReviewedAt: number) => ({ cardId, state: 'sprout', lastReviewedAt, nextReviewAt: 0, reviewCount: 2, wrongCount: 0 });
        server.set(USER, {
            savedAt: '2026-10-01T00:00:00Z', // weeks ago: older than anything done on the new phone
            state: { state: { cardProgress: Object.fromEntries(ids.map((id) => [id, card(id, 1)])), learnedWords: ids }, version: 0 },
        });

        // New phone, signed out: the person tries 4 words
        session = null;
        const phone = await bootDevice();
        const stop = phone.sync.startCloudSync();
        const four = ['n1', 'n2', 'n3', 'n4'];
        phone.store.setState({ cardProgress: Object.fromEntries(four.map((id) => [id, card(id, Date.now())] as const)) as never, learnedWords: new Set(four) });

        // ...then signs in to the 100-word account
        session = { userId: USER, token: 'token-for-user' };
        await phone.sync.syncNow();
        stop();

        const cloud = server.get(USER) as { state: { state: { learnedWords: string[]; cardProgress: object } } };
        expect(cloud.state.state.learnedWords).toHaveLength(104); // nothing of the account was lost
        expect(Object.keys(cloud.state.state.cardProgress)).toHaveLength(104);
        expect(phone.store.getState().learnedWords.size).toBe(104);
        expect(Object.keys(phone.store.getState().cardProgress)).toHaveLength(104);
    });

    it('does not upload when only non-progress state changes', async () => {
        server.set(USER, {
            savedAt: '2099-01-01T00:00:00Z',
            state: { state: { cardProgress: { v002: { cardId: 'v002' } } }, version: 0 },
        });
        const dev = await bootDevice();
        const stop = dev.sync.startCloudSync();
        await dev.sync.syncNow(); // restores v002
        (fetch as unknown as ReturnType<typeof vi.fn>).mockClear();

        dev.store.setState({ energy: 5 }); // e.g. daily energy reset on open
        await dev.sync.syncNow();
        stop();

        const posts = (fetch as unknown as ReturnType<typeof vi.fn>).mock.calls.filter(
            ([, init]) => (init as RequestInit | undefined)?.method === 'POST',
        );
        expect(posts).toHaveLength(0);
        expect((server.get(USER) as { savedAt: string }).savedAt).toBe('2099-01-01T00:00:00Z');
    });

    it('sends the access token with every request', async () => {
        const dev = await bootDevice();
        dev.store.setState({ cardProgress: { v003: { cardId: 'v003' } as never } });
        await dev.sync.syncNow();
        const calls = (fetch as unknown as ReturnType<typeof vi.fn>).mock.calls;
        expect(calls.length).toBeGreaterThan(0);
        for (const [, init] of calls) {
            expect(new Headers((init as RequestInit).headers).get('Authorization')).toBe('Bearer token-for-user');
        }
    });

    it('does nothing when signed out', async () => {
        session = null;
        const dev = await bootDevice();
        await dev.sync.syncNow();
        expect(fetch).not.toHaveBeenCalled();
    });
});

describe('two devices on one account, learning at the same time (#298)', { timeout: 30_000 }, () => {
    const card = (cardId: string) => ({ cardId, state: 'sprout', lastReviewedAt: Date.now(), nextReviewAt: 0, reviewCount: 1, wrongCount: 0 });
    const learn = (store: Store['useLexicaStore'], ids: string[]) => {
        const s = store.getState();
        store.setState({
            cardProgress: { ...s.cardProgress, ...Object.fromEntries(ids.map((id) => [id, card(id)])) } as never,
            learnedWords: new Set([...s.learnedWords, ...ids]),
        });
    };
    const words = (n: number, p: string) => Array.from({ length: n }, (_, i) => `${p}${i}`);
    const cloudWords = () => (server.get(USER) as { state: { state: { learnedWords: string[] } } }).state.state.learnedWords;

    /** A device that has synced with the account; its storage is kept aside so two can take turns. */
    async function device() {
        let saved: Record<string, string> = {};
        const swapIn = async () => {
            localStorage.clear();
            for (const [k, v] of Object.entries(saved)) localStorage.setItem(k, v);
            const d = await bootDevice();
            return d;
        };
        const swapOut = () => {
            saved = Object.fromEntries(Object.keys(localStorage).map((k) => [k, localStorage.getItem(k)!]));
        };
        return { swapIn, swapOut };
    }

    it('keeps what both learned, whichever uploads last', async () => {
        // Both devices start in sync with a 10-word account.
        const A = await device();
        let a = await A.swapIn();
        let stopA = a.sync.startCloudSync();
        learn(a.store, words(10, 'base'));
        await a.sync.syncNow();
        stopA();
        A.swapOut();
        const B = await device();
        let b = await B.swapIn();
        await b.sync.syncNow(); // restores the 10
        B.swapOut();

        // Offline, each learns different words; neither has synced since.
        session = null;
        a = await A.swapIn();
        stopA = a.sync.startCloudSync();
        learn(a.store, words(20, 'a'));
        await Promise.resolve(); // the change is noted a microtask after it is made
        stopA();
        A.swapOut();
        b = await B.swapIn();
        const stopB = b.sync.startCloudSync();
        learn(b.store, words(10, 'b'));
        await Promise.resolve(); // the change is noted a microtask after it is made
        stopB();
        B.swapOut();

        // Back online: A syncs first, then B. Before #298 B's upload replaced A's 20 words.
        session = { userId: USER, token: 'token-for-user' };
        a = await A.swapIn();
        await a.sync.syncNow();
        A.swapOut();
        expect(cloudWords()).toHaveLength(30);
        b = await B.swapIn();
        await b.sync.syncNow();
        expect(cloudWords()).toHaveLength(40);
        expect(b.store.getState().learnedWords.size).toBe(40);
        B.swapOut();

        // A sees B's words on its next sync.
        a = await A.swapIn();
        await a.sync.syncNow();
        expect(a.store.getState().learnedWords.size).toBe(40);
    });

    it('merges and retries when another device saves between fetching and uploading', async () => {
        server.set(USER, { savedAt: '2026-12-01T00:00:00Z', state: { state: { cardProgress: { s0: card('s0') }, learnedWords: ['s0'] }, version: 0 } });
        const d = await bootDevice();
        await d.sync.syncNow(); // in sync with s0
        const stop = d.sync.startCloudSync();
        learn(d.store, ['mine']);
        // Just as this upload arrives, another device saves first: the upload is refused (409) and this device merges.
        let sneaked = false;
        const realFetch = fetch as unknown as ReturnType<typeof vi.fn>;
        realFetch.mockImplementation(async (input: RequestInfo | URL, init?: RequestInit) => {
            if (!sneaked && init?.method === 'POST') {
                sneaked = true;
                server.set(USER, { savedAt: '2026-12-02T00:00:00Z', state: { state: { cardProgress: { s0: card('s0'), theirs: card('theirs') }, learnedWords: ['s0', 'theirs'] }, version: 0 } });
            }
            return fakeFetch(input, init);
        });
        await d.sync.syncNow();
        stop();
        expect([...cloudWords()].sort()).toEqual(['mine', 's0', 'theirs']);
        expect([...d.store.getState().learnedWords].sort()).toEqual(['mine', 's0', 'theirs']);
    });
});

describe('a big backup (2,000 words learned)', { timeout: 60_000 }, () => {
    /** About `words` learned words: progress, journeys and the learned list, like a real learner's state. */
    const heavy = (words: number) => {
        const cardProgress: Record<string, unknown> = {};
        const journeys: Record<string, unknown> = {};
        const learnedWords: string[] = [];
        for (let i = 1; i <= words; i++) {
            const id = `v${String(i).padStart(4, '0')}`;
            learnedWords.push(id);
            cardProgress[id] = { cardId: id, state: 'gold', lastReviewedAt: 1796067224372 + i, nextReviewAt: 1796667224372, reviewCount: 5, wrongCount: 1, ease: 2.4, intervalDays: 12, streak: 3 };
            journeys[id] = { understoodAt: 1796067224372 + i, recalls: ['2026-11-20', '2026-11-24', '2026-11-29'], rememberedAt: 1796067224372, metAt: 1796067224372, usedAt: 1796067224372 };
        }
        return { cardProgress, journeys, learnedWords: new Set(learnedWords) };
    };

    it('is backed up (it was over the old 512 KB limit), travels gzip-compressed, and restores whole on a new device', async () => {
        const a = await bootDevice();
        const stop = a.sync.startCloudSync();
        a.store.setState(heavy(2000) as never);
        await a.sync.syncNow();
        stop();

        const last = sent[sent.length - 1];
        expect(last.decoded).toBeGreaterThan(512 * 1024); // the old limit
        expect(last.gzip).toBe(true);
        expect(last.wire).toBeLessThan(last.decoded / 3);
        expect(a.sync.getSyncStatus().error).toBeNull();
        expect(a.sync.getSyncStatus().lastOkAt).not.toBeNull();

        localStorage.clear();
        const b = await bootDevice();
        await b.sync.syncNow();
        expect(Object.keys(b.store.getState().cardProgress)).toHaveLength(2000);
        expect(Object.keys(b.store.getState().journeys)).toHaveLength(2000);
        expect(b.store.getState().learnedWords.size).toBe(2000);
    });

    it('says so when the server refuses it (over the cap), instead of failing silently', async () => {
        MAX_BACKUP_BYTES = 200 * 1024; // the server's cap, lowered so the test needs only a small state
        const dev = await bootDevice();
        dev.store.setState(heavy(1000) as never); // about 330 KB
        await dev.sync.syncNow();
        expect(dev.sync.getSyncStatus().error).toBe('too_big');
    });

    it('falls back to plain JSON where the browser has no CompressionStream', async () => {
        vi.stubGlobal('CompressionStream', undefined);
        const dev = await bootDevice();
        dev.store.setState(heavy(300) as never);
        await dev.sync.syncNow();
        expect(sent[sent.length - 1].gzip).toBe(false);
        expect(server.has(USER)).toBe(true);
    });
});

