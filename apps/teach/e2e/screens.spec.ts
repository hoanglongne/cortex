import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import path from 'node:path';
import { CLASS_ID, KID_NEW_ID, signInAndFake } from './fake';

/**
 * A picture of each main screen (for a person to look at: e2e/shots) and an accessibility check
 * with axe. The fake Supabase gives a teacher, a class and three students (e2e/fake.ts).
 */
const SCREENS = [
    ['hom-nay', '/'],
    ['lop-cua-toi', '/classes'],
    ['lop-tong-quan', `/classes/${CLASS_ID}`],
    ['lop-hoc-vien', `/classes/${CLASS_ID}?tab=students`],
    ['lop-buoi-hoc', `/classes/${CLASS_ID}?tab=lessons`],
    ['lop-bai-giao', `/classes/${CLASS_ID}?tab=assignments`],
    ['hoc-vien-giu-cho', `/classes/${CLASS_ID}/students/${KID_NEW_ID}`],
    ['tat-ca-hoc-vien', '/students'],
    ['bao-cao', '/reports'],
    ['chao-mung', '/?welcome=1'],
] as const;

const SHOTS = process.env.SHOT_DIR ?? path.join(__dirname, 'shots');

test.beforeEach(async ({ page }) => {
    await signInAndFake(page);
});

for (const [name, url] of SCREENS) {
    test(`${name}: shows and passes axe`, async ({ page }, info) => {
        await page.goto(url);
        await expect(page.locator('h1').first()).toBeVisible({ timeout: 15_000 });
        await page.waitForTimeout(600);
        // The error screen has a heading too: it must not pass for the page
        await expect(page.getByText('Trang này gặp lỗi')).toHaveCount(0);
        await page.screenshot({ path: path.join(SHOTS, `${info.project.name}-${name}.png`), fullPage: true });
        const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
        const bad = r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
        expect(bad.map((v) => `${v.id} (${v.nodes.length}): ${v.help} · ${v.nodes[0]?.html.slice(0, 160)}`)).toEqual([]);
    });
}
