/**
 * Blend in the app's own browser tab (issue #222). Facebook and Threads cannot be changed
 * from outside, so the app opens them in a web view it controls and injects the Blend script
 * (public/blend-webview.js, built by `node extension/build.mjs --webview`). Taps made there
 * come back as messages and are applied like extension taps (DialTapBridge).
 *
 * Pure helpers here (tested); `openBlendSite` is the only part that needs the packaged app.
 */
import type { DialIntensity } from './prefs';
import { parseDialEvents, TAPS_EVENT, TAPS_KEY, type DialEvent } from './bridge';

export interface BlendSite { id: 'threads' | 'facebook'; name: string; url: string }
export const BLEND_SITES: BlendSite[] = [
    { id: 'threads', name: 'Threads', url: 'https://www.threads.com/' },
    // The mobile site: lighter, and full page loads (the script is injected again on each).
    { id: 'facebook', name: 'Facebook', url: 'https://m.facebook.com/' },
];

/** What the page script needs from the learner: the same shape the extension keeps. */
export interface BlendState { due: Record<string, number>; known: Record<string, number>; learned: number; branch: 'cert' | 'talk' }

const CARD = /^[vg]\d{3,4}$/;

/** The review schedule and known words, read from the app's saved store (as extension/src/bridge.js does). */
export function blendState(store: { cardProgress?: unknown; dialKnown?: unknown; path?: { branch?: unknown } | null } | null | undefined): BlendState {
    const due: Record<string, number> = {};
    const known: Record<string, number> = {};
    const progress = store?.cardProgress;
    if (progress && typeof progress === 'object') {
        for (const [id, p] of Object.entries(progress as Record<string, unknown>)) {
            const next = (p as { nextReviewAt?: unknown } | null)?.nextReviewAt;
            if (CARD.test(id) && typeof next === 'number') due[id] = next;
        }
    }
    const marked = store?.dialKnown;
    if (marked && typeof marked === 'object') {
        for (const [id, t] of Object.entries(marked as Record<string, unknown>)) if (CARD.test(id) && typeof t === 'number') known[id] = t;
    }
    return { due, known, learned: Object.keys(due).length, branch: store?.path?.branch === 'talk' ? 'talk' : 'cert' };
}

/** The line that goes before the Blend script: hands it the learner's words. */
export function blendPreamble(state: BlendState, intensity?: DialIntensity): string {
    return `window.__LEXICA_BLEND__ = ${JSON.stringify({ lexica: { ...state, syncedAt: Date.now(), via: 'app' }, intensity })};\n`;
}

/**
 * Wraps the injected script so the learner (and we, while this is a trial) can see whether it ran:
 * a small note at the top for a few seconds, or the error it died with. Injected before the page has a body, it waits for one.
 */
export function blendBadge(script: string, learned: number): string {
    return `(function(){if(window.__lexicaBlendOn)return;window.__lexicaBlendOn=1;function run(){function note(t,bad){try{var d=document.createElement('div');d.textContent=t;d.style.cssText='position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:2147483647;padding:6px 12px;border-radius:999px;font:12px sans-serif;color:#fff;background:'+(bad?'#b3261e':'#1b7f4b');document.documentElement.appendChild(d);setTimeout(function(){d.remove()},5000)}catch(e){}}
try{
${script}
setTimeout(function(){note(window.__lexicaBlendBlocked?'Blend nghỉ ở trang này':'Blend bật · ${learned} từ đang học')},300);try{window.mobileApp.postMessage({detail:{type:'lexica-blend-ready'}})}catch(e){}}catch(e){note('Blend lỗi: '+(e&&e.message||e),true)}}
if(document.body)run();else document.addEventListener('DOMContentLoaded',run,{once:true});})();`;
}

/** Events sent by the page script; only well-formed ones get through (same checks as the extension's). */
export function eventsFromPage(detail: unknown, now = Date.now()): DialEvent[] {
    const events = (detail as { type?: unknown; events?: unknown } | null)?.type === 'lexica-blend' ? (detail as { events?: unknown }).events : null;
    return Array.isArray(events) ? parseDialEvents(JSON.stringify(events), now) : [];
}

/** Hands events to DialTapBridge, which applies them to the learner's store. */
export function deliverEvents(events: DialEvent[]) {
    if (!events.length) return;
    try {
        const prev = JSON.parse(localStorage.getItem(TAPS_KEY) || '[]') as unknown;
        localStorage.setItem(TAPS_KEY, JSON.stringify([...(Array.isArray(prev) ? prev : []), ...events].slice(-1000)));
        window.dispatchEvent(new Event(TAPS_EVENT));
    } catch { /* storage blocked: the taps are lost, the words still show */ }
}

/** True inside the packaged iOS/Android app. */
export async function inNativeApp(): Promise<boolean> {
    const { Capacitor } = await import('@capacitor/core');
    return Capacitor.isNativePlatform();
}

/** Opens a site in the app's browser tab with Blend running. Resolves when the tab is open. */
export async function openBlendSite(site: BlendSite, state: BlendState, intensity?: DialIntensity): Promise<void> {
    const [{ InAppBrowser, ToolBarType }, res] = await Promise.all([import('@capgo/inappbrowser'), fetch('/blend-webview.js')]);
    if (!res.ok) throw new Error('blend script missing');
    const script = blendBadge(blendPreamble(state, intensity) + (await res.text()), state.learned);
    // The plugin names the tab; the first event from it tells us which one is ours, so a second visit in the same
    // app run is not served by (or confused with) the first one.
    let tab: string | undefined;
    const mine = (e: { id?: string }) => {
        if (!tab && e.id) tab = e.id;
        return !tab || !e.id || e.id === tab;
    };
    // Running the script twice on one page is harmless (it guards itself), so inject on every sign the page is ready and
    // again a little later: an event the plugin does not send for a reused or slow tab must not leave the tab without Blend.
    const inject = () => void InAppBrowser.executeScript(tab ? { code: script, id: tab } : { code: script }).catch(() => {});
    const timers = [1500, 4000, 9000].map((ms) => setTimeout(inject, ms));
    const handles = [
        // Every page load (Facebook reloads for each page; Threads changes pages without reloading, the script watches the page itself).
        await InAppBrowser.addListener('browserPageLoaded', (e) => { if (mine(e)) inject(); }),
        // Threads changes pages without reloading; if the first injection met a page that was then replaced, this one runs.
        await InAppBrowser.addListener('urlChangeEvent', (e) => { if (mine(e)) inject(); }),
        await InAppBrowser.addListener('messageFromWebview', (e) => {
            if (!mine(e as { id?: string })) return;
            // The script is running: the late retries are not needed any more.
            if ((e.detail as { type?: unknown } | null)?.type === 'lexica-blend-ready') timers.forEach(clearTimeout);
            else deliverEvents(eventsFromPage(e.detail));
        }),
    ];
    const closed = await InAppBrowser.addListener('closeEvent', (e) => {
        if (!mine(e as { id?: string })) return;
        timers.forEach(clearTimeout);
        [...handles, closed].forEach((h) => void h.remove());
    });
    const opened = await InAppBrowser.openWebView({ url: site.url, title: site.name, toolbarType: ToolBarType.NAVIGATION, preventDeeplink: true });
    if (opened?.id) tab = opened.id; // surer than the first event, which may come from a pop-up
}
