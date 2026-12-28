const { chromium } = require('playwright');
const zlib = require('zlib');
(async () => {
  const b = await chromium.launch();
  for (const mode of ['no throttle', 'phone: CPU x4 + slow 4G']) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 800 }, deviceScaleFactor: 2, isMobile: true });
    const p = await ctx.newPage();
    const cdp = await ctx.newCDPSession(p);
    await cdp.send('Network.enable');
    if (mode !== 'no throttle') {
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 });
    }
    let js = 0, jsRaw = 0, all = 0; const files = [];
    p.on('response', async r => { try { const buf = await r.body(); const ct = r.headers()['content-type'] || ''; const enc = Number(r.headers()['content-length'] || 0) || zlib.gzipSync(buf).length; all += enc; if (/javascript/.test(ct)) { js += enc; jsRaw += buf.length; files.push([r.url().split('/').pop().slice(0, 40), enc]); } } catch {} });
    await p.addInitScript(() => {
      window.__m = { lcp: 0, fcp: 0, long: [] };
      new PerformanceObserver(l => { for (const e of l.getEntries()) window.__m.lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver(l => { for (const e of l.getEntries()) if (e.name === 'first-contentful-paint') window.__m.fcp = e.startTime; }).observe({ type: 'paint', buffered: true });
      new PerformanceObserver(l => { for (const e of l.getEntries()) window.__m.long.push(e.duration); }).observe({ type: 'longtask', buffered: true });
    });
    const t0 = Date.now();
    await p.goto('http://localhost:3120/', { waitUntil: 'networkidle', timeout: 120000 });
    await p.waitForTimeout(1500);
    const m = await p.evaluate(() => window.__m);
    const tbt = m.long.reduce((s, d) => s + Math.max(0, d - 50), 0);
    console.log(`\n== ${mode}`);
    console.log(`FCP ${Math.round(m.fcp)} ms, LCP ${Math.round(m.lcp)} ms, long tasks ${m.long.length}, TBT ~${Math.round(tbt)} ms, load ${Date.now() - t0} ms`);
    console.log(`JS (compressed) ${(js / 1024).toFixed(0)} KB, JS (raw) ${(jsRaw / 1024).toFixed(0)} KB, all ${(all / 1024).toFixed(0)} KB, ${files.length} JS files`);
    if (mode === 'no throttle') console.log('biggest JS:', files.sort((a, b) => b[1] - a[1]).slice(0, 6).map(f => `${f[0]} ${(f[1] / 1024).toFixed(0)}KB`).join(' | '));
    console.log('visible:', (await p.locator('body').innerText()).slice(0, 80).replace(/\n/g, ' / '));
    await ctx.close();
  }
  await b.close();
})();
