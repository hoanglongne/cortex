/**
 * E2E: lời chào khi quay lại sau vài ngày nghỉ (.agents/churn-prevention-2026-11.md).
 */
import { test, expect } from '@playwright/test';
import { injectLexicaState, makeBypassState } from './helpers';

const daysAgo = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  const pad = (x: number) => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

test.describe('Chào mừng quay lại', () => {
  test('nghỉ 5 ngày: thấy lời chào, bấm × thì ẩn', async ({ page }) => {
    await injectLexicaState(page, makeBypassState({ lastActivityDate: daysAgo(5), daysDone: [daysAgo(6), daysAgo(5)] }));
    await page.goto('/');
    const card = page.getByTestId('welcome-back');
    await expect(card).toBeVisible({ timeout: 8_000 });
    await expect(card).toContainText('Chào mừng bạn quay lại');
    await page.getByRole('button', { name: 'Ẩn lời chào' }).click();
    await expect(card).toBeHidden();
  });

  test('vừa học hôm qua: không hiện', async ({ page }) => {
    await injectLexicaState(page, makeBypassState({ lastActivityDate: daysAgo(1), daysDone: [daysAgo(1)] }));
    await page.goto('/');
    await expect(page.getByTestId('today-card')).toBeVisible({ timeout: 8_000 });
    await expect(page.getByTestId('welcome-back')).toHaveCount(0);
  });
});
