/**
 * A day may open with new words: the review is then offered after them, short, and may wait
 * until tomorrow. Also the Nghe page, where the listening exercises live.
 */
import { test, expect } from '@playwright/test';
import { injectLexicaState, makeBypassState } from './helpers';

const DAY = 864e5;
const ids = ['g001', 'g008', 'g011', 'g013', 'g014', 'g017', 'g018', 'g019'];
const now = Date.now();
const date = (n: number) => new Date(now - n * DAY).toISOString().slice(0, 10);

function learner(more: object = {}) {
  return makeBypassState({
    path: { branch: 'talk', pace: 5, level: 'intermediate', startDate: date(9), seen: [] },
    selectedLevel: 'intermediate',
    daysDone: [date(1), date(2), date(3), date(4)],
    learnedWords: ids,
    cardProgress: Object.fromEntries(ids.map((id) => [id, { cardId: id, elo: 1000, state: 'sprout', lastReviewedAt: now - 4 * DAY, nextReviewAt: now - DAY, interval: 3, repetitions: 2, easeFactor: 2.5, correctCount: 2, wrongCount: 0, incorrectCount: 0 }])),
    journeys: Object.fromEntries(ids.map((id) => [id, { understoodAt: now - 6 * DAY, recalls: [] }])),
    ...more,
  } as never);
}

test.describe('Học từ mới trước', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
  });

  test('Home offers it, and the session opens with Học', async ({ page }) => {
    await injectLexicaState(page, learner());
    await page.goto('/');
    await page.getByTestId('today-swap').click();
    await expect(page.getByTestId('stage-bar').getByRole('listitem')).toHaveText(['Học', 'Ôn', 'Nghe', 'Đọc', 'Nói'], { timeout: 10_000 });
    await expect(page.locator('[aria-current="step"]')).toContainText('Học');
  });

  test('after the words, five are offered for review and may wait', async ({ page }) => {
    const today = await page.evaluate(() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; });
    await injectLexicaState(page, learner({ todayLog: { date: today, done: ['learn'], first: 'learn', start: { hieu: 8, nho: 0, gap: 0, dung: 0 } } }));
    await page.goto('/today');
    const offer = page.getByTestId('review-offer');
    await expect(offer).toContainText('5 từ sắp quên', { timeout: 10_000 });
    await page.getByTestId('review-offer-later').click();
    await expect(offer).toHaveCount(0);
    await expect(page.locator('[aria-current="step"]')).toContainText('Nghe');
  });
});

test('Nghe has its own page, and its games lead back to it', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await injectLexicaState(page, learner());
  await page.goto('/practice');
  await page.getByRole('link', { name: /^Nghe/ }).click();
  await expect(page.getByTestId('listen-next')).toBeVisible({ timeout: 10_000 });
  await page.getByTestId('listen-dictate').click();
  await page.getByRole('link', { name: 'Về trang nghe' }).click();
  await expect(page).toHaveURL(/\/listen$/);
});
