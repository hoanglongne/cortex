/**
 * Home does one job (docs/LEXICA_HOME_FOCUS.md): start today's session. On a laptop screen the
 * button is on the first screen, only one secondary card shows, nothing in the header repeats
 * what the page says, and the places to go are four.
 */
import { test, expect } from '@playwright/test';
import { injectLexicaState, makeBypassState } from './helpers';

const day = (n: number) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);

test.describe('Home focus (desktop)', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    // Everything that can ask for attention is switched on: the first-week list, a tier note, the test offer
    await injectLexicaState(
      page,
      makeBypassState({ tierUnlocked: 0, tierSeen: 1, daysDone: [day(1), day(2), day(3), day(4)], currentStreak: 4 } as never),
    );
    await page.goto('/');
    await expect(page.getByTestId('today-card')).toBeVisible({ timeout: 10_000 });
  });

  test('the main button is on the first screen', async ({ page }) => {
    const box = await page.getByTestId('today-start').boundingBox();
    expect(box).not.toBeNull();
    expect(box!.y + box!.height).toBeLessThanOrEqual(720);
  });

  test('only one secondary card shows', async ({ page }) => {
    const shown = await page.getByTestId('home-extra').evaluate((el) => [...el.children].filter((c) => (c as HTMLElement).offsetParent !== null).length);
    expect(shown).toBeLessThanOrEqual(1);
  });

  test('the header has the places to go and no repeated day, streak or level', async ({ page }) => {
    const header = page.locator('header').first();
    await expect(header.getByRole('link')).toHaveCount(4); // Ôn tập, Luyện (4 days studied = tier 1), Từ của tôi, Tôi
    await expect(header).not.toContainText('Ngày ');
    await expect(header).not.toContainText('Trung cấp');
    await expect(page.getByLabel('Hướng dẫn')).toHaveCount(0);
  });

  test('the four numbers are one line, not four tiles', async ({ page }) => {
    const box = await page.getByTestId('step-numbers').boundingBox();
    expect(box!.height).toBeLessThan(60);
  });
});
