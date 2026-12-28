/**
 * E2E Test: Core Learning Flow (docs/LEXICA_DIRECTION.md)
 *
 * Kịch bản: người dùng đã có lộ trình, mở trang chủ và bấm "Bắt đầu hôm nay".
 *  1. Trang chủ: thẻ Hôm nay (4 chặng), 4 con số, Luyện thêm
 *  2. Phiên Hôm nay chạy Học → Đọc → Nói rồi tới màn kết phiên
 *  3. "Học thêm từ mới" mở bộ thẻ ngay trên trang chủ
 *  4. Chưa có lộ trình → /path/setup chọn nhánh và nhịp
 *
 * Swipe bằng phím ArrowLeft/ArrowRight (ổn định hơn kéo Framer Motion).
 */

import { test, expect } from '@playwright/test';
import { injectLexicaState, makeBypassState } from './helpers';

test.describe('Core Learning Flow — Hôm nay', () => {
  test('trang chủ: thẻ Hôm nay và 4 con số', async ({ page }) => {
    await injectLexicaState(page, makeBypassState());
    await page.goto('/');
    await page.waitForURL('/', { timeout: 10_000 });

    const card = page.getByTestId('today-card');
    await expect(card).toBeVisible({ timeout: 8_000 });
    for (const stage of ['Ôn', 'Học', 'Đọc', 'Nói']) await expect(card.getByText(stage, { exact: true })).toBeVisible();
    await expect(page.getByTestId('today-start')).toBeVisible();
    await expect(page.getByTestId('step-numbers')).toBeVisible();
  });

  // A learner who knows none of the words: "Chưa nhớ" on every one. Each word shows its meaning and is
  // asked again a few cards later; the day never ends in an empty stage or a row of zeros.
  test('phiên Hôm nay, bấm Chưa nhớ hết: Học → Đọc → Nói → kết phiên', async ({ page }) => {
    test.setTimeout(75_000);
    await injectLexicaState(page, makeBypassState({ dailyGoal: 5, path: { branch: 'cert', pace: 5, level: 'beginner', startDate: '2026-01-01', seen: [] } }));
    // The new-word deck is drawn at random; a seeded Math.random draws the same
    // deck every run, so the run does not change from one try to the next.
    await page.addInitScript(() => {
      let s = 0x2f6e2b1;
      Math.random = () => {
        s = (Math.imul(s ^ (s >>> 15), 1 | s) + 0x6d2b79f5) | 0;
        return ((s ^ (s >>> 14)) >>> 0) / 4294967296;
      };
    });
    // The API writes the reading around the words just learned.
    const asked: string[] = [];
    await page.route('**/v1/lexica/reading', async (route) => {
      const body = route.request().postDataJSON() as { words: { word: string }[] };
      const words = body.words.map((w) => w.word);
      asked.push(...words);
      const text = `Today I learned some new words: ${words.join(', ')}. ` + 'I used each of them in a sentence at work and it felt good. '.repeat(10);
      await route.fulfill({
        json: { id: 'r_test', title: 'Bài đọc của bạn', text, translation: 'Hôm nay tôi học vài từ mới. '.repeat(12), questions: [] },
      });
    });
    await page.goto('/');
    await page.getByTestId('today-start').click();
    await page.waitForURL('**/today', { timeout: 10_000 });

    // Không có từ đến hạn: chặng Ôn bị bỏ qua, vào thẳng Học.
    await expect(page.getByTestId('stage-bar')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Chưa nhớ' })).toBeVisible({ timeout: 8_000 });
    await page.getByRole('button', { name: 'Chưa nhớ' }).click();
    await expect(page.getByTestId('seen-next')).toBeVisible();
    // ArrowLeft shows the meaning, then puts the word back; 1 picks an answer when the word is asked.
    for (let i = 0; i < 60 && !(await page.getByTestId('learn-recap').isVisible()); i++) {
      await page.keyboard.press(i % 2 ? '1' : 'ArrowLeft');
      await page.waitForTimeout(450);
    }
    await expect(page.getByTestId('learn-recap')).toBeVisible({ timeout: 8_000 });
    await expect(page.getByText(/^(\+0|0\/5|×0)$/)).toHaveCount(0);
    await page.getByRole('button', { name: /Tiếp tục/ }).first().click();

    // Read: a ready-made passage that holds at least two of the new words, or one the API writes
    // around them. Since the deck grew past the passages' words (common words such as task, project are in
    // many passages), either can happen for a given draw; both must show the words. A build without
    // the API (NEXT_PUBLIC_CORTEX_API_URL) skips Đọc when no ready-made passage has today's words.
    const speak = page.getByText(/^Từ 1\/\d$/);
    await expect(page.getByTestId('passage-text').or(speak)).toBeVisible({ timeout: 8_000 });
    if (await page.getByTestId('passage-text').isVisible()) {
      if (asked.length > 0) {
        expect(asked.length).toBeGreaterThanOrEqual(2);
        await expect(page.getByTestId('passage-text')).toContainText(asked[0], { ignoreCase: true });
      } else {
        await expect(page.getByText('Từ mới', { exact: true })).toBeVisible();
      }
      await page.getByRole('button', { name: /Đọc xong/ }).click();
      await page.getByTestId('stage-next').click();
    } else {
      expect(asked).toHaveLength(0); // the API was there: Đọc should have asked it for a passage
    }

    // Nói: luôn có từ để nói (từ vừa gặp cũng được), bỏ qua từng bước được.
    await expect(speak).toBeVisible({ timeout: 8_000 });
    const next = page.getByTestId('stage-next');
    for (let i = 0; i < 12 && !(await next.isVisible()); i++) {
      await page.getByRole('button', { name: /^Bỏ qua/ }).first().click();
      await page.waitForTimeout(250);
    }
    await next.click();

    await expect(page.getByTestId('today-recap')).toBeVisible({ timeout: 8_000 });
    await page.getByRole('link', { name: 'Về trang chủ' }).click();
    await expect(page.getByTestId('today-card').getByText('Xong hôm nay')).toBeVisible({ timeout: 8_000 });
  });

  test('phiên quẹt tự do (/?swipe=1, mở từ Drop ở Luyện): swipe ra thẻ mới', async ({ page }) => {
    await injectLexicaState(page, makeBypassState());
    await page.goto('/?swipe=1');

    const deck = page.locator('[data-tour-id="swipe-deck"]');
    await expect(deck).toBeVisible({ timeout: 8_000 });
    const first = await deck.textContent();
    await page.keyboard.press('ArrowLeft');
    await page.waitForTimeout(700);
    expect(await deck.textContent()).not.toBe(first);
  });

  test('chưa có lộ trình → chọn nhánh và nhịp rồi vào phiên đầu tiên', async ({ page }) => {
    await injectLexicaState(page, makeBypassState({ path: null }));
    await page.goto('/');
    await page.waitForURL('**/path/setup', { timeout: 10_000 });

    await page.getByRole('button', { name: /Giao tiếp/ }).click();
    await page.getByRole('button', { name: /15/ }).click();
    // Giao tiếp has enough new phrases for 15 a day over 30 days, so no "runs out" note (launchFixes.test.ts covers a branch that does).
    await expect(page.getByTestId('path-promise')).toContainText('450 từ');
    await expect(page.getByTestId('pace-short')).toHaveCount(0);
    await page.getByTestId('path-start').click();

    await page.waitForURL('**/today', { timeout: 10_000 });
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('lexica-storage') ?? '{}').state?.path);
    expect(saved).toMatchObject({ branch: 'talk', pace: 15 });
  });
});
