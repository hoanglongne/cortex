/**
 * Every game of the Chơi page opens on its own coloured block and fits a narrow
 * phone; an answered question shows which one was right; a game without enough
 * words says so and offers a way out.
 */
import { expect, test } from '@playwright/test';
import { TALK_CARDS } from '../../app/data/talkCards';
import { VOCAB_DATABASE } from '../../app/data/vocabCards';
import { injectLexicaState, makeBypassState } from './helpers';

const now = Date.now();
const DAY = 86_400_000;
const learned = (ids: string[]) => ({
  learnedWords: ids,
  cardProgress: Object.fromEntries(ids.map((id) => [id, { cardId: id, state: 'sprout', lastReviewedAt: now - 3 * DAY, nextReviewAt: now + DAY, reviewCount: 2, wrongCount: 0 }])),
});
const MANY = learned([...TALK_CARDS.slice(100, 130), ...VOCAB_DATABASE.slice(0, 60)].map((c) => c.id));
const ASKING = ['blitz', 'detective', 'liar', 'listen', 'cloze', 'upgrade', 'boss', 'linked'];
const GAMES = [...ASKING, 'run', 'rain', 'grid', 'match', 'spell', 'chain', 'dictate', 'fill'];

test.use({ viewport: { width: 360, height: 740 } });

test('mọi game mở trên khối màu riêng, vừa màn hình hẹp', async ({ page }) => {
  test.setTimeout(90_000);
  await injectLexicaState(page, makeBypassState(MANY));
  for (const g of GAMES) {
    await page.goto(`/play/game?g=${g}`);
    const stage = page.getByTestId('stage');
    await expect(stage, g).toBeVisible();
    await expect(page.getByTestId('game-blocked'), g).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), g).toBeLessThanOrEqual(0);
    if (!ASKING.includes(g)) continue;
    await stage.locator('button.min-h-14').first().click();
    await expect(stage.locator('[data-state="right"]').first(), g).toBeVisible();
  }
});

test('chưa đủ từ: nói rõ và có lối ra', async ({ page }) => {
  await injectLexicaState(page, makeBypassState(learned(TALK_CARDS.slice(100, 130).map((c) => c.id))));
  await page.goto('/play/game?g=detective');
  await expect(page.getByTestId('game-blocked')).toBeVisible();
  await page.getByRole('link', { name: 'Chọn game khác' }).click();
  await expect(page).toHaveURL(/\/play$/);
});
