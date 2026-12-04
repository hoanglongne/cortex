/**
 * Người mới mở Lexica: thử một thẻ, chọn hướng học và kiểu ví dụ, vào phiên Hôm nay, học hai thẻ.
 * Không cần đăng nhập, không dùng dữ liệu người thật (trình duyệt sạch mỗi lần quay).
 */
import type { Page } from 'playwright';

type Tools = {
    page: Page;
    tap: (label: string, target: ReturnType<Page['locator']>, opts?: { zoom?: number; before?: number; after?: number }) => Promise<void>;
    step: (label: string, target?: ReturnType<Page['locator']>, opts?: { zoom?: number }) => Promise<void>;
    pause: (seconds: number) => Promise<void>;
};

export const title = 'Bắt đầu với Lexica';
export const path = '/';
export const colorScheme = 'dark';

/** Same random draw every time, so the cards (and the video) stay the same between runs. */
export async function setup({ page }: { page: Page }) {
    await page.addInitScript(() => {
        let s = 0x2f6e2b1;
        Math.random = () => {
            s = (Math.imul(s ^ (s >>> 15), 1 | s) + 0x6d2b79f5) | 0;
            return ((s ^ (s >>> 14)) >>> 0) / 4294967296;
        };
    });
}

export async function ready({ page }: { page: Page }) {
    await page.getByTestId('try-card').waitFor({ timeout: 15_000 });
}

export default async function ({ page, tap, step, pause }: Tools) {
    const button = (name: string) => page.getByRole('button', { name, exact: false }).first();
    await step('Thử ngay một thẻ, chưa cần tài khoản', page.getByTestId('try-card'), { zoom: 1.4 });
    await pause(2.2);
    await tap('Đoán được nghĩa? Bấm "Biết rồi"', button('Biết rồi'), { after: 1.8 });
    await tap('Học như vậy mỗi ngày', button('Học như vậy'));
    await tap('Chọn hướng học: Giao tiếp', button('Giao tiếp'));
    await tap('Tiếp theo', button('Tiếp theo'), { before: 0.6 });
    await tap('Ví dụ theo đời bạn: công sở', button('Doanh nghiệp'));
    await tap('Bắt đầu hôm nay', button('Bắt đầu hôm nay'), { after: 1.6 });
    await page.getByRole('button', { name: 'Đã nhớ' }).waitFor({ timeout: 15_000 });
    await step('Mỗi từ nằm trong một câu đời thường', page.getByTestId('vocab-card').first());
    await pause(1.6);
    await tap('Xem từ và nghĩa', button('Xem từ và nghĩa'), { zoom: 1.3, after: 1.8 });
    await tap('Nhớ rồi thì bấm "Đã nhớ"', button('Đã nhớ'), { after: 1.2 });
    await tap('Thẻ tiếp theo', button('Xem từ và nghĩa'), { after: 1.6 });
}
