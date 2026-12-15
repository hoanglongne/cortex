const { chromium } = require('playwright');
const b64u = s => Buffer.from(s).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const jwt = b64u(JSON.stringify({ alg: 'HS256', typ: 'JWT' })) + '.' + b64u(JSON.stringify({ sub: '11111111-1111-1111-1111-111111111111', aud: 'authenticated', role: 'authenticated', exp: 4102444800, email: 'a@b.c' })) + '.sig';
const user = { id: '11111111-1111-1111-1111-111111111111', aud: 'authenticated', role: 'authenticated', email: 'a@b.c', app_metadata: {}, user_metadata: { username: 'tester' }, created_at: '2026-01-01T00:00:00Z' };
const session = { access_token: jwt, refresh_token: 'r', expires_in: 3600, expires_at: 4102444800, token_type: 'bearer', user };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 800 }, deviceScaleFactor: 2, isMobile: true });
  await ctx.addCookies([{ name: 'sb-localhost-auth-token', value: 'base64-' + b64u(JSON.stringify(session)), domain: 'localhost', path: '/' }]);
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 100)));
  const cdp = await ctx.newCDPSession(p);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await p.addInitScript(() => { localStorage.setItem('oratio-onboarded','1'); window.__long = []; new PerformanceObserver(l => { for (const e of l.getEntries()) window.__long.push(Math.round(e.duration)); }).observe({ type: 'longtask', buffered: true }); });
  await p.goto('http://localhost:3120/', { waitUntil: 'networkidle' }); await p.waitForTimeout(2000);
  console.log('home text:', (await p.locator('body').innerText()).slice(0, 200).replace(/\n+/g, ' / '));
  console.log('long tasks on load:', await p.evaluate(() => window.__long));
  const nav = (await p.locator('nav button, nav a, footer button').allInnerTexts()).map(s => s.trim()).filter(Boolean);
  console.log('nav:', nav);
  await p.screenshot({ path: '/tmp/oratio-home.png' });
  for (const label of [...new Set(nav)]) {
    await p.evaluate(() => { window.__long.length = 0; });
    const t0 = Date.now();
    try { await p.locator('nav button:visible, nav a:visible, footer button:visible', { hasText: label }).first().click({ timeout: 4000 }); } catch (e) { console.log(label, 'click failed'); continue; }
    await p.waitForTimeout(1800);
    const long = await p.evaluate(() => window.__long.slice());
    console.log(label.replace(/\n/g, ' ').padEnd(14), 'long tasks:', JSON.stringify(long), 'worst', Math.max(0, ...long), 'ms');
  }
  console.log('errors:', errs.slice(0, 5));
  await b.close();
})();
