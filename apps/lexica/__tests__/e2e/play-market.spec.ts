/**
 * Chợ Đêm from the Chơi page (#220): the stall block, a whole night played with the
 * right answers, what the end screen opens, and leaving another game half way.
 */
import { expect, test, type Page } from '@playwright/test';
import { TALK_CARDS } from '../../app/data/talkCards';
import { TALK_NOTES } from '../../app/data/talkNotes';
import { injectLexicaState, makeBypassState } from './helpers';

const CARDS = TALK_CARDS.filter((c) => TALK_NOTES[c.id]).slice(0, 60);
const KNOWN = CARDS.map((c) => c.id);
const now = Date.now();
const DAY = 86_400_000;
const learned = {
  learnedWords: KNOWN,
  // Half of them close to being forgotten
  cardProgress: Object.fromEntries(KNOWN.map((id, i) => [id, { cardId: id, state: 'sprout', lastReviewedAt: now - (i % 2 ? 4 : 1) * DAY, nextReviewAt: now + (i % 2 ? 0 : 4) * DAY, reviewCount: 2, wrongCount: 0 }])),
};
const shot = async (page: Page, name: string) => {
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${name}.png`, fullPage: true });
};
const memory = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('lexica-market') ?? 'null'));
const store = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('lexica-storage') ?? 'null')?.state);
const byText = (t: string) => CARDS.find((c) => c.word.trim() === t.trim() || c.translationHint === t.trim())!;

/** One move of a night, always right. False once the night is over. */
async function move(page: Page): Promise<boolean> {
  const over = page.getByTestId('game-over');
  const offer = page.getByTestId('market-offer-0');
  const order = page.getByTestId('market-order');
  await expect(over.or(offer).or(order).first()).toBeVisible();
  if (await over.isVisible()) return false;
  if (await offer.isVisible()) {
    await shot(page, 'market-shop');
    await offer.click();
    await expect(offer).toBeHidden();
    return true;
  }
  const proof = page.getByTestId('market-proof');
  const cards = page.locator('[data-testid^="market-card-"]');
  const sell = page.getByTestId('market-sell');
  const before = await page.locator('body').innerText();
  if ((await order.getAttribute('data-kind')) === 'quiz') {
    await page.getByTestId('market-quiz-0').click();
  } else {
    // Try the cards on hand until one fits what was asked
    for (let i = 0; !(await sell.isEnabled()) && i < (await cards.count()); i++) {
      await cards.nth(i).click();
      if (!(await sell.isEnabled())) await cards.nth(i).click();
    }
    if (!(await sell.isEnabled())) {
      await page.getByTestId('market-pass').click();
      return true;
    }
    await sell.click();
    await expect(proof).toBeVisible();
    const typed = page.getByTestId('market-type');
    if (await typed.isVisible()) {
      await typed.fill(byText(await proof.locator('p').nth(1).innerText()).word);
      await page.getByTestId('market-type-ok').click();
    } else {
      const card = byText(await proof.locator('p').nth(1).innerText());
      await proof.getByRole('button', { name: card.translationHint, exact: true }).click();
    }
    await expect(proof).toBeHidden();
  }
  await expect.poll(() => page.locator('body').innerText()).not.toBe(before);
  return true;
}

test.describe('Chơi', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('một đêm trọn vẹn: sạp lớn thêm, khách quen nhớ, đêm sau có luật mới', async ({ page }) => {
    test.setTimeout(120_000);
    // The same customers every run: the simple player above loses the first session on an unlucky night, and then no fame is earned
    await page.addInitScript((seed) => {
      let x = seed;
      Math.random = () => {
        x = (x * 16807) % 2147483647;
        return (x - 1) / 2147483646;
      };
    }, Number(process.env.MARKET_SEED ?? 7));
    await injectLexicaState(page, makeBypassState(learned));
    await page.goto('/play');
    await expect(page.getByTestId('game-tile-market')).toContainText('luật mở dần');
    // Short phrases can be typed in the rain, so Giao tiếp learners are not shut out
    await expect(page.getByTestId('game-tile-rain')).toHaveAttribute('aria-disabled', 'false');
    await shot(page, 'play');
    await page.getByTestId('game-tile-market').click();
    await expect(page.getByTestId('market-stall')).toContainText('Gánh hàng rong');
    await expect(page.getByTestId('market-open-daily')).toHaveCount(0);
    await shot(page, 'market-intro');
    await page.getByTestId('market-open').click();
    await expect(page.getByTestId('market-order')).toBeVisible();
    await shot(page, 'market-serve');
    for (let i = 0; i < 60 && (await move(page)); i++);
    await expect(page.getByTestId('game-over')).toBeVisible();
    await expect(page.getByTestId('market-next-rule')).toContainText('Khách mua hai món');
    await shot(page, 'market-over');
    const mem = await memory(page);
    expect(mem.nights).toBe(1);
    expect(mem.fame).toBeGreaterThan(0);
    await page.getByRole('button', { name: 'Đêm mới' }).click();
    await expect(page.getByTestId('market-new-rule')).toContainText('Khách mua hai món');
    await shot(page, 'market-intro-2');
  });

  test('rời ván Gõ giữa chừng vẫn giữ từ đã trả lời', async ({ page }) => {
    await injectLexicaState(page, makeBypassState(learned));
    await page.goto('/play/game?g=spell');
    const meaning = await page.getByTestId('spell-mask').locator('xpath=preceding-sibling::p').innerText();
    const card = byText(meaning);
    await page.getByLabel('Gõ từ tiếng Anh').fill(card.word);
    await page.getByRole('button', { name: 'Kiểm tra' }).click();
    await expect(page.getByText('Từ 2/8')).toBeVisible();
    await page.getByLabel('Về trang chơi').click();
    await expect(page.getByTestId('game-goal')).toContainText('1/20 từ');
    await expect.poll(async () => (await store(page))?.cardProgress?.[card.id]?.reviewCount).toBe(3);
  });
});
