/** Screens with nothing in them yet say what will be there and where to go next. */
import { expect, test } from '@playwright/test';
import { injectLexicaState, makeBypassState } from './helpers';

const PATH = { branch: 'talk', pace: 10, level: 'beginner', startDate: '2026-01-01', seen: [] };

test('Thống kê chưa có dữ liệu: hai huy hiệu đầu và bốn bước', async ({ page }) => {
  await injectLexicaState(page, makeBypassState());
  await page.goto('/stats');
  await expect(page.getByTestId('first-badges').getByRole('listitem')).toHaveCount(2);
  await expect(page.getByTestId('step-numbers')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Học vài từ' })).toBeVisible();
});

test('mốc chưa tới: đếm ngày còn lại', async ({ page }) => {
  await injectLexicaState(page, makeBypassState({ path: PATH, daysDone: ['2026-01-01', '2026-01-02', '2026-01-03'] }));
  await page.goto('/path/checkpoint?day=7');
  await expect(page.getByRole('heading', { name: 'Còn 4 ngày' })).toBeVisible();
  await expect(page.getByRole('img', { name: 'Đã học 3/7 ngày' })).toBeVisible();
});

test('lộ trình ngày đầu: thanh Từ đã Nhớ trống', async ({ page }) => {
  await injectLexicaState(page, makeBypassState({ path: PATH }));
  await page.goto('/path');
  await expect(page.getByRole('progressbar', { name: 'So với mục tiêu tới hôm nay' })).toHaveAttribute('aria-valuenow', '0');
});
