# studio: dựng hình video bằng Remotion

Phần vẽ hình của bộ làm video Lexica. Đầu vào là một `spec.json` (`lexica-video/2`): danh sách cảnh, mỗi cảnh có `type`, giờ bắt đầu/kết thúc và nội dung. Đầu ra là mp4 (hoặc một ảnh tĩnh để xem nhanh).
`lexvid` (thư mục cha) lo phần tiếng và thời gian, rồi gọi project này. Xem `.agents/bo-may-video-plan-2026-12.md`.

## Cài

```bash
cd tools/video/studio && npm ci
```

Project có lockfile npm riêng, **không** nằm trong workspace pnpm, để không làm Vercel build lại các app.
Dùng Chromium có sẵn trong máy: biến `REMOTION_CHROME`, nếu không có thì tự tìm bản headless của Playwright.

## Dùng

```bash
npm run render -- samples/cau-chem.json out/cau-chem.mp4            # video
npm run render -- samples/cau-chem.json out/xem.png --still 5       # ảnh tại giây 5
npm run render -- spec.json out/x.mp4 --assets thu-muc-chua-mix-wav  # file tiếng/clip nằm ở thư mục khác
npm run studio                                                       # mở Remotion Studio để chỉnh trực quan
npm test                                                             # kiểm spec + render 3 khung hình
```

## Spec

- `format: "lexica-video/2"`, `title`, `duration` (giây), `fps` (mặc định 30), `size`: `9:16` (mặc định), `16:9`, `1:1`.
- `tag`, `label` (ví dụ "Giọng tiếng Anh: AI"), `audio` (file tiếng), `background` (clip quay mặt; khi có, cảnh được dồn lên phần trên khung).
- `captions`: `[{start, end, text, lang}]`, phụ đề chạy chung mọi cảnh.
- `scenes`: `title`, `card`, `chat`, `email`, `dialog`, `wrong-right`, `list`, `phone` (video quay app, xem `../flows/README.md`), `outro` (mẫu: `samples/canh.json`). `beats` (giây) cho biết lúc từng ý hiện ra; lexvid tự đặt theo lúc câu tiếng Anh được đọc.
- Nội dung quá dài thì cảnh tự thu nhỏ cho vừa khung. Schema đầy đủ ở `src/spec.ts`; spec sai sẽ báo lỗi bằng tiếng Việt, kèm vị trí.

**Thêm kiểu cảnh mới:** một component trong `src/scenes/`, thêm schema vào `src/spec.ts`, đăng ký trong `src/scenes/index.tsx`, thêm một mẫu vào `samples/`.

## Giấy phép Remotion

Remotion **không phải mã nguồn mở hoàn toàn**. Miễn phí cho cá nhân và công ty **tối đa 3 người**. Khi Cortex có hơn 3 người, phải mua giấy phép công ty (khoảng $25/người/tháng theo trang giá lúc lập kế hoạch, cần kiểm lại khi tới lúc) và ghi vào Sổ quyết định. Đã ghim bản `4.0.545`.

Font Inter (`@fontsource/inter`): SIL OFL, dùng thương mại được.

## Thử xem CSS nào chạy khi dựng trên trình duyệt
`scripts/css-probe/` vẽ một lưới mẫu CSS bằng Chromium và bằng `@remotion/web-renderer`. Kết quả: `.agents/web-renderer-css-2026-12.md`. Chạy lại sau khi nâng phiên bản Remotion:
```
node scripts/css-probe/build.mjs && NODE_PATH=$(npm root -g) node scripts/css-probe/run.cjs
```

## Chụp khung để so sánh trước/sau
```
node scripts/snap.mjs --spec spec.json --times 1,4.5,9 --out dir          # Chromium (như GitHub Actions)
NODE_PATH=$(npm root -g) node scripts/snap.mjs --spec spec.json --times 1,4.5,9 --out dir --web   # như "Dựng trên máy này"
```
Cần `npm run build:web` trước khi dùng `--web`. Ra mỗi mốc một PNG và `sheet.png` ghép tất cả. Spec mẫu: ca "mọi kiểu cảnh" trong `../fixtures/specs.json`. Cờ `--web` chạy Chromium của Playwright nên cần `NODE_PATH` như trên.
