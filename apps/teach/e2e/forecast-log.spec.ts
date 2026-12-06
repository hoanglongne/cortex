import { test, expect } from '@playwright/test';
import { CLASS_ID, signInAndFake } from './fake';

/** The forecasts shown on Hôm nay are logged for tuning (migration 0007), and what the teacher does with one too. */
test('Hôm nay logs what it shows, and "Dự báo này sai"', async ({ page }) => {
    const calls = await signInAndFake(page);
    await page.goto('/');
    await expect(page.getByText('Có thể bỏ học: 9 ngày chưa học')).toBeVisible({ timeout: 15_000 });
    await expect.poll(() => calls.filter((c) => c.name === 'classroom_forecast_log').length, { timeout: 10_000 }).toBeGreaterThan(0);
    const logged = calls.find((c) => c.name === 'classroom_forecast_log')!.args as { p_class: string; p_items: { kind: string; urgency: string; detail: { why: string[] } }[] };
    expect(logged.p_class).toBe(CLASS_ID);
    expect(logged.p_items[0]).toMatchObject({ kind: 'dropout', urgency: 'urgent' });
    expect(logged.p_items[0].detail.why.length).toBeGreaterThan(0);

    await page.getByTestId('forecast-wrong').first().click();
    await expect.poll(() => calls.filter((c) => c.name === 'classroom_forecast_resolve').length).toBe(1);
    expect(calls.find((c) => c.name === 'classroom_forecast_resolve')!.args).toMatchObject({ p_class: CLASS_ID, p_kind: 'dropout', p_resolution: 'wrong' });
});
