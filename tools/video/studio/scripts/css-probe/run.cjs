// Draw the probe grid with Chromium (reference) and with @remotion/web-renderer, save both PNGs in out/.
// Run: node scripts/css-probe/build.mjs && NODE_PATH=$(npm root -g) node scripts/css-probe/run.cjs
const { chromium } = require('playwright');
const fs = require('fs'),
    http = require('http'),
    path = require('path');
const root = __dirname;
const srv = http
    .createServer((q, r) => {
        const f = path.join(root, decodeURIComponent(q.url.split('?')[0]));
        if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) {
            r.statusCode = 404;
            return r.end();
        }
        r.setHeader('content-type', { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.woff2': 'font/woff2' }[path.extname(f)] || 'application/octet-stream');
        fs.createReadStream(f).pipe(r);
    })
    .listen(4571);
(async () => {
    const b = await chromium.launch();
    const p = await b.newPage({ viewport: { width: 1800, height: 2400 } });
    const logs = [];
    p.on('console', m => logs.push(m.type() + ': ' + m.text()));
    p.on('pageerror', e => logs.push('pageerror ' + e.message));
    await p.goto('http://localhost:4571/index.html');
    await p.waitForFunction(() => window.ready, null, { timeout: 30000 });
    const g = await p.evaluate(() => {
        window.m.mountReference(document.getElementById('ref'));
        return window.m.geometry;
    });
    await p.waitForTimeout(1500);
    await p.screenshot({ path: path.join(root, 'out/ref.png'), clip: { x: 0, y: 0, width: g.width, height: g.height } });
    const ids = await p.evaluate(() => window.m.cellIds);
    const results = {};
    for (let i = 0; i < ids.length; i++) {
        const res = await p.evaluate(i => window.m.renderCellWeb(i), i);
        results[ids[i]] = res.error ? { error: res.error } : { ok: true };
        if (res.png) fs.writeFileSync(path.join(root, `out/web-${i}.png`), Buffer.from(res.png, 'base64'));
    }
    fs.writeFileSync(path.join(root, 'out/results.json'), JSON.stringify(results, null, 2));
    fs.writeFileSync(path.join(root, 'out/geometry.json'), JSON.stringify({ ...g, ids: await p.evaluate(() => window.m.cellIds) }));
    console.log(
        logs
            .filter(l => !/usage event|ERR_TUNNEL/.test(l))
            .slice(0, 10)
            .join('\n') || 'no console problems',
    );
    await b.close();
    srv.close();
})().catch(e => {
    console.error(e);
    process.exit(1);
});
