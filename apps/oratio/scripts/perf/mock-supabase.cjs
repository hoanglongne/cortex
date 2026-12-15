const http = require('http');
const user = { id: '11111111-1111-1111-1111-111111111111', aud: 'authenticated', role: 'authenticated', email: 'a@b.c', app_metadata: {}, user_metadata: { username: 'tester' }, created_at: '2026-01-01T00:00:00Z' };
const profile = { id: user.id, username: 'tester', avatar_url: null, level: 'intermediate', target_band: 6.5, total_calls: 12, total_minutes: 90, streak: 4, xp: 340, onboarded: true,current_band: 5.5, native_language: 'vi', country: 'VN', total_sessions: 12, current_streak: 4, longest_streak: 9, last_practice_date: '2026-12-14', created_at: '2026-01-01T00:00:00Z', updated_at: '2026-01-01T00:00:00Z' };
const log = [];
http.createServer((req, res) => {
  log.push(req.method + ' ' + req.url.split('?')[0]);
  const h = { 'content-type': 'application/json', 'access-control-allow-origin': req.headers.origin || '*', 'access-control-allow-credentials': 'true', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
  if (req.method === 'OPTIONS') { res.writeHead(204, h); return res.end(); }
  const u = req.url;
  if (u.startsWith('/__log')) { res.writeHead(200, h); return res.end(JSON.stringify([...new Set(log)])); }
  if (u.startsWith('/auth/v1/user')) { res.writeHead(200, h); return res.end(JSON.stringify(user)); }
  if (u.startsWith('/rest/v1/profiles')) { const single = /object/.test(req.headers.accept || ''); res.writeHead(200, h); return res.end(JSON.stringify(single ? profile : [profile])); }
  if (u.startsWith('/rest/v1/rpc')) { res.writeHead(200, h); return res.end('{}'); }
  const single = /object/.test(req.headers.accept || '');
  if (single) { res.writeHead(406, h); return res.end(JSON.stringify({ code: 'PGRST116', message: 'none' })); }
  res.writeHead(200, h); res.end('[]');
}).listen(54321, () => console.log('mock up'));
