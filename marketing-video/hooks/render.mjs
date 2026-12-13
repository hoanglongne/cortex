// Usage: node render.mjs <hook 1|2|3> stills t1 t2 ...   |   node render.mjs <hook> all <from> <to>
// Frames -> build/h<N>/frames/%05d.png (60fps). Dùng Chrome/Chromium có sẵn của Playwright.
import { createRequire } from 'module';
import fs from 'fs'; import path from 'path'; import url from 'url';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const dir = path.dirname(url.fileURLToPath(import.meta.url));
const hook = process.argv[2], mode = process.argv[3], FPS = 60;
const b = await chromium.launch({ args: ['--no-sandbox'] });
const page = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
page.on('pageerror', e => console.log('PAGEERR', e.message));
await page.goto('file://' + dir + '/' + (process.env.PAGE||'index.html') + '?h=' + hook + (process.env.SLOW?'&slow='+process.env.SLOW:''));
await page.waitForFunction(() => window.__ready === true, null, { timeout: 15000 });
const total = await page.evaluate(() => window.TOTAL);
if (mode === 'total') console.log(total);
else if (mode === 'stills') {
  const out = path.join(dir, `build/h${hook}/stills`); fs.mkdirSync(out, { recursive: true });
  for (const t of process.argv.slice(4).map(Number)) {
    await page.evaluate(t => window.seek(t), t);
    await page.screenshot({ path: path.join(out, `t${String(t).replace('.', '_')}.png`) });
  }
} else {
  const out = path.join(dir, `build/h${hook}/frames`); fs.mkdirSync(out, { recursive: true });
  const n = Math.round(total * FPS); const a = +process.argv[4] || 0, z = Math.min(+process.argv[5] || n, n);
  for (let i = a; i < z; i++) {
    await page.evaluate(t => window.seek(t), i / FPS);
    await page.screenshot({ path: path.join(out, String(i + 1).padStart(5, '0') + '.png') });
  }
}
await b.close(); process.exit(0);
