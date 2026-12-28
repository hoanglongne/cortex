/**
 * Calls the live Cortex API and Lexica the way a browser does, and keeps one
 * GitHub issue open while something is down (.github/workflows/api-watch.yml).
 * The API was down for two weeks in December without anyone knowing (#340).
 *
 *   node scripts/api-watch.mjs --dry        only report, touch no issue
 *   node scripts/api-watch.mjs --dry --ai   also ask the AI once
 *
 * The issue is public: it holds status codes and names of parts, never the
 * text of an error.
 */
const API = (process.env.API_URL || 'https://cortexapi-production-964a.up.railway.app').replace(/\/$/, '');
const APP = (process.env.APP_URL || 'https://lexica.cortexlearn.app').replace(/\/$/, '');
const TRIES = 4;
const GAP_MS = Number(process.env.GAP_MS ?? 40_000); // four tries take two minutes: longer than a deploy
const dry = process.argv.includes('--dry');

const KINDS = {
  api: {
    title: '🔴 API hoặc Lexica đang hỏng trên bản thật',
    hint: 'Xem Railway → dịch vụ `@cortex/api` → Deployments → log của lần chạy mới nhất. Nếu nó sập khi khởi động, bấm **Redeploy** bản chạy tốt gần nhất.',
  },
  ai: {
    title: '🟠 AI của Lexica không trả lời trên bản thật',
    hint: 'API vẫn chạy nhưng chữa câu bằng AI hỏng; bài đọc riêng thường hỏng theo. Xem log của `@cortex/api` trên Railway và hạn mức của khoá Gemini.',
  },
};

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** Status and body, or why there was no answer. Never throws. */
async function call(url, init = {}, ms = 20_000) {
  try {
    const res = await fetch(url, { ...init, signal: AbortSignal.timeout(ms) });
    return { status: res.status, cors: res.headers.get('access-control-allow-origin'), body: await res.text() };
  } catch (e) {
    return { status: 0, why: e.name === 'TimeoutError' ? `không trả lời sau ${ms / 1000} giây` : 'không kết nối được' };
  }
}
const say = (r) => r.why ?? `trả mã ${r.status}`;
const parse = (text) => {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

/** Each check returns the list of problems; empty means fine, null means "cannot tell". */
const checks = {
  async api() {
    const [health, app] = await Promise.all([call(`${API}/health`, { headers: { Origin: APP } }), call(`${APP}/`)]);
    const bad = [];
    if (health.status !== 200) {
      const parts = Object.entries(parse(health.body)?.dependencies ?? {})
        .filter(([, d]) => d?.status === 'down')
        .map(([name]) => name);
      bad.push(`API \`/health\` ${say(health)}${parts.length ? ` (hỏng: ${parts.join(', ')})` : ''}`);
    } else if (health.cors !== APP && health.cors !== '*') {
      bad.push('API không cho trang Lexica gọi (thiếu header CORS)');
    }
    if (app.status !== 200) bad.push(`Trang Lexica ${say(app)}`);
    return bad;
  },
  async ai() {
    const r = await call(
      `${API}/v1/lexica/sentence`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Origin: APP },
        body: JSON.stringify({ word: 'budget', meaning: 'ngân sách', sentence: 'We have a small budget this month.' }),
      },
      45_000,
    );
    if (r.status === 429) return null; // the day's limit: says nothing about the AI
    return r.status >= 200 && r.status < 300 && parse(r.body)?.note ? [] : [`Chữa câu bằng AI ${say(r)}`];
  },
};

/** Down only when every try fails, so a deploy or one slow answer raises nothing. */
async function run(kind) {
  let bad;
  for (let i = 0; i < TRIES; i++) {
    if (i) await wait(GAP_MS);
    bad = await checks[kind]();
    if (!bad?.length) return bad;
    console.log(`${kind}, try ${i + 1}: ${bad.join('; ')}`);
  }
  return bad;
}

async function gh(path, method = 'GET', body) {
  const res = await fetch(`${process.env.GITHUB_API_URL}/repos/${process.env.GITHUB_REPOSITORY}${path}`, {
    method,
    headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, Accept: 'application/vnd.github+json' },
    body: body && JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`GitHub ${method} ${path}: ${res.status}`);
  return res.json();
}

const now = new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
// Only this workflow's own issues: the repo is public and anyone can copy a title
const open = dry ? [] : await gh('/issues?state=open&creator=github-actions%5Bbot%5D&per_page=100');
const issueOf = (kind) => open.find((i) => i.title === KINDS[kind].title);

// The AI costs a little: once a day, by hand, and until it is back
const askAi = process.argv.includes('--ai') || Boolean(issueOf('ai'));

for (const kind of ['api', 'ai']) {
  if (kind === 'ai' && !askAi) continue;
  const bad = await run(kind);
  console.log(`${kind}: ${bad === null ? 'cannot tell' : bad.length ? 'DOWN' : 'ok'}`);
  if (!dry && bad) {
    const issue = issueOf(kind);
    if (bad.length && !issue) {
      const owner = process.env.GITHUB_REPOSITORY.split('/')[0];
      await gh('/issues', 'POST', {
        title: KINDS[kind].title,
        assignees: [owner],
        body: `Phát hiện lúc ${now} (giờ Việt Nam), sau ${TRIES} lần thử:\n\n${bad.map((b) => `- ${b}`).join('\n')}\n\n**Làm gì:** ${KINDS[kind].hint}\n\nIssue này tự đóng khi mọi thứ chạy lại. Đừng đổi tiêu đề.`,
      });
    } else if (!bad.length && issue) {
      await gh(`/issues/${issue.number}/comments`, 'POST', { body: `✅ Đã chạy lại lúc ${now} (giờ Việt Nam).` });
      await gh(`/issues/${issue.number}`, 'PATCH', { state: 'closed', state_reason: 'completed' });
    }
  }
  if (kind === 'api' && bad.length) break; // with the API down the AI is down too: one alarm is enough
}
