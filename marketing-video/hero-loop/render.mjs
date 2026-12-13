import { chromium } from '/Users/macos/Desktop/cortex/cortex-workspace/apps/lexica/node_modules/@playwright/test/index.mjs';
import fs from 'fs'; import path from 'path'; import url from 'url';
const dir = path.dirname(url.fileURLToPath(import.meta.url));
const mode = process.argv[2];           // stills | all
const FPS = 60, DUR = 12;
const b = await chromium.launch({ channel: 'chrome' });
const page = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
page.on('pageerror', e => console.log('PAGEERR', e.message));
await page.goto('file://' + dir + '/index.html');
await page.waitForFunction(() => window.__ready === true, null, { timeout: 15000 });
if (mode === 'stills') {
  const out = path.join(dir, 'build/stills'); fs.mkdirSync(out, { recursive: true });
  for (const t of process.argv.slice(3).map(Number)) {
    await page.evaluate(t => window.seek(t), t);
    await page.screenshot({ path: path.join(out, `t${String(t).replace('.', '_')}.png`) });
  }
} else {
  const out = path.join(dir, 'build/frames'); fs.mkdirSync(out, { recursive: true });
  const n = Math.round(FPS * DUR);
  const a = +process.argv[3] || 0, z = +process.argv[4] || n;
  for (let i = a; i < z; i++) {
    await page.evaluate(t => window.seek(t), i / FPS);
    await page.screenshot({ path: path.join(out, String(i + 1).padStart(5, '0') + '.png') });
    if (i % 120 === 0) fs.writeFileSync(path.join(dir, 'build/progress.txt'), `${i}/${n}`);
  }
  fs.writeFileSync(path.join(dir, 'build/progress.txt'), 'done');
}
await b.close();
