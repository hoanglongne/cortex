import { defineConfig, devices } from '@playwright/test';

/**
 * Screenshots and accessibility checks for Teach (issue #177). Supabase is faked in the browser
 * (e2e/fake.ts), so no account or project is needed:
 *
 *   NEXT_PUBLIC_SUPABASE_URL=https://fake.supabase.test NEXT_PUBLIC_SUPABASE_ANON_KEY=x NEXT_PUBLIC_LEXICA_URL=https://lexica.test npx next build
 *   NEXT_PUBLIC_SUPABASE_URL=https://fake.supabase.test NEXT_PUBLIC_SUPABASE_ANON_KEY=x npx next start --port 3010
 *   NEXT_PUBLIC_LEXICA_URL=https://lexica.test pnpm e2e
 *
 * Screenshots go to e2e/shots (not committed), or to $SHOT_DIR.
 */
export default defineConfig({
    testDir: './e2e',
    testMatch: '**/*.spec.ts',
    fullyParallel: false,
    workers: 1,
    reporter: [['list']],
    use: {
        baseURL: process.env.TEACH_URL ?? 'http://localhost:3010',
        // The sandbox's own Chromium when asked for one (PLAYWRIGHT_CHROMIUM)
        launchOptions: process.env.PLAYWRIGHT_CHROMIUM ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM } : {},
    },
    projects: [
        { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } } },
        { name: 'phone', use: { ...devices['Pixel 5'] } },
    ],
});
