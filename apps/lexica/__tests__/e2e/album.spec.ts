import { expect, test } from '@playwright/test';
import { injectLexicaState, makeBypassState } from './helpers';

/** Bộ sưu tập: covers by topic, pages inside, and a card that opens. */
test('open an album, turn a page, come back', async ({ page }) => {
  await injectLexicaState(page, makeBypassState());
  await page.goto('/learned?view=album');
  await page.getByTestId('album-work').click();
  const pages = page.getByTestId('album-pages');
  await expect(pages.getByRole('heading', { name: 'Công sở' })).toBeVisible();
  const second = pages.getByRole('tab', { name: 'Trang 2' });
  await second.click();
  await expect(second).toHaveAttribute('aria-selected', 'true');
  await expect(pages).toContainText('từ là đủ bộ');
  await pages.getByRole('button', { name: 'Các bộ khác' }).click();
  await expect(page.getByTestId('album-next')).toBeVisible();
});

test('the reset dialog in settings can be closed without losing anything', async ({ page }) => {
  await injectLexicaState(page, makeBypassState());
  await page.goto('/settings');
  await page.getByRole('button', { name: 'Xoá toàn bộ tiến trình' }).click();
  await page.getByRole('button', { name: 'Giữ lại' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  const path = await page.evaluate(() => JSON.parse(localStorage.getItem('lexica-storage') ?? '{}').state?.path);
  expect(path).toBeTruthy();
});
