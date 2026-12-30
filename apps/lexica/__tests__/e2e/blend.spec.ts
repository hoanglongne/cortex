import { test, expect, devices, type Page } from '@playwright/test';
import { injectLexicaState, makeBypassState } from './helpers';

/** Blend on a phone (issue #222): a link shared or pasted, or a ready text, is read in one tap. */
const LINK = 'https://vnexpress.net/mot-bai-bao-4900001.html';
const ARTICLE = { title: 'Một bài báo', url: LINK, paragraphs: ['Công ty quyết định triển khai phương án mới vì nó khả thi và tiết kiệm chi phí cho khách hàng.'] };
const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };

async function fakeArticle(page: Page) {
    const asked: string[] = [];
    await page.route('**/api/dial/article?**', (r) => {
        asked.push(new URL(r.request().url()).searchParams.get('url') ?? '');
        return r.fulfill({ json: ARTICLE });
    });
    return asked;
}

test.describe('Android', () => {
    test.use({ ...phone, userAgent: devices['Pixel 5'].userAgent });

    test('a link shared by a news app, headline and all, opens as an article', async ({ page }) => {
        await injectLexicaState(page, makeBypassState());
        const asked = await fakeArticle(page);
        const text = `Người trẻ chọn sống chậm giữa thành phố lớn, xu hướng mới của năm ${LINK}`;
        await page.goto(`/blend?title=x&text=${encodeURIComponent(text)}`);
        await expect(page.getByRole('heading', { name: 'Một bài báo' })).toBeVisible();
        await expect(page.getByRole('button', { name: 'feasible' })).toBeVisible();
        expect(asked[0]).toBe(LINK);
        expect(new URL(page.url()).search).toBe('');
    });

    test('tells how to share from a news app', async ({ page }) => {
        await injectLexicaState(page, makeBypassState());
        await page.goto('/blend');
        await expect(page.getByText('Bấm Chia sẻ, chọn Lexica.')).toBeVisible();
    });
});

test.describe('iPhone', () => {
    test.use({ ...phone, userAgent: devices['iPhone 13'].userAgent });

    test('one tap pastes the copied link and reads it', async ({ page, context }) => {
        await injectLexicaState(page, makeBypassState());
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        const asked = await fakeArticle(page);
        await page.goto('/blend');
        await expect(page.getByText('Mở bài báo, sao chép link.')).toBeVisible();
        await page.evaluate((t) => navigator.clipboard.writeText(t), LINK);
        await page.getByRole('button', { name: 'Dán và đọc' }).click();
        await expect(page.getByRole('heading', { name: 'Một bài báo' })).toBeVisible();
        expect(asked).toEqual([LINK]);
    });

    test('an empty or refused clipboard says what to do', async ({ page }) => {
        await injectLexicaState(page, makeBypassState());
        await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: { readText: () => Promise.reject(new Error('no')) } }));
        await page.goto('/blend');
        await page.getByRole('button', { name: 'Dán và đọc' }).click();
        await expect(page.getByText('Chưa có gì để dán', { exact: false })).toBeVisible();
        await expect(page.getByLabel('Link bài báo hoặc đoạn tiếng Việt')).toBeFocused();
    });

    test('texts with the learner’s own words come first and say how many', async ({ page }) => {
        await injectLexicaState(page, { ...makeBypassState(), learnedWords: ['v009', 'v068', 'v139', 'v371', 'v372', 'v395'] });
        await page.goto('/blend');
        await expect(page.getByTestId('blend-read').first()).toContainText('từ của bạn');
    });

    test('on Giao tiếp the texts are told the way people talk, with phrases swapped', async ({ page }) => {
        const now = Date.now();
        await injectLexicaState(page, { ...makeBypassState(), path: { branch: 'talk', minutes: 10, startDate: new Date(now).toISOString().slice(0, 10) }, learnedWords: ['g207', 'g028'],
            cardProgress: Object.fromEntries(['g207', 'g028'].map((id) => [id, { cardId: id, nextReviewAt: now, intervalDays: 1, lastReviewedAt: now, easeFactor: 2.5, repetitions: 1, lapses: 0 }])) });
        await page.goto('/blend');
        const first = page.getByTestId('blend-read').first();
        await expect(first).toContainText('Ngày hai mươi tám');
        await expect(first).toContainText('2 cụm của bạn');
        await first.click();
        await page.getByRole('button', { name: "I'm broke" }).click();
        const sheet = page.getByRole('dialog');
        await expect(sheet).toContainText('Mình cháy túi rồi');
        await expect(sheet).toContainText("I'm broke");
    });

    test('a ready text opens in one tap, a word shows its meaning, and the next text follows', async ({ page }) => {
        await injectLexicaState(page, makeBypassState());
        await page.goto('/blend');
        const first = page.getByTestId('blend-read').first();
        const title = (await first.locator('span span').first().textContent())!;
        await first.click();
        await expect(page.getByRole('heading', { name: title })).toBeVisible();
        await page.locator('[data-dial-card]').first().click();
        await expect(page.getByRole('dialog')).toBeVisible();
        await page.getByRole('button', { name: 'Đóng' }).click();
        await page.getByTestId('blend-next').click();
        await expect(page.getByRole('heading', { name: title })).toHaveCount(0);
        await expect(page.locator('article [data-dial-card]').first()).toBeVisible();
        await page.getByRole('button', { name: 'Về danh sách bài' }).click();
        await expect(page.getByTestId('blend-read').first()).toBeVisible();
    });
});
