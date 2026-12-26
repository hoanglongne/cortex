/**
 * "Nghe rồi làm theo": the three listening scenes (app/play/scenes) from the first tap to the end,
 * with one mistake on the way, and the Nghe stage of the day's session.
 */
import { expect, test, type Page } from '@playwright/test';
import { CHATS, EXTRAS, MENU, ORDERS, TRIPS, type MenuItem } from '../../app/data/listenScenes';
import { TALK_CARDS } from '../../app/data/talkCards';
import { TALK_NOTES } from '../../app/data/talkNotes';
import { injectLexicaState, makeBypassState } from './helpers';

// The phrases of the first story, so it is the one dealt, and some that no story uses.
const cardsOf = (c: (typeof CHATS)[number]) => c.turns.flatMap((t) => (t.phrase.card ? [t.phrase.card] : []));
const used = new Set(CHATS.flatMap(cardsOf));
const KNOWN = [...cardsOf(CHATS[0]), ...TALK_CARDS.filter((c) => TALK_NOTES[c.id] && !used.has(c.id)).slice(0, 9).map((c) => c.id)];
const now = Date.now();
const learned = {
  learnedWords: KNOWN,
  cardProgress: Object.fromEntries(KNOWN.map((id) => [id, { cardId: id, elo: 1000, lastReviewedAt: now - 1000, nextReviewAt: now + 5 * 86_400_000, interval: 5, repetitions: 2, easeFactor: 2.5, correctCount: 2, incorrectCount: 0 }])),
};
const shot = async (page: Page, name: string) => {
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${name}.png`, fullPage: true });
};
/** The reply or button is offered only once the clip was heard. */
const HEARD = { timeout: 15_000 };

async function playChat(page: Page) {
  const scene = CHATS[0];
  await page.getByTestId(`clip-chat-${scene.id}-1`).click();
  await page.getByRole('button', { name: scene.turns[0].no[0][0] }).click(HEARD);
  await expect(page.getByText(scene.turns[0].no[0][1])).toBeVisible();
  await shot(page, 'chat-wrong');
  for (const t of scene.turns) {
    await page.getByRole('button', { name: t.ok }).click(HEARD);
    await expect(page.getByText(t.vi)).toBeVisible();
    await page.getByTestId('scene-next').click();
  }
  await expect(page.getByText(scene.bye)).toBeVisible();
  await shot(page, 'chat-bye');
  await page.getByTestId('scene-next').click();
}

test.describe('Màn nghe', () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test('Tin nhắn thoại: hiểu sai được đáp lại, xong thấy cụm đáng nhớ', async ({ page }) => {
    await injectLexicaState(page, makeBypassState(learned));
    await page.goto('/play/game?g=voice');
    await playChat(page);
    await expect(page.getByTestId('game-over')).toContainText('Hiểu ngay 2/3');
    await expect(page.getByTestId('scene-phrases')).toContainText('play it by ear');
    await shot(page, 'chat-over');
    // "Chơi lại" brings another story
    await page.getByRole('button', { name: 'Chơi lại' }).click();
    await expect(page.getByText(CHATS[1].about)).toBeVisible();
  });

  test('Ghi order: phiếu sai bị trả lại và tô đỏ chỗ sai', async ({ page }) => {
    await injectLexicaState(page, makeBypassState(learned));
    await page.goto('/play/game?g=order');
    for (const [i, o] of ORDERS.slice(0, 3).entries()) {
      if (i === 0) await page.getByTestId(`clip-cafe-${o.id}`).click();
      for (const [item, n] of Object.entries(o.want) as [MenuItem, number][])
        for (let k = 0; k < n; k++) await page.getByRole('button', { name: `Thêm ${MENU[item]}`, exact: true }).click();
      if (i === 0) {
        await page.getByRole('button', { name: 'Đưa món cho khách' }).click(HEARD);
        await expect(page.locator('[data-wrong]')).toHaveCount(o.with.length);
        await shot(page, 'order-wrong');
      }
      for (const e of o.with) await page.getByRole('button', { name: EXTRAS[e], exact: true }).click();
      await page.getByRole('button', { name: /Đưa (lại )?món/ }).click(HEARD);
      await expect(page.locator('[data-mood="happy"]')).toBeVisible();
      if (i === 0) await shot(page, 'order-right');
      await page.getByTestId('scene-next').click();
    }
    await expect(page.getByTestId('game-over')).toContainText('Hiểu ngay 2/3');
  });

  test('Loa sân bay: vé đổi cổng, đổi giờ, và chuyến của người khác', async ({ page }) => {
    await injectLexicaState(page, makeBypassState(learned));
    await page.goto('/play/game?g=airport');
    const trip = TRIPS[0];
    const pass = page.getByTestId('boarding-pass');
    await shot(page, 'air-start');
    await expect(page.getByTestId('scene-option').first()).toBeDisabled();
    await page.getByTestId('clip-air-bangkok-1').click();
    await page.getByRole('button', { name: 'Cổng 50' }).click(HEARD);
    await expect(page.getByText('Chưa đúng')).toBeVisible();
    for (const c of trip.calls) {
      const right = c.answer === 'other' ? 'Không phải chuyến của tôi' : c.options[c.answer];
      await page.getByRole('button', { name: right, exact: true }).click(HEARD);
      await expect(page.getByText(c.why)).toBeVisible();
      if (c.set?.gate) await shot(page, 'air-gate');
      if (c === trip.calls[3]) await shot(page, 'air-last');
      await page.getByTestId('scene-next').click();
    }
    await expect(page.getByTestId('game-over')).toContainText('Hiểu ngay 3/4');
    await expect(pass).toHaveCount(0);
  });

  test('mất mạng thì vẫn đi tiếp được', async ({ page }) => {
    await page.route('**/listen/*.mp3', (r) => r.abort());
    await injectLexicaState(page, makeBypassState(learned));
    await page.goto('/play/game?g=voice');
    await page.getByTestId(`clip-chat-${CHATS[0].id}-1`).click();
    await expect(page.getByTestId('scene-option')).toHaveCount(3, HEARD);
  });

  test('phiên Hôm nay có chặng Nghe từ ngày thứ hai', async ({ page }) => {
    const base = makeBypassState(learned);
    const today = new Date();
    const date = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    await injectLexicaState(page, {
      ...base,
      path: { ...base.path, branch: 'talk' },
      daysDone: ['2026-01-01'],
      todayLog: { date, done: ['review', 'learn'], start: { hieu: 0, nho: 0, gap: 0, dung: 0 } },
    } as typeof base);
    await page.goto('/');
    await expect(page.getByTestId('today-card').getByText('Nghe', { exact: true })).toBeVisible();
    await shot(page, 'home');
    await page.goto('/today');
    await playChat(page);
    await expect(page.getByTestId('listen-done')).toContainText('Hiểu ngay 2/3');
    await shot(page, 'today-done');
    await page.getByTestId('stage-next').click();
    await expect(page.getByTestId('stage-bar').locator('li').nth(2).locator('svg')).toBeVisible();
    await expect(page.getByTestId('listen-done')).toHaveCount(0);
  });
});
