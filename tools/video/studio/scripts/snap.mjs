#!/usr/bin/env node
/**
 * Take frames of a spec so a change can be checked by eye, before and after.
 *
 *   node scripts/snap.mjs --spec spec.json --times 1,4.5,9 --out dir [--web] [--assets dir] [--size 9:16]
 *
 * Without --web: Remotion's Chromium renderer (what GitHub Actions and the preview show).
 * With --web: @remotion/web-renderer in a browser (what "Dựng trên máy này" shows). It needs the bundle
 * (npm run build:web) and Playwright (NODE_PATH=$(npm root -g)). Writes one PNG per time and sheet.png,
 * all frames side by side.
 */
import { createReadStream, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { render } from '../render.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const arg = (name, fallback) => {
    const i = args.indexOf(`--${name}`);
    return i >= 0 ? args[i + 1] : fallback;
};
const specPath = arg('spec');
if (!specPath) {
    console.error('Cần --spec <file.json>. Xem đầu file này để biết cách dùng.');
    process.exit(1);
}
const out = resolve(arg('out', 'snap-out'));
const times = arg('times', '1,5,10').split(',').map(Number);
const web = args.includes('--web');
const spec = JSON.parse(readFileSync(specPath, 'utf8'));
if (arg('size')) spec.size = arg('size');
delete spec.audio; // frames do not need sound, and the audio file may not be here
mkdirSync(out, { recursive: true });
const name = t => join(out, `t${String(t).replace('.', '_')}.png`);

if (!web) {
    for (const t of times) {
        await render({ spec, out: name(t), assets: resolve(arg('assets', dirname(resolve(specPath)))), still: t, quiet: true, scale: 0.5 });
        console.log('✓', name(t));
    }
}

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const bundle = resolve(here, '../../../../apps/dashboard/public/lexvid-web');
const mime = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.woff2': 'font/woff2', '.png': 'image/png' };
const server = createServer((q, r) => {
    const url = decodeURIComponent(q.url.split('?')[0]);
    if (url === '/index.html') {
        r.setHeader('content-type', 'text/html');
        return r.end('<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="/lexvid-web/lexvid.css"><body style="margin:0"><script type="module">import * as m from "/lexvid-web/lexvid.js"; window.m = m; window.ready = true;</script>');
    }
    const f = url.startsWith('/lexvid-web/') ? join(bundle, url.slice('/lexvid-web/'.length)) : url.startsWith('/sheet/') ? join(out, url.slice('/sheet/'.length)) : '';
    if (!f || !existsSync(f) || statSync(f).isDirectory()) {
        r.statusCode = 404;
        return r.end();
    }
    r.setHeader('content-type', mime[extname(f)] ?? 'application/octet-stream');
    createReadStream(f).pipe(r);
}).listen(0);
const port = server.address().port;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1600, height: 1200 } });
await page.goto(`http://localhost:${port}/index.html`);
await page.waitForFunction(() => window.ready, null, { timeout: 30000 });
if (web) {
    for (const t of times) {
        const b64 = await page.evaluate(
            async ([s, at]) => {
                const blob = await window.m.renderFrame(s, at);
                const buf = new Uint8Array(await blob.arrayBuffer());
                let str = '';
                for (const x of buf) str += String.fromCharCode(x);
                return btoa(str);
            },
            [spec, t],
        );
        writeFileSync(name(t), Buffer.from(b64, 'base64'));
        console.log('✓ web', name(t));
    }
}
// Sheet: all frames side by side, drawn by the browser (no image library needed)
const names = times.map(t => name(t).split('/').pop());
await page.setContent(`<body style="margin:0;background:#888;display:flex;gap:8px;padding:8px">${names.map(n => `<figure style="margin:0"><img src="http://localhost:${port}/sheet/${n}" style="height:700px;display:block"><figcaption style="color:#fff;font:14px sans-serif">${n}</figcaption></figure>`).join('')}</body>`);
await page.waitForTimeout(500);
await page.screenshot({ path: join(out, 'sheet.png'), fullPage: true });
console.log('✓ sheet', join(out, 'sheet.png'));
await browser.close();
server.close();
