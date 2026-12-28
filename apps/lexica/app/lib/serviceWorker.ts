/**
 * The service worker (built by next.config.ts): Lexica opens without a network, and web push can
 * be shown. next-pwa registers it from the Pages Router's entry, which this app never loads, so it
 * is registered here.
 */

/** Same names as in next.config.ts. */
const STATIC_CACHE = 'lexica-static';
const PAGE_CACHE = 'lexica-pages';
const DECK_CACHE = 'lexica-deck';
/** Pages kept from the first visit, so the day's session and the main tabs open offline. */
const PAGES = ['/', '/today', '/practice', '/learned'];

let registering: Promise<ServiceWorkerRegistration | null> | null = null;

export function canUseServiceWorker(): boolean {
    if (typeof window === 'undefined' || process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return false;
    // The packaged app carries its own files and has no sw.js.
    const native = (window as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.();
    return !native;
}

export function registerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
    if (!canUseServiceWorker()) return Promise.resolve(null);
    registering ??= navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {
        registering = null; // offline or blocked: the next call tries again
        return null;
    });
    return registering;
}

/** The registration once it is active, or null when it does not come up in time (never hangs). */
export async function readyServiceWorker(ms = 10_000): Promise<ServiceWorkerRegistration | null> {
    if (!(await registerServiceWorker())) return null;
    return Promise.race([navigator.serviceWorker.ready, new Promise<null>((r) => setTimeout(() => r(null), ms))]);
}

/** Which of the files this page loaded are worth keeping, by cache. */
export function filesToKeep(urls: readonly string[], origin: string): { statics: string[]; deck: string[] } {
    const paths = [...new Set(urls)].filter((u) => u.startsWith(`${origin}/`)).map((u) => u.slice(origin.length));
    return { statics: paths.filter((p) => p.startsWith('/_next/static/')), deck: paths.filter((p) => p.startsWith('/deck/')) };
}

/**
 * The first visit loads its files before the worker is there to see them. They are in the browser's
 * own cache by now, so keeping them costs almost no download; only the pages are asked for again.
 */
export async function keepFirstVisit(): Promise<void> {
    if (typeof caches === 'undefined') return;
    const loaded = performance.getEntriesByType('resource').map((r) => r.name);
    const { statics, deck } = filesToKeep(loaded, window.location.origin);
    await keep(STATIC_CACHE, statics, 'force-cache');
    await keep(DECK_CACHE, deck, 'default');
    await keep(PAGE_CACHE, PAGES, 'default');
}

async function keep(name: string, paths: readonly string[], cache: RequestCache): Promise<void> {
    const store = await caches.open(name);
    // One at a time: a burst of requests looks like a bot to the host.
    for (const path of paths) {
        try {
            if (await store.match(path)) continue;
            const res = await fetch(path, { cache });
            if (res.ok && !res.redirected) await store.put(path, res);
        } catch {
            return; // offline again: the next visit goes on
        }
    }
}
