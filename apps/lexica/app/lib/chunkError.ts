/**
 * A file of the app that does not load: usually a tab left open while a new version went out, or a
 * dropped connection. Rendering again asks for nothing new; only loading the page again helps.
 */
export function isChunkError(error: unknown): boolean {
    const e = error as { name?: string; message?: string } | null;
    return e?.name === 'ChunkLoadError' || /Loading (CSS )?chunk .+ failed|dynamically imported module|Importing a module script failed/i.test(e?.message ?? '');
}

const KEY = 'lexica-chunk-reload';
/** One automatic reload per this long, so a file that stays broken shows the error instead of looping. */
const AGAIN_MS = 60_000;

/**
 * Runs in <head>, before the app's files: one of them failing while the page opens leaves the skeleton up
 * for two minutes (webpack waits for a script that has already failed), with no error screen. Reload once
 * instead; if it fails again, say so with a button. Not after the page has loaded: a file fetched ahead must never reload a session in progress.
 */
export const CHUNK_BOOT = `(function(){
function help(){if(document.getElementById('lx-chunk'))return;var d=document.createElement('div');d.id='lx-chunk';d.setAttribute('role','alert');d.style.cssText='position:fixed;inset:0;z-index:999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:24px;text-align:center;background:#FBF6EA;color:#16150F;font:500 16px/1.5 system-ui,sans-serif';
var p=document.createElement('p');p.textContent='Chưa tải được một phần của app. Tiến trình học của bạn vẫn được giữ.';var b=document.createElement('button');b.textContent='Thử lại';b.style.cssText='height:48px;padding:0 24px;border-radius:14px;border:2px solid #16150F;background:#C6F432;color:#16150F;font-weight:800;font-size:16px';b.onclick=function(){location.reload()};d.appendChild(p);d.appendChild(b);document.documentElement.appendChild(d)}
addEventListener('error',function(e){var t=e.target;if(!t||t.tagName!=='SCRIPT'||document.readyState==='complete'||!/\\/_next\\/static\\//.test(t.src))return;
try{var n=Date.now();if(navigator.onLine===false||n-Number(sessionStorage.getItem('${KEY}')||0)<${AGAIN_MS})return help();sessionStorage.setItem('${KEY}',String(n));location.reload()}catch(x){help()}},true)})();`;

/** Whether to reload by itself now. Remembers it, so call it once per error. */
export function takeAutoReload(error: unknown, now = Date.now()): boolean {
    if (!isChunkError(error) || (typeof navigator !== 'undefined' && navigator.onLine === false)) return false;
    try {
        if (now - Number(sessionStorage.getItem(KEY) ?? 0) < AGAIN_MS) return false;
        sessionStorage.setItem(KEY, String(now));
        return true;
    } catch {
        return false; // cannot remember it: never risk a loop
    }
}
