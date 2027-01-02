/** Nghe chép, Nghe và điền, Âm nối: each line plays its ready-made clip, and a device with no voice at all is told so. */
import { expect, test, type Page } from '@playwright/test';
import { VOCAB_DATABASE } from '../../app/data/vocabCards';
import { injectLexicaState, makeBypassState } from './helpers';

const learnedWords = VOCAB_DATABASE.slice(0, 200).map((c) => c.id);
const PLAY = { dictate: 'Nghe', fill: 'Nghe cả bài', linked: 'Nghe' } as const;

/** Half a second of a quiet tone, as WAV. */
function wav(): Buffer {
  const n = 4000;
  const b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(8000, 24); b.writeUInt32LE(16000, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(3000 * Math.sin(i / 3)), 44 + i * 2);
  return b;
}

async function open(page: Page, game: string) {
  await injectLexicaState(page, makeBypassState({ learnedWords }));
  await page.addInitScript(() => {
    const w = window as unknown as { heard: string[] };
    w.heard = [];
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      const src = this.src;
      const p = play.call(this);
      p.then(() => w.heard.push(src), () => {});
      return p;
    };
    window.speechSynthesis.speak = () => w.heard.push('system');
  });
  await page.goto(`/play/game?g=${game}`);
}
const heard = (page: Page) => page.evaluate(() => (window as unknown as { heard: string[] }).heard.filter((s) => !s.startsWith('data:')));

for (const [game, label] of Object.entries(PLAY)) {
  test(`${game}: đọc bằng giọng làm sẵn`, async ({ page }) => {
    await page.route('**/cache/tts/**', (r) => r.fulfill({ contentType: 'audio/wav', body: wav() }));
    await open(page, game);
    await page.getByRole('button', { name: label, exact: true }).click();
    await expect.poll(async () => (await heard(page)).filter((s) => s.includes('/cache/tts/')).length).toBeGreaterThanOrEqual(1);
    await expect(page.getByRole('button', { name: /Nghe lại/ })).toBeEnabled();
    await expect(page.getByTestId('speak-failed')).toHaveCount(0);
  });

  test(`${game}: máy không có giọng nào thì báo và cho bỏ qua`, async ({ page }) => {
    await page.route('**/cache/tts/**', (r) => r.fulfill({ status: 404 }));
    await page.route('**/v1/lexica/tts**', (r) => r.fulfill({ status: 403 }));
    await open(page, game);
    await page.getByRole('button', { name: label, exact: true }).click();
    await expect(page.getByTestId('speak-failed')).toBeVisible({ timeout: 15_000 });
    await page.getByRole('button', { name: 'Bỏ qua' }).click();
    await expect(page.getByText(/(Câu|Bài) 2\//)).toBeVisible();
  });
}
