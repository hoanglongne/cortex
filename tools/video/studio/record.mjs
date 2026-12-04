#!/usr/bin/env node
/**
 * Record a flow in the real app (Playwright), for feature videos.
 *
 *   node record.mjs ../flows/thu-the-dau.ts [--url http://localhost:3001] [--out ../out]
 *
 * A flow is a short module (see ../flows/README.md):
 *   export const title = 'Thử thẻ đầu tiên';
 *   export const path = '/';
 *   export default async function ({ page, tap, step, pause }) { await tap('Lật thẻ', page.getByTestId('try-card')); }
 *
 * Output: <name>.mp4 (the phone screen) and <name>.flow.json (title, duration, steps with time and
 * tap point), which `lexvid.py demo` turns into a video. Frames come from Chrome's screencast, so the
 * picture is sharp and there is no mouse pointer; taps are drawn by the phone scene instead.
 * Use a test account or none: never real people's data.
 */
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const PHONE = { width: 390, height: 844 }; // CSS pixels, like a common phone
const SCALE = 2;

async function playwright() {
    // Global installs are found through require (NODE_PATH), not import
    try {
        return await import('playwright');
    } catch {
        try {
            return createRequire(import.meta.url)('playwright');
        } catch {
            throw new Error('Chưa có Playwright: npm i -g playwright && npx playwright install chromium');
        }
    }
}

export async function record({ flowPath, url = 'http://localhost:3001', out = 'out', headed = false }) {
    const flow = await import(pathToFileURL(resolve(flowPath)).href);
    const name = basename(flowPath).replace(/\.(m?[jt]s)$/, '');
    mkdirSync(out, { recursive: true });
    const { chromium } = await playwright();
    const browser = await chromium.launch({ headless: !headed });
    const context = await browser.newContext({ viewport: PHONE, deviceScaleFactor: SCALE, isMobile: true, hasTouch: true, locale: 'vi-VN', colorScheme: flow.colorScheme ?? 'light' });
    // Hide the dev-server badge (Next.js) and anything else a flow lists
    const hide = ['nextjs-portal', ...(flow.hide ?? [])].join(', ');
    await context.addInitScript(css => {
        const add = () => {
            const s = document.createElement('style');
            s.textContent = `${css} { display: none !important; }`;
            document.head.appendChild(s);
        };
        if (document.head) add();
        else document.addEventListener('DOMContentLoaded', add);
    }, hide);
    const page = await context.newPage();
    if (flow.setup) await flow.setup({ page, context });
    await page.goto(new URL(flow.path ?? '/', url).href, { waitUntil: 'networkidle' });
    if (flow.ready) await flow.ready({ page });
    await page.waitForTimeout(400);

    // Screencast: frames only arrive when the screen changes, each with its time
    const frames = [];
    const cdp = await context.newCDPSession(page);
    cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
        frames.push({ data, t: metadata.timestamp });
        cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
    });
    await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: PHONE.width * SCALE, maxHeight: PHONE.height * SCALE, everyNthFrame: 1 });
    const t0 = Date.now() / 1000;
    const steps = [];
    const now = () => Date.now() / 1000 - t0;
    const pause = s => page.waitForTimeout(s * 1000);

    /** Mark a moment: a label, and where on the screen (a locator) to point at. */
    async function step(label, target, opts = {}) {
        let x, y;
        if (target) {
            await target.scrollIntoViewIfNeeded().catch(() => {});
            const b = await target.boundingBox();
            if (b) [x, y] = [(b.x + b.width / 2) / PHONE.width, (b.y + b.height / 2) / PHONE.height];
        }
        steps.push({ at: +now().toFixed(3), label, ...(x !== undefined ? { x: +x.toFixed(4), y: +y.toFixed(4) } : {}), ...(opts.zoom ? { zoom: opts.zoom } : {}) });
    }
    /** Point at something, wait so the viewer sees it, tap it, let the screen settle. */
    async function tap(label, target, opts = {}) {
        await step(label, target, opts);
        await pause(opts.before ?? 0.9);
        await target.click();
        await pause(opts.after ?? 1.0);
    }

    try {
        await flow.default({ page, step, tap, pause });
        await pause(1.2);
    } finally {
        await cdp.send('Page.stopScreencast').catch(() => {});
        await browser.close();
    }
    if (frames.length === 0) throw new Error('Không quay được khung hình nào.');

    // Frames + their times → mp4 at 30 fps
    const dir = mkdtempSync(join(tmpdir(), 'flow-'));
    const start = frames[0].t;
    const end = start + now() + 0.0;
    let list = '';
    frames.forEach((f, i) => {
        const file = join(dir, `${String(i).padStart(5, '0')}.jpg`);
        writeFileSync(file, Buffer.from(f.data, 'base64'));
        const next = i + 1 < frames.length ? frames[i + 1].t : Math.max(end, f.t + 0.5);
        list += `file '${file}'\nduration ${Math.max(0.001, next - f.t).toFixed(4)}\n`;
    });
    list += `file '${join(dir, `${String(frames.length - 1).padStart(5, '0')}.jpg`)}'\n`;
    writeFileSync(join(dir, 'list.txt'), list);
    const mp4 = join(out, `${name}.mp4`);
    const ff = spawnSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', join(dir, 'list.txt'), '-vf', 'fps=30,scale=trunc(iw/2)*2:trunc(ih/2)*2,format=yuv420p', '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-movflags', '+faststart', mp4], { encoding: 'utf8' });
    if (ff.status !== 0) throw new Error(`ffmpeg: ${ff.stderr}`);
    // The recording starts at the first frame, slightly after t0
    const shift = start - t0;
    const duration = +(end - start).toFixed(3);
    const info = {
        format: 'lexica-flow/1',
        title: flow.title ?? name,
        video: `${name}.mp4`,
        duration,
        width: PHONE.width,
        height: PHONE.height,
        steps: steps.map(s => ({ ...s, at: +Math.max(0, s.at - shift).toFixed(3) })),
    };
    writeFileSync(join(out, `${name}.flow.json`), JSON.stringify(info, null, 1));
    return { mp4, json: join(out, `${name}.flow.json`), frames: frames.length, duration, steps: steps.length };
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname)) {
    const args = process.argv.slice(2);
    const opt = n => {
        const i = args.indexOf(n);
        if (i < 0) return undefined;
        return args.splice(i, 2)[1];
    };
    const url = opt('--url');
    const out = opt('--out');
    const headed = args.includes('--headed') && args.splice(args.indexOf('--headed'), 1);
    if (!args[0]) {
        console.error('Cách dùng: node record.mjs ../flows/<tên>.ts [--url http://localhost:3001] [--out thư-mục]');
        process.exit(2);
    }
    record({ flowPath: args[0], url, out, headed: !!headed })
        .then(r => console.log(`✓ ${r.mp4} (${r.duration.toFixed(1)} giây, ${r.frames} khung, ${r.steps} bước)\n✓ ${r.json}`))
        .catch(e => {
            console.error(`✗ ${e.message.split('\n').slice(0, 8).join('\n')}`);
            process.exit(1);
        });
}
