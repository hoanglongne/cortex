# Flow: quay app Lexica cho video giới thiệu tính năng

Mỗi file `.ts` ở đây là một "flow": Playwright mở Lexica trong khung điện thoại (390×844), bấm theo từng bước và quay màn hình. Kết quả: `<tên>.mp4` và `<tên>.flow.json` (giờ, chỗ bấm và nhãn từng bước). Lệnh `lexvid.py demo` biến hai file đó thành video: mở đầu, khung điện thoại có vòng chỉ chỗ bấm và nhãn từng bước, phóng to chỗ quan trọng, cảnh kết.

**App đổi giao diện thì quay lại là có video mới.** Không dùng dữ liệu người thật: mỗi lần quay là một trình duyệt sạch; flow nào cần đăng nhập thì dùng tài khoản thử.

## Chạy

```bash
cd apps/lexica && pnpm dev -- --port 3001                                  # cửa sổ 1: chạy app
node tools/video/studio/record.mjs tools/video/flows/bat-dau.ts --out out   # cửa sổ 2: quay
.venv/bin/python tools/video/lexvid.py demo out/bat-dau.flow.json --sub "…" --outro "…"
```

- `--url https://…` để quay bản thật thay vì bản dev.
- `--headed` để xem trình duyệt bấm.
- `demo` nhận thêm `--size 16:9|1:1`, `--title`, `--audio giong.m4a` (lời bạn thu hoặc nhạc có quyền dùng). Không có `--audio` thì video im lặng, chỉ có nhãn.
- Cần Playwright: `npm i -g playwright && npx playwright install chromium`.

## Viết flow mới

```ts
export const title = 'Tên video';
export const path = '/';            // trang mở đầu
export const colorScheme = 'dark';  // hoặc 'light'
export async function setup({ page }) {}  // tuỳ chọn: chạy trước khi mở trang (ví dụ cố định ngẫu nhiên)
export async function ready({ page }) {}  // tuỳ chọn: chờ tới khi trang sẵn sàng rồi mới quay

export default async function ({ page, tap, step, pause }) {
    await tap('Nhãn hiện trên video', page.getByRole('button', { name: 'Bắt đầu' }));   // chỉ vào, chờ, bấm
    await step('Chỉ vào mà không bấm', page.getByTestId('vocab-card'), { zoom: 1.4 });   // zoom: phóng to chỗ đó
    await pause(1.5);
}
```

- Chọn phần tử theo **chữ hoặc vai trò** (`getByRole`, `getByText`) hoặc `data-testid`, không theo class CSS, để bớt gãy khi đổi giao diện.
- Nhãn ngắn (dưới ~40 ký tự), nói việc người xem thấy, không quảng cáo quá lời.
- Flow có sẵn: `bat-dau.ts`: thử thẻ đầu → chọn hướng → phiên Hôm nay → học thẻ.
