/**
 * Starts the built API the way the server does and waits for an answer.
 * Build and unit tests do not run the start-up code with real-looking
 * settings, so a crash there reached production once (issue #340).
 *
 *   pnpm --filter @cortex/api build && node apps/cortex-core-api/scripts/boot-check.mjs
 */
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const PORT = process.env.PORT ?? '3999';
const WAIT_MS = 30_000;
const main = fileURLToPath(new URL('../dist/main.js', import.meta.url));

const api = spawn(process.execPath, [main], {
  stdio: ['ignore', 'pipe', 'pipe'],
  env: {
    ...process.env,
    NODE_ENV: 'production',
    PORT,
    // Set, so every client is made; nothing listens there
    NEXT_PUBLIC_SUPABASE_URL: 'http://127.0.0.1:9',
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'boot-check',
    SUPABASE_SERVICE_ROLE_KEY: 'boot-check',
    GEMINI_API_KEY: 'boot-check',
    REDIS_URL: 'redis://127.0.0.1:9',
  },
});
let out = '';
api.stdout.on('data', (d) => (out += d));
api.stderr.on('data', (d) => (out += d));
let exited = null;
api.on('exit', (code, signal) => (exited = code ?? signal));

function finish(ok, why) {
  console.log(`${ok ? 'OK' : 'FAILED'} (Node ${process.version}): ${why}`);
  if (!ok) console.log(out.slice(-4000));
  api.kill('SIGKILL');
  process.exit(ok ? 0 : 1);
}

const start = Date.now();
while (Date.now() - start < WAIT_MS) {
  if (exited !== null) finish(false, `the API stopped at start (${exited})`);
  const res = await fetch(`http://127.0.0.1:${PORT}/`).catch(() => null);
  if (res?.ok) finish(true, `the API answered after ${Date.now() - start} ms`);
  await new Promise((r) => setTimeout(r, 300));
}
finish(false, `no answer after ${WAIT_MS / 1000} s`);
