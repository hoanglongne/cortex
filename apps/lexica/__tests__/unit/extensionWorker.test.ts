import fs from 'node:fs';
import path from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// The extension's own files, run against a small stand-in for chrome.* (issue #141).
const src = (f: string) => fs.readFileSync(path.join(process.cwd(), 'extension/src', f), 'utf8');
type Bag = Record<string, unknown>;
let store: Bag;
let onMessage: ((m: unknown) => void) | null;
const event = { addListener: () => {} };

function makeChrome() {
    const get = (d: Bag, cb?: (v: Bag) => void) => {
        const v = structuredClone({ ...d, ...Object.fromEntries(Object.keys(d).filter((k) => k in store).map((k) => [k, store[k]])) });
        if (cb) { cb(v); return undefined; }
        return Promise.resolve(v);
    };
    const set = (v: Bag, cb?: () => void) => { store = { ...store, ...structuredClone(v) }; cb?.(); return Promise.resolve(); };
    return {
        storage: { local: { get, set, remove: async (k: string[]) => { for (const x of k) delete store[x]; } }, sync: { get }, onChanged: event },
        runtime: { id: 'x', onInstalled: event, onStartup: event, onMessage: { addListener: (f: typeof onMessage) => { onMessage = f; } }, sendMessage: () => {} },
        tabs: { onUpdated: event },
        permissions: {},
    };
}
const runWorker = (fetchFn: unknown) => new Function('chrome', 'fetch', src('sw.js').replace('__CORTEX_API_URL__', 'https://api.test'))(makeChrome(), fetchFn);
const runBridge = () => new Function('chrome', src('bridge.js'))(makeChrome());

beforeEach(() => { store = {}; onMessage = null; localStorage.clear(); });

describe('extension worker with an account', () => {
    const api = (due: Bag, duringPost = () => {}) => vi.fn(async (url: string, init?: { body?: string }) => {
        if (init?.body) duringPost();
        return { ok: true, status: 200, json: async () => (url.endsWith('/schedule') ? due : { kept: 1 }) };
    });
    const posted = (f: ReturnType<typeof api>) => f.mock.calls.filter((c) => c[1]?.body).map((c) => JSON.parse(c[1]!.body!).taps);

    it('sends taps only: "Đã thuộc" and ratings wait for the Lexica page', async () => {
        const known = { kind: 'known', cardId: 'v001', at: 1 }, down = { kind: 'down', cardId: 'v002', rule: 'v002:x', at: 2 };
        const late = { kind: 'tap', cardId: 'v009', at: 9 };
        store = { dialToken: 'lxd_x', pendingTaps: [known, { kind: 'tap', cardId: 'g012', at: 3 }, down] };
        const f = api({}, () => { store.pendingTaps = [...(store.pendingTaps as unknown[]), late]; });
        runWorker(f);
        onMessage!({ type: 'dial-tap' });
        await vi.waitFor(() => expect(store.pendingTaps).toEqual([known, down, late]));
        expect(posted(f)).toEqual([[{ cardId: 'g012', at: 3 }]]);
    });

    it('does not send a tap twice when two refreshes are asked for at once', async () => {
        store = { dialToken: 'lxd_x', pendingTaps: [{ kind: 'tap', cardId: 'v003', at: 3 }] };
        const f = api({});
        runWorker(f);
        onMessage!({ type: 'dial-tap' });
        onMessage!({ type: 'dial-refresh' });
        await vi.waitFor(() => expect(f.mock.calls.filter((c) => c[0].endsWith('/schedule'))).toHaveLength(2));
        await new Promise((r) => setTimeout(r, 20));
        expect(posted(f)).toHaveLength(1);
    });

    it('keeps the branch and the known words the page gave', async () => {
        store = { dialToken: 'lxd_x', lexica: { due: { g001: 1 }, known: { v005: 1 }, learned: 1, branch: 'talk', via: 'page' } };
        runWorker(api({ v004: 7 }));
        onMessage!({ type: 'dial-refresh' });
        await vi.waitFor(() => expect(store.lexica).toMatchObject({ due: { g001: 1, v004: 7 }, known: { v005: 1 }, learned: 2, branch: 'talk', via: 'account' }));
    });
});

describe('extension on the Lexica page', () => {
    it('hands over what waited, and Lexica\'s own list of known words counts from then on', () => {
        localStorage.setItem('lexica-storage', JSON.stringify({ state: { cardProgress: { g001: { nextReviewAt: 5 }, bad: { nextReviewAt: 1 } }, dialKnown: { v007: 2 }, path: { branch: 'talk' } } }));
        const waiting = [{ kind: 'known', cardId: 'v001', at: 1 }, { kind: 'tap', cardId: 'g002', at: 2 }];
        store = { pendingTaps: waiting, knownLocal: { v001: 1, v900: 1 } };
        runBridge();
        expect(JSON.parse(localStorage.getItem('lexica-dial-taps')!)).toEqual(waiting);
        expect(store).toMatchObject({ pendingTaps: [], knownLocal: {}, lexica: { due: { g001: 5 }, known: { v001: 1, v007: 2 }, branch: 'talk' } });
    });
});
