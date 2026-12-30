/**
 * Feature tiers (app/lib/tiers.ts, docs/LEXICA_DECK_AND_TIERS_PLAN.md part B):
 * the phone's bar has 3 tabs at F0 and adds Luyện at F1 (Tôi has Bạn học from F1 and Album from F2); Tôi lets
 * the learner open everything early; a new tier gets one quiet note on Home.
 */
import { test, expect, type Page } from '@playwright/test';
import { injectLexicaState, makeBypassState } from './helpers';

const days = (n: number) => Array.from({ length: n }, (_, i) => new Date(Date.now() - (i + 1) * 864e5).toISOString().slice(0, 10));
const tabs = (page: Page) => page.getByTestId('app-nav').getByRole('link');

test.describe('Feature tiers', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
  });

  test('F0: three tabs, then everything once opened from Tôi', async ({ page }) => {
    await injectLexicaState(page, makeBypassState({ tierUnlocked: 0, tierSeen: -1 }));
    await page.goto('/');
    await expect(page.getByTestId('today-card')).toBeVisible({ timeout: 10_000 });
    await expect(tabs(page)).toHaveText(['Hôm nay', 'Từ của tôi', 'Tôi']);
    await expect(page.getByTestId('tier-note')).toHaveCount(0);

    await page.getByTestId('app-nav').getByRole('link', { name: 'Tôi', exact: true }).click();
    await page.waitForURL('**/me');
    await expect(page.getByText('Lộ trình 30 ngày')).toHaveCount(0);
    await expect(page.getByTestId('tier-more')).toContainText('Luyện mở sau 3 ngày học nữa');
    await page.getByTestId('tier-unlock').click();
    await expect(tabs(page)).toHaveText(['Hôm nay', 'Luyện', 'Từ của tôi', 'Tôi']);
    await expect(page.getByText('Lộ trình 30 ngày')).toBeVisible();
    await expect(page.getByRole('link', { name: /^Album/ })).toBeVisible();
    await expect(page.getByTestId('tier-more')).toHaveCount(0);
  });

  test('F1 after 3 days: Luyện appears, with one note on Home', async ({ page }) => {
    await injectLexicaState(page, makeBypassState({ tierUnlocked: 0, tierSeen: 0, daysDone: days(3) }));
    await page.goto('/');
    await expect(tabs(page)).toHaveText(['Hôm nay', 'Luyện', 'Từ của tôi', 'Tôi'], { timeout: 10_000 });
    const note = page.getByTestId('tier-note');
    await expect(note).toContainText('Đã mở Luyện');
    await expect(page.getByTestId('buddy-home')).toBeVisible();
    await note.getByRole('button', { name: 'Đóng' }).click();
    await expect(note).toHaveCount(0);
    // Remembered (a reload here would inject the test state again)
    const seen = await page.evaluate(() => JSON.parse(localStorage.getItem('lexica-storage') ?? '{}').state?.tierSeen);
    expect(seen).toBe(1);
  });

  test('F2 after 7 days: Album in Tôi, no note for a learner who already had them', async ({ page }) => {
    await injectLexicaState(page, makeBypassState({ tierUnlocked: 0, tierSeen: -1, daysDone: days(7) }));
    await page.goto('/');
    await expect(tabs(page)).toHaveText(['Hôm nay', 'Luyện', 'Từ của tôi', 'Tôi'], { timeout: 10_000 });
    await expect(page.getByTestId('tier-note')).toHaveCount(0);
    await page.goto('/me');
    await expect(page.getByRole('link', { name: /^Album/ })).toBeVisible({ timeout: 10_000 });
    await expect(page.getByRole('link', { name: /^Bạn học/ })).toBeVisible();
  });

  test('a direct link to an F2 page still opens at F0', async ({ page }) => {
    await injectLexicaState(page, makeBypassState({ tierUnlocked: 0, tierSeen: -1 }));
    await page.goto('/learned?view=album');
    await expect(page.locator('main, body').first()).not.toContainText('404');
    await expect(page).toHaveURL(/view=album/);
  });
});
