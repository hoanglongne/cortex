/**
 * A wrong answer in review: the panel with the right one opens, and on a short
 * phone its sticky button never covers the meaning.
 */
import { test, expect } from '@playwright/test';
import { injectLexicaState, makeBypassState } from './helpers';

test('review: a wrong answer shows the meaning above the button, then moves on', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    const now = Date.now();
    const ids = Array.from({ length: 6 }, (_, i) => `v00${i + 1}`);
    await injectLexicaState(page, makeBypassState({
        learnedWords: ids,
        cardProgress: Object.fromEntries(ids.map((cardId) => [cardId, {
            cardId, state: 'sprout', lastReviewedAt: now - 864e5, nextReviewAt: now - 36e5, reviewCount: 2, wrongCount: 0,
        }])),
    }));
    await page.goto('/review');
    await expect(page.getByTestId('review-prompt')).toBeVisible();

    const reveal = page.getByTestId('review-reveal');
    // Options are shuffled, so a pick can be right; a few questions always give a wrong one.
    for (let i = 0; i < ids.length && !(await reveal.isVisible()); i++) {
        const input = page.getByPlaceholder(/Gõ từ tiếng Anh|…$/);
        const before = await page.getByTestId('review-prompt').innerText();
        if (await input.isVisible()) {
            await input.fill('zzz');
            await input.press('Enter');
        } else {
            await page.locator('.space-y-2 > button').first().click();
        }
        await expect.poll(async () => (await reveal.isVisible()) || (await page.getByTestId('review-prompt').innerText().catch(() => before)) !== before).toBe(true);
    }
    await expect(reveal).toBeVisible();
    await page.waitForTimeout(400);
    const meaning = await page.getByTestId('review-meaning').boundingBox();
    const button = await reveal.getByRole('button', { name: /Tiếp tục/ }).boundingBox();
    expect(meaning!.y + meaning!.height).toBeLessThanOrEqual(button!.y);
    await reveal.getByRole('button', { name: /Tiếp tục/ }).click();
    await expect(reveal).toBeHidden();
});
