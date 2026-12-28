// Lets the Blend content script (content.body.js) run in the app's own browser tab (the "Lướt" tab)
// instead of a browser extension. It stands in for the few `chrome.*` calls the script makes.
//
// The app opens facebook.com or threads.net in a native web view and injects this file first.
// Before it, the app sets `window.__LEXICA_BLEND__ = { lexica, knownLocal, intensity, mode }`
// (same shape the extension keeps in chrome.storage). Taps and "Đã thuộc" go back to the app
// through the plugin's `window.mobileApp.postMessage`, as { type: 'lexica-blend', events: [...] }.
(() => {
    if (window.chrome && window.chrome.storage) return; // a real extension is present: do nothing
    const init = window.__LEXICA_BLEND__ || {};
    window.__lexicaFeed = true; // an endless feed: the word cap applies per batch of new posts
    const host = location.hostname;
    const local = { lexica: init.lexica ?? null, knownLocal: init.knownLocal ?? {}, pendingTaps: [], pageStats: {} };
    // This tab exists only for Blend, so it is on for whatever site it shows.
    const sync = { sites: { [host]: true }, level: init.level ?? 50, intensity: init.intensity ?? 'heavy', mode: init.mode ?? null, en: false };
    const listeners = [];

    const read = (store, q) => {
        if (q === null || q === undefined) return { ...store };
        if (typeof q === 'string') return { [q]: store[q] };
        if (Array.isArray(q)) return Object.fromEntries(q.map((k) => [k, store[k]]));
        return Object.fromEntries(Object.keys(q).map((k) => [k, k in store && store[k] !== undefined ? store[k] : q[k]]));
    };
    const toApp = (events) => {
        try { window.mobileApp.postMessage({ detail: { type: 'lexica-blend', events } }); } catch { /* not inside the app */ }
    };

    window.chrome = {
        storage: {
            local: {
                get(q, cb) { const v = read(local, q); if (cb) setTimeout(() => cb(v), 0); },
                set(items, cb) {
                    const before = local.pendingTaps.length;
                    Object.assign(local, items);
                    // New taps leave for the app and are not kept here.
                    if (items.pendingTaps) {
                        const fresh = items.pendingTaps.slice(Math.min(before, items.pendingTaps.length - 1));
                        if (fresh.length) toApp(fresh);
                        local.pendingTaps = [];
                    }
                    if (cb) setTimeout(cb, 0);
                },
            },
            sync: { get(q, cb) { const v = read(sync, q); if (cb) setTimeout(() => cb(v), 0); } },
            onChanged: { addListener(fn) { listeners.push(fn); } },
        },
        runtime: { sendMessage() { return Promise.resolve(); } },
    };

    // The app can send fresher review data while the tab is open.
    window.addEventListener('messageFromNative', (e) => {
        const d = e.detail && e.detail.detail ? e.detail.detail : e.detail;
        if (!d || d.type !== 'lexica-blend-state' || !d.lexica) return;
        local.lexica = d.lexica;
        listeners.forEach((fn) => fn({ lexica: { newValue: d.lexica } }, 'local'));
    });
})();
