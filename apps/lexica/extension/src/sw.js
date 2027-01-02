// Background worker (issue #141).
// - Registers the content script for exactly the sites that are on and granted
//   (the extension asks for access one site at a time).
// - With a dial token from Lexica: refreshes the review schedule from the API
//   and sends taps there, so they reach Lexica on any device.
const API = '__CORTEX_API_URL__';
const ID = 'num-van';
const pattern = (host) => [`https://${host}/*`, `http://${host}/*`];

async function syncScripts() {
    const { sites = {} } = await chrome.storage.sync.get({ sites: {} });
    const granted = [];
    for (const host of Object.keys(sites)) {
        if (!chrome.permissions?.contains || await chrome.permissions.contains({ origins: pattern(host) })) granted.push(...pattern(host));
    }
    // Safari 16.x loses scripts registered this way (docs/LEXICA_NATIVE_BUILD.md, N3): when registering fails,
    // fall back to injecting from tabs.onUpdated below. content.js runs once per page, so both paths together are safe.
    let registered = true;
    try {
        const existing = await chrome.scripting.getRegisteredContentScripts({ ids: [ID] });
        if (existing.length) await chrome.scripting.unregisterContentScripts({ ids: [ID] });
        if (granted.length) {
            await chrome.scripting.registerContentScripts([{ id: ID, matches: granted, js: ['content.js'], css: ['content.css'], runAt: 'document_idle', persistAcrossSessions: true }]);
        }
    } catch { registered = false; }
    await chrome.storage.local.set({ injectFallback: !registered });
}

async function api(path, init = {}) {
    const { dialToken } = await chrome.storage.local.get({ dialToken: null });
    if (!dialToken || API.startsWith('__')) return null;
    const res = await fetch(`${API}${path}`, { ...init, headers: { ...(init.headers || {}), Authorization: `Bearer ${dialToken}` } });
    if (res.status === 401) { await chrome.storage.local.remove(['dialToken', 'dialUser']); return null; }
    return res.ok ? res.json() : null;
}

/** Schedule from the API (any device), and any taps still waiting locally. One run at a time, so a tap is not sent twice. */
let running = Promise.resolve();
function refresh() {
    running = running.then(refreshOnce).catch(() => {});
    return running;
}
async function refreshOnce() {
    const due = await api('/v1/lexica/dial/ext/schedule').catch(() => null);
    if (due && typeof due === 'object') {
        // The API only knows the schedule: what the Lexica page told us (branch, "Đã thuộc") stays.
        const { lexica } = await chrome.storage.local.get({ lexica: null });
        const all = { ...(lexica?.due ?? {}), ...due };
        await chrome.storage.local.set({ lexica: { ...lexica, due: all, learned: Object.keys(all).length, syncedAt: Date.now(), via: 'account' } });
    }
    const { pendingTaps } = await chrome.storage.local.get({ pendingTaps: [] });
    // Only taps: the API reads every entry as "not recalled". "Đã thuộc" and 👍/👎 wait for the Lexica page (bridge.js).
    const taps = pendingTaps.filter((t) => (t.kind ?? 'tap') === 'tap').slice(-200);
    if (!taps.length) return;
    const ok = await api('/v1/lexica/dial/ext/taps', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ taps: taps.map(({ cardId, at }) => ({ cardId, at })) }) }).catch(() => null);
    if (!ok) return;
    // Take away what was sent and nothing else: words may have been tapped meanwhile.
    const key = (t) => `${t.kind ?? 'tap'}:${t.cardId}:${t.at}`;
    const sent = new Set(taps.map(key));
    const { pendingTaps: now } = await chrome.storage.local.get({ pendingTaps: [] });
    await chrome.storage.local.set({ pendingTaps: now.filter((t) => !sent.has(key(t))) });
}

chrome.runtime.onInstalled.addListener(() => { void syncScripts(); void refresh(); });
chrome.runtime.onStartup.addListener(() => { void syncScripts(); void refresh(); });
chrome.storage.onChanged.addListener((ch, area) => { if (area === 'sync' && ch.sites) void syncScripts(); });
/** Run Blend now on open tabs of sites the learner turned on, so the page changes without a reload. */
async function injectOpenTabs(origins) {
    const { sites = {} } = await chrome.storage.sync.get({ sites: {} });
    const tabs = await chrome.tabs.query({ url: origins }).catch(() => []);
    for (const t of tabs) {
        let host = '';
        try { host = new URL(t.url).hostname; } catch { continue; }
        if (!sites[host]) continue;
        await chrome.scripting.insertCSS({ target: { tabId: t.id }, files: ['content.css'] }).catch(() => {});
        await chrome.scripting.executeScript({ target: { tabId: t.id }, files: ['content.js'] }).catch(() => {});
    }
}
// Chrome closes the popup when it shows the permission dialog, so the popup cannot finish the job: the worker does.
chrome.permissions?.onAdded?.addListener(async (p) => { await syncScripts(); if (p.origins?.length) await injectOpenTabs(p.origins); });
chrome.permissions?.onRemoved?.addListener(syncScripts);
// Fallback when registerContentScripts is unavailable or broken (see syncScripts): inject when a turned-on site finishes loading.
chrome.tabs.onUpdated.addListener(async (tabId, info, tab) => {
    if (info.status !== 'complete' || !tab.url) return;
    const { injectFallback } = await chrome.storage.local.get({ injectFallback: false });
    if (!injectFallback) return;
    let host = '';
    try { const u = new URL(tab.url); if (!/^https?:$/.test(u.protocol)) return; host = u.hostname; } catch { return; }
    const { sites = {} } = await chrome.storage.sync.get({ sites: {} });
    if (!sites[host]) return;
    await chrome.scripting.insertCSS({ target: { tabId }, files: ['content.css'] }).catch(() => {});
    await chrome.scripting.executeScript({ target: { tabId }, files: ['content.js'] }).catch(() => {});
});
chrome.runtime.onMessage.addListener((msg) => {
    if (msg?.type === 'dial-refresh' || msg?.type === 'dial-tap') void refresh();
});
