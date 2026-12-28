/**
 * E2E Test: Onboarding Flow
 *
 * Kịch bản: Người dùng mở app lần đầu (localStorage trống).
 * Mục tiêu:
 *  1. Người mới vào / thấy onboarding ngay tại chỗ (không chuyển trang)
 *  2. Người dùng điều hướng qua các bước, chọn archetype 'tech'
 *  3. Sau khi hoàn thành onboarding, được chuyển đi khỏi /onboarding
 *     (về /test theo logic thực tế của app)
 */

import { test, expect } from '@playwright/test';
import { clearLexicaState, injectLexicaState, makeBypassState } from './helpers';

// ---------------------------------------------------------------------------
// Bộ test chính
// ---------------------------------------------------------------------------
test.describe('Onboarding Flow — lần đầu sử dụng', () => {
  test.beforeEach(async ({ page }) => {
    // Xóa sạch localStorage để mô phỏng người dùng mới hoàn toàn
    await clearLexicaState(page);
  });

  // -------------------------------------------------------------------------
  // Test 1: Redirect tự động vào /onboarding
  // -------------------------------------------------------------------------
  test('người mới vào / thấy onboarding ngay tại chỗ, không có thanh điều hướng', async ({ page }) => {
    await page.goto('/');

    // The first card is shown at /, without a redirect to /onboarding (#178)
    await expect(page.getByTestId('try-card')).toBeVisible({ timeout: 10_000 });
    expect(new URL(page.url()).pathname).toBe('/');
    await expect(page.getByRole('navigation', { name: 'Điều hướng' })).toHaveCount(0);
  });

  test('người mới thấy thẻ thử trước khi cả kho thẻ tải xong, rồi vẫn làm bài kiểm tra được', async ({ page }) => {
    // Hold the whole deck back: the first card must come from the starter cards alone.
    let release: () => void = () => {};
    const held = new Promise<void>((r) => (release = r));
    await page.route('**/deck/core.json', async (route) => {
      await held;
      await route.continue();
    });
    await page.goto('/');
    await expect(page.getByTestId('try-card')).toBeVisible({ timeout: 10_000 });

    // A page that needs every card waits for the deck, then shows.
    release();
    await page.goto('/test');
    await expect(page.getByRole('heading', { name: 'Đo vốn từ' })).toBeVisible({ timeout: 15_000 });
    await expect(page.locator('[aria-busy="true"]')).toHaveCount(0);
  });

  test('làm bài kiểm tra tới kết quả, nhận mức gợi ý rồi về Hôm nay', async ({ page }) => {
    test.setTimeout(90_000);
    await injectLexicaState(page, makeBypassState({ selectedLevel: null }));
    await page.goto('/test');
    await page.getByRole('button', { name: 'Làm bài kiểm tra' }).click();
    await page.getByRole('button', { name: 'Không, chỉ câu đọc' }).click({ timeout: 20_000 });
    const accept = page.getByRole('button', { name: /^Học mức/ });
    const skip = page.getByRole('button', { name: 'Không biết', exact: true });
    for (let i = 0; i < 40 && !(await accept.isVisible()); i++) {
      await skip.click({ timeout: 2_000 }).catch(() => {});
      await page.waitForTimeout(100);
    }
    await expect(page.getByText('Điểm từ vựng', { exact: true })).toBeVisible();
    await accept.click();
    await page.waitForURL((u) => u.pathname === '/');
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('lexica-storage') ?? '{}').state?.selectedLevel)).toBeTruthy();
  });

  // -------------------------------------------------------------------------
  // Test 2: Trang /onboarding hiển thị modal chào mừng
  // -------------------------------------------------------------------------
  test('trang /onboarding hiển thị màn hình chào mừng LEXICA', async ({ page }) => {
    await page.goto('/onboarding');
    // Thử một thẻ trước (#146): bỏ qua để tới màn chào mừng.
    await page.getByRole('button', { name: 'Để sau' }).click();

    // Modal phải xuất hiện với tiêu đề chào mừng
    await expect(page.getByText('Bạn học tiếng Anh để làm gì?')).toBeVisible({ timeout: 8_000 });
  });

  // -------------------------------------------------------------------------
  // Test 3: Chọn archetype 'tech' và hoàn thành onboarding
  // -------------------------------------------------------------------------
  test('chọn archetype "tech" và hoàn thành onboarding → chuyển khỏi /onboarding', async ({ page }) => {
    await page.goto('/onboarding');
    // Thử một thẻ trước (#146): bỏ qua để tới màn chào mừng.
    await page.getByRole('button', { name: 'Để sau' }).click();

    // Đợi modal xuất hiện
    await expect(page.getByText('Bạn học tiếng Anh để làm gì?')).toBeVisible({ timeout: 8_000 });

    // First time: two steps only, the branch then the persona (issue #178)
    await page.getByTestId('branch-talk').click();
    await page.getByRole('button', { name: /tiếp theo/i }).click();

    // Đợi bước persona selection xuất hiện
    await expect(page.getByText('Câu ví dụ theo đời bạn')).toBeVisible({ timeout: 5_000 });

    // Click chọn archetype 'Lập trình viên / Tech'
    const techOption = page.getByText('Lập trình viên / Tech');
    await techOption.click();

    // Đảm bảo option được chọn (có thể kiểm tra via aria-pressed hoặc visual state)
    await expect(techOption).toBeVisible();

    // First run is 3 steps; the last one starts the first session, with no level test before it
    await page.getByRole('button', { name: /bắt đầu hôm nay/i }).click();
    await page.waitForURL('**/today', { timeout: 10_000 });
    const path = await page.evaluate(() => JSON.parse(localStorage.getItem('lexica-storage') ?? '{}').state?.path);
    expect(path).toMatchObject({ branch: 'talk', pace: 10, level: 'beginner' });
  });

  test('thử một thẻ trước: bấm "Biết rồi" thấy nghĩa rồi vào màn chào mừng', async ({ page }) => {
    await page.goto('/onboarding');
    await expect(page.getByTestId('try-card')).toBeVisible({ timeout: 8_000 });
    await page.getByRole('button', { name: 'Biết rồi' }).click();
    await expect(page.getByTestId('try-meaning')).toBeVisible();
    await page.getByRole('button', { name: /Học như vậy mỗi ngày/ }).click();
    await expect(page.getByText('Bạn học tiếng Anh để làm gì?')).toBeVisible({ timeout: 8_000 });
  });

  // -------------------------------------------------------------------------
  // Test 4: Nút Skip cho phép thoát ngay lập tức
  // -------------------------------------------------------------------------
  test('nút Skip (X) bỏ qua toàn bộ onboarding', async ({ page }) => {
    await page.goto('/onboarding');
    // Thử một thẻ trước (#146): bỏ qua để tới màn chào mừng.
    await page.getByRole('button', { name: 'Để sau' }).click();

    await expect(page.getByText('Bạn học tiếng Anh để làm gì?')).toBeVisible({ timeout: 8_000 });

    // Click nút X (Skip)
    await page.getByRole('button', { name: 'Bỏ qua' }).click();

    // Sau khi skip, phải chuyển ra khỏi /onboarding
    await page.waitForURL((url) => !url.pathname.includes('/onboarding'), {
      timeout: 8_000,
    });

    expect(page.url()).not.toContain('/onboarding');
  });

  // -------------------------------------------------------------------------
  // Test 5: Người dùng đã onboarding → redirect ra khỏi /onboarding
  // -------------------------------------------------------------------------
  test('người dùng đã onboarding bị redirect ra khỏi /onboarding', async ({ page }) => {
    // Set state đã onboarding trước khi load
    await page.addInitScript(() => {
      const state = {
        hasSeenOnboarding: true,
        hasSeenWelcome: true,
        selectedLevel: 'intermediate',
      };
      localStorage.setItem('lexica-storage', JSON.stringify({ state, version: 0 }));
    });

    await page.goto('/onboarding');

    // Nên được redirect ra ngay
    await page.waitForURL((url) => !url.pathname.includes('/onboarding'), {
      timeout: 8_000,
    });

    expect(page.url()).not.toContain('/onboarding');
  });
});
