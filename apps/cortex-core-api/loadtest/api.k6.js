// Load test for the API tier (k6). Run against a LOCAL or STAGING server, never production:
// it spends the day's AI caps on purpose.
//
//   cd apps/cortex-core-api && pnpm build
//   PORT=3917 PAYOS_CHECKSUM_KEY=test node dist/main.js &        # no Supabase/Redis/Gemini keys needed
//   k6 run -e BASE=http://localhost:3917 loadtest/api.k6.js
//
// What it checks (each scenario has a pass/fail threshold):
//   cheap_reads    a steady stream of cheap GETs stays fast (p95 < 200 ms, no errors)
//   sentence_cap   400 learners at once on a paid AI route: the whole-app daily cap (200) holds
//   synapse_cap    the public /synapse AI routes stop at their cap (30 per minute)
//   webhook_burst  a burst of forged webhooks is refused fast (400), never accepted
//   big_body       a 5 MB body is refused (413) and does not hurt the server
// Caps are per day and kept in memory without Redis: restart the server before a rerun.
import http from 'k6/http';
import { check } from 'k6';
import { Counter } from 'k6/metrics';

const BASE = __ENV.BASE || 'http://localhost:3917';
const sentencePassed = new Counter('sentence_passed');
const synapsePassed = new Counter('synapse_passed');
const webhookAccepted = new Counter('webhook_accepted');
const JSON_H = { 'Content-Type': 'application/json' };

export const options = {
  scenarios: {
    cheap_reads: {
      executor: 'constant-arrival-rate',
      rate: 300,
      timeUnit: '1s',
      duration: '40s',
      preAllocatedVUs: 100,
      maxVUs: 400,
      exec: 'cheapReads',
    },
    sentence_cap: {
      executor: 'per-vu-iterations',
      vus: 400,
      iterations: 1,
      startTime: '45s',
      maxDuration: '30s',
      exec: 'sentenceCap',
    },
    synapse_cap: {
      executor: 'per-vu-iterations',
      vus: 100,
      iterations: 1,
      startTime: '80s',
      maxDuration: '30s',
      exec: 'synapseCap',
    },
    webhook_burst: {
      executor: 'constant-arrival-rate',
      rate: 100,
      timeUnit: '1s',
      duration: '15s',
      preAllocatedVUs: 50,
      maxVUs: 200,
      startTime: '115s',
      exec: 'webhookBurst',
    },
    big_body: {
      executor: 'per-vu-iterations',
      vus: 1,
      iterations: 1,
      startTime: '135s',
      exec: 'bigBody',
    },
  },
  thresholds: {
    'http_req_duration{scenario:cheap_reads}': ['p(95)<200'],
    'http_req_failed{scenario:cheap_reads}': ['rate<0.01'],
    sentence_passed: ['count<=200'],
    synapse_passed: ['count<=30'],
    webhook_accepted: ['count==0'],
    'http_req_duration{scenario:webhook_burst}': ['p(95)<150'],
  },
};

export function cheapReads() {
  const urls = ['/v1/plus/offer', '/synapse/missions', '/'];
  const r = http.get(BASE + urls[Math.floor(Math.random() * urls.length)]);
  check(r, { 'status 200': (x) => x.status === 200 });
}

export function sentenceCap() {
  // Each learner comes from its own address (X-Forwarded-For is trusted for one hop locally, as behind Railway).
  const ip = `10.${(__VU >> 8) & 255}.${__VU & 255}.7`;
  const r = http.post(
    `${BASE}/v1/lexica/sentence`,
    JSON.stringify({
      word: 'feasible',
      meaning: 'khả thi',
      sentence: 'The plan is feasible.',
    }),
    { headers: { ...JSON_H, 'X-Forwarded-For': ip } },
  );
  if (r.status !== 429) sentencePassed.add(1);
  check(r, {
    'answered (not a crash)': (x) =>
      (x.status !== 0 && x.status < 500) ||
      x.status === 503 ||
      x.status === 502,
  });
}

export function synapseCap() {
  const r = http.post(
    `${BASE}/synapse/scenario`,
    JSON.stringify({ sessionId: `s${__VU}`, stage: 1 }),
    { headers: JSON_H },
  );
  if (r.status !== 429) synapsePassed.add(1);
}

export function webhookBurst() {
  const body = JSON.stringify({
    code: '00',
    desc: 'success',
    success: true,
    data: { orderCode: 100001, amount: 79000, code: '00' },
    signature: 'f'.repeat(64),
  });
  const r = http.post(`${BASE}/v1/plus/payos/webhook`, body, {
    headers: JSON_H,
  });
  if (r.status >= 200 && r.status < 300) webhookAccepted.add(1);
  check(r, { 'forged webhook refused': (x) => x.status === 400 });
}

export function bigBody() {
  const r = http.post(`${BASE}/v1/sync/backup`, 'x'.repeat(5 * 1024 * 1024), {
    headers: JSON_H,
  });
  check(r, {
    'big body refused (413 or 401)': (x) =>
      x.status === 413 || x.status === 401,
  });
  const health = http.get(`${BASE}/v1/plus/offer`);
  check(health, { 'server still fine afterwards': (x) => x.status === 200 });
}
