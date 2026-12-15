#!/usr/bin/env node
/**
 * How long the browser build takes per frame: the plain look against a busy one ("TikTok sôi động").
 *   node scripts/bench-web.mjs [--spec spec.json] [--frames 12]
 * Needs the browser bundle (npm run build:web) and Playwright (NODE_PATH=$(npm root -g) if it is installed globally).
 * Frames are spread over the video, so scenes of every kind are in the mix. Print the numbers in the pull request of a motion or decor change.
 */
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const bundle = resolve(here, '../../../../apps/dashboard/public/lexvid-web');
const args = process.argv.slice(2);
const arg = (k, d) => (args.includes(`--${k}`) ? args[args.indexOf(`--${k}`) + 1] : d);
const spec = JSON.parse(readFileSync(resolve(arg('spec', join(here, '../samples/cau-chem.json'))), 'utf8'));
delete spec.audio;
const frames = Number(arg('frames', 12));
const { chromium } = createRequire(import.meta.url)('playwright');
const mime = { '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.woff': 'font/woff' };

const server = createServer((q, r) => {
    const url = decodeURIComponent(q.url.split('?')[0]);
    if (url === '/index.html') {
        r.setHeader('content-type', 'text/html');
        return r.end('<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="/lexvid-web/lexvid.css"><script type="module">import * as m from "/lexvid-web/lexvid.js"; window.m = m; window.ready = true;</script>');
    }
    const f = join(bundle, url.replace('/lexvid-web/', ''));
    if (!url.startsWith('/lexvid-web/') || !existsSync(f) || statSync(f).isDirectory()) {
        r.statusCode = 404;
        return r.end();
    }
    r.setHeader('content-type', mime[extname(f)] ?? 'application/octet-stream');
    createReadStream(f).pipe(r);
}).listen(0);

const looks = {
    'Mặc định': {},
    'TikTok sôi động': { motion: 'vui', captionLook: 'vien-chu', decor: 'nhieu', transition: 'truot', drift: true, sceneStyle: 'dep', backdrop: 'cham' },
};
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
await page.goto(`http://localhost:${server.address().port}/index.html`);
await page.waitForFunction(() => window.ready, null, { timeout: 30000 });
for (const [name, extra] of Object.entries(looks)) {
    const s = { ...spec, ...extra };
    const times = Array.from({ length: frames }, (_, i) => ((i + 0.5) / frames) * s.duration);
    await page.evaluate(([sp, t]) => window.m.renderFrame(sp, t).then(() => 0), [s, times[0]]); // warm up: fonts, first mount
    const t0 = Date.now();
    for (const t of times) await page.evaluate(([sp, at]) => window.m.renderFrame(sp, at).then(() => 0), [s, t]);
    console.log(`${name.padEnd(18)} ${((Date.now() - t0) / frames).toFixed(0)} ms mỗi khung (${frames} khung)`);
}
await browser.close();
server.close();
