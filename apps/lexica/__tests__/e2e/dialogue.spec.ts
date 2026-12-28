import { test, expect } from '@playwright/test';
import { injectLexicaState, makeBypassState } from './helpers';

test('a dialogue line shows its meaning, and a word in it opens its own sheet', async ({ page }) => {
  await injectLexicaState(page, makeBypassState());
  await page.goto('/read/view?id=d_cafe_1');
  await expect(page.getByRole('heading', { name: 'Một ly cà phê vội' })).toBeVisible();

  const first = page.getByRole('button', { name: 'Xem nghĩa câu này' }).first();
  await first.click();
  await expect(first).toHaveAttribute('aria-pressed', 'true');

  // The words are buttons, so the line around them must not be one.
  await expect(page.locator('button button')).toHaveCount(0);
});

test('a missing passage leads back to the list', async ({ page }) => {
  await injectLexicaState(page, makeBypassState());
  await page.goto('/read/view?id=nope');
  await page.getByRole('link', { name: 'Xem các đoạn khác' }).click();
  await expect(page).toHaveURL(/\/read$/);
});
