import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import path from 'node:path';
import { board, CLASS_ID, signInAndFake } from './fake';

/** "Trên lớp" on the projector (and on a phone): each tool, and a game of Đấu trường from lobby to podium. */
const SHOTS = process.env.SHOT_DIR ?? path.join(__dirname, 'shots');
const NAMES = ['Minh Anh', 'Gia Bảo', 'Bé Na', 'Khánh Linh', 'Đức Huy', 'Phương Thảo', 'Tuấn Kiệt', 'Ngọc Hân', 'Quang Minh', 'Bảo Trân', 'Hoàng Nam', 'Thu Uyên'];
const kids = NAMES.map((name, i) => ({ ...board.students[i % 2], user_id: `44444444-4444-4444-8444-4444444445${String(i).padStart(2, '0')}`, name }));
const WORDS = [
    { id: 'v001', word: 'SUSTAINABLE', meaning: 'bền vững', level: 'intermediate', branch: 'cert', ipa: 'səˈsteɪnəbəl', scenario: 'Thành phố chọn cách phát triển SUSTAINABLE để con cháu còn cây xanh.', collocations: ['sustainable growth', 'sustainable energy'] },
    { id: 'v002', word: 'EMISSION', meaning: 'khí thải', level: 'intermediate', branch: 'cert' },
    { id: 'v003', word: 'HABITAT', meaning: 'môi trường sống', level: 'intermediate', branch: 'cert' },
];
const players = kids.slice(0, 8).map((k, i) => ({ user_id: k.user_id, name: k.name, score: 5200 - i * 430, rank: i + 1 }));
const question = { idx: 2, card_id: 'v001', kind: 'meaning', prompt: 'sustainable', options: ['bền vững', 'khí thải', 'môi trường sống', 'nguồn nước'], answered: 5 };
const host = (state: string) => ({
    id: 'r1', class_id: CLASS_ID, code: '4827', mode: 'classic', teams: 0, seconds: 20, hide_names: true, state, q_index: 2, total: 10, players,
    now: new Date().toISOString(), q_opened_at: new Date(Date.now() - 6000).toISOString(),
    ...(state === 'question' ? { question } : {}),
    ...(state === 'reveal' ? { question: { ...question, answered: 8, answer: 0, counts: [5, 1, 2, 0] } } : {}),
    ...(state === 'finished' ? { summary: WORDS.map((w, i) => ({ idx: i, card_id: w.id, prompt: w.word.toLowerCase(), right: w.meaning, answered: 8, correct: 3 + i * 2 })), stats: [] } : {}),
});

async function open(page: Page, tool: string, arena?: string) {
    await signInAndFake(page);
    const json = (body: unknown) => ({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(body) });
    await page.route('**/rest/v1/rpc/classroom_class_board', (r) => (r.request().method() === 'OPTIONS' ? r.fallback() : r.fulfill(json({ ...board, students: kids }))));
    await page.route('**/rest/v1/rpc/arena_history', (r) => (r.request().method() === 'OPTIONS' ? r.fallback() : r.fulfill(json([]))));
    await page.route('**/api/word-index', (r) => r.fulfill(json({ cards: WORDS })));
    if (arena) {
        await page.addInitScript((key) => sessionStorage.setItem(key, 'r1'), `teach-arena-${CLASS_ID}`);
        await page.route('**/rest/v1/rpc/arena_host_state', (r) => (r.request().method() === 'OPTIONS' ? r.fallback() : r.fulfill(json(host(arena)))));
    }
    await page.goto(`/present/${CLASS_ID}?tool=${tool}`);
    await expect(page.getByRole('navigation', { name: 'Công cụ' })).toBeVisible({ timeout: 15_000 });
}

async function check(page: Page, name: string, project: string) {
    await page.waitForTimeout(700);
    await expect(page.getByText('Trang này gặp lỗi')).toHaveCount(0);
    await page.screenshot({ path: path.join(SHOTS, `${project}-${name}.png`) });
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(wide).toBeLessThanOrEqual(0);
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.nodes.map((n) => n.html.slice(0, 120)).join(' | ')}`)).toEqual([]);
}

test('gọi tên: lands on a student who is present', async ({ page }, info) => {
    await open(page, 'pick');
    await page.getByRole('button', { name: 'Gọi tên' }).last().click();
    await expect(page.getByRole('button', { name: 'Gọi em khác' })).toBeEnabled({ timeout: 8000 });
    await expect(page.getByText('Tuần này được gọi 1 lần')).toBeVisible();
    await check(page, 'tren-lop-goi-ten', info.project.name);
});

test('chia nhóm: everyone gets a group', async ({ page }, info) => {
    await open(page, 'groups');
    await page.getByRole('button', { name: 'Chia nhóm' }).last().click();
    for (const n of NAMES) await expect(page.getByText(n, { exact: true })).toBeVisible();
    await check(page, 'tren-lop-chia-nhom', info.project.name);
});

test('trình chiếu: the meaning shows when asked', async ({ page }, info) => {
    test.skip(!process.env.NEXT_PUBLIC_LEXICA_URL, 'needs a build that knows where Lexica is');
    await open(page, 'slides');
    await expect(page.getByText('sustainable', { exact: true }).first()).toBeVisible();
    await expect(page.getByText('bền vững', { exact: true })).toHaveCount(0);
    await page.getByRole('button', { name: 'Hiện nghĩa' }).click();
    await expect(page.getByText('bền vững', { exact: true })).toBeVisible();
    await check(page, 'tren-lop-trinh-chieu', info.project.name);
});

for (const [name, state] of [['dau-truong', undefined], ['dau-truong-phong-cho', 'lobby'], ['dau-truong-cau-hoi', 'question'], ['dau-truong-dap-an', 'reveal'], ['dau-truong-ket-qua', 'finished']] as const) {
    test(`${name}: shows and passes axe`, async ({ page }, info) => {
        await open(page, 'arena', state);
        await check(page, `tren-lop-${name}`, info.project.name);
    });
}

test('luyện nói: shows and passes axe', async ({ page }, info) => {
    await open(page, 'speak');
    await check(page, 'tren-lop-luyen-noi', info.project.name);
});

test('the phone has every place: four in the bar, the rest under Thêm', async ({ page }, info) => {
    test.skip(info.project.name !== 'phone', 'phones only');
    await signInAndFake(page);
    await page.goto('/');
    const bar = page.getByRole('navigation', { name: 'Điều hướng' }).last();
    await expect(bar.getByRole('link')).toHaveText(['Hôm nay', 'Lớp', 'Học viên', 'Báo cáo'], { timeout: 15_000 });
    await bar.getByRole('button', { name: 'Thêm' }).click();
    const sheet = page.getByRole('dialog', { name: 'Thêm' });
    await expect(sheet.getByRole('button', { name: 'Đăng xuất' })).toBeVisible();
    await page.screenshot({ path: path.join(SHOTS, 'phone-them.png') });
    await sheet.getByRole('link', { name: 'Trung tâm' }).click();
    await expect(page).toHaveURL(/\/center$/);
    await expect(sheet).toHaveCount(0);
});

test('the fonts reach the page: titles in Bricolage, text in Be Vietnam Pro', async ({ page }) => {
    await signInAndFake(page);
    await page.goto('/');
    const title = page.getByRole('heading', { level: 1 });
    await expect(title).toBeVisible({ timeout: 15_000 });
    expect(await title.evaluate((el) => getComputedStyle(el).fontFamily)).toContain('Bricolage Grotesque');
    expect(await page.evaluate(() => getComputedStyle(document.body).fontFamily)).toContain('Be Vietnam Pro');
});
