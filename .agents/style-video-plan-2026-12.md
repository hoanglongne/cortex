# Kế hoạch nâng cấp phong cách (style) video Lexica

Ngày: 2026-12-06. Người viết: Claude (phiên dashboard/video). Người thực thi: một AI khác, rẻ hơn, làm từng việc một theo file này.

Mục tiêu: video bớt nhàm, nhìn "có gu", và **người dùng đổi được phong cách** ngay trên dashboard (bảng "Tuỳ chỉnh dựng" + Mẫu dựng), không phải sửa code. Mặc định giữ nguyên vẻ hiện tại, trừ chỗ ghi rõ.

Độ tin cậy: các mô tả code dưới đây mình đã đọc trực tiếp trong repo ngày 2026-12-06. Khả năng của `@remotion/web-renderer` (dựng trong trình duyệt) với từng thuộc tính CSS thì **chưa kiểm**: việc S0 phải làm trước để biết cái nào dùng được.

---

## 0. Luật cho AI thực thi (đọc hết trước khi làm)

### 0.1 Luật của chủ dự án (giữ nguyên văn)
- "KHÔNG đăng, gửi, nhắn tin, email hay xuất bản gì ra ngoài. Chỉ soạn nháp lưu vào file để tôi duyệt. Không tạo tài khoản, không thu tiền."
- "Không đọc file .env hay bí mật." (không mở `apps/dashboard/.env.local`)
- Quy trình: plan trước rồi tách thành issue rồi mới làm. Mỗi việc dưới đây là một issue / một PR nhỏ.
- Chỉ commit/push lên nhánh được giao; không push `main`, không force-push. Chỉ merge khi chủ dự án nói "merge".
- Trả lời chủ dự án bằng tiếng Việt, ngắn gọn, nói rõ cái gì đã kiểm, cái gì chưa.
- Tài liệu mới để trong `.agents/`, tên file có ngày.

### 0.2 Bản đồ code
| Chỗ | Vai trò |
|---|---|
| `tools/video/studio/src/` | Bộ vẽ Remotion (React). `Video.tsx` ghép cảnh; `scenes/*.tsx` từng kiểu cảnh; `ui/` (Box, Stage, Captions, Chrome, Extras); `theme.ts` màu + font; `layout.ts` vùng khung; `anim.ts` hiệu ứng; `timing.ts` thời điểm hiện từng mục + tiếng động; `spec.ts` lược đồ zod của spec; `Cover.tsx` ảnh bìa |
| `tools/video/studio/web/` | Bản cho trình duyệt: `entry.ts` (dựng mp4), `preview.tsx` (`mountPreview`). Build ra `apps/dashboard/public/lexvid-web/` bằng `npm run build:web` (trong `tools/video/studio`) |
| `tools/video/lexvid/` (Python) | `options.py` (tuỳ chọn dựng), `spec.py` (kịch bản → spec), `script.py` (đọc kịch bản), `lint.py` |
| `apps/dashboard/app/lib/` (TS) | Bản TS **song song** với Python: `video-options.ts`, `video-spec.ts`, `script.ts`, `script-lint.ts` |
| `apps/dashboard/app/noi-dung/BuildOptions.tsx` | Bảng "Tuỳ chỉnh dựng" + Mẫu dựng (`PresetBar`) |
| `tools/video/fixtures/` | `specs.json`, `lint.json` dùng chung cho test hai bên; tạo bằng `make_specs.py` |
| `tools/video/AUTHORING.md` | Hướng dẫn AI viết kịch bản; bản sao `apps/dashboard/public/video-authoring.md` phải giống hệt (có test) |

### 0.3 Quy tắc "song song Python ↔ TS" (lỗi hay gặp nhất)
Mỗi khi thêm **một tuỳ chọn dựng** mới (ví dụ `theme`), làm đủ các bước sau, thiếu một bước là test hỏng hoặc hai cách dựng ra khác nhau:
1. `tools/video/lexvid/options.py`: thêm tuple giá trị hợp lệ (như `ACCENTS`), giá trị mặc định trong `DEFAULTS`, nhánh kiểm trong `normalize()`.
2. `apps/dashboard/app/lib/video-options.ts`: cùng danh sách, cùng mặc định (`DEFAULT_OPTIONS`), cùng kiểm trong `normalizeOptions()`. Test `video-options.test.ts` so danh sách với Python bằng regex: thêm một dòng so cho danh sách mới.
3. `tools/video/lexvid/spec.py` hàm `build(...)` và `apps/dashboard/app/lib/video-spec.ts` hàm `buildSpec(...)`: **chỉ ghi trường vào spec khi khác mặc định** (để spec cũ và fixtures cũ không đổi).
4. `tools/video/studio/src/spec.ts`: thêm trường vào `specSchema` với `.default(<mặc định>)`.
5. Bộ vẽ đọc `spec.<trường>`.
6. `tools/video/fixtures/make_specs.py`: thêm giá trị không mặc định vào dict `OPTIONS` (dòng ~112), rồi chạy lại (từ thư mục gốc repo): `python tools/video/fixtures/make_specs.py`. Commit `specs.json` mới.
7. `BuildOptions.tsx`: thêm điều khiển. Mẫu dựng tự lưu tuỳ chọn mới vì nó lưu cả object options.
8. `tools/video/README.md`: một dòng mô tả.

Thêm **cú pháp kịch bản** mới (ví dụ dòng `DÁNG:`) thì làm song song ở `script.py` + `script.ts`, `lint.py` + `script-lint.ts`, thêm ca vào fixtures (`make_specs.py`, `lint.json`), cập nhật `AUTHORING.md` rồi chép sang `apps/dashboard/public/video-authoring.md`.

### 0.4 Hai bộ dựng phải cùng ra hình
- Dựng bằng GitHub Actions dùng Remotion + Chromium thật: CSS nào cũng chạy.
- Dựng trong trình duyệt dùng `@remotion/web-renderer`: nó **tự vẽ DOM lên canvas, chỉ hỗ trợ một phần CSS**. Code hiện tại đã né (ví dụ gạch chữ dùng `text-decoration: line-through` thay vì gradient, xem `ui/Stage.tsx`). Mọi hiệu ứng mới phải dùng những thuộc tính mà việc S0 xác nhận là chạy được. Thuộc tính chưa xác nhận thì phải có đường lùi (fallback) không làm hỏng hình.
- Bản xem trước (Preview) dùng `@remotion/player` = Chromium thật, nên **xem trước đẹp chưa chắc dựng web đẹp**. Phải kiểm bằng dựng web thật (xem 0.6).

### 0.5 Luật chung về hình
- Thời gian là tuyệt đối trên toàn video (không dùng `Sequence` cho cảnh). Dùng `useTime()`, `useAppear(at)` trong `anim.ts`.
- Kích thước luôn qua `px(n)` của `useLayout()` (thiết kế theo khung 1080), để chạy được cả 9:16, 16:9, 1:1.
- Không có ngẫu nhiên thật (`Math.random`): mỗi khung phải ra giống nhau mỗi lần dựng. Cần "ngẫu nhiên" thì dùng hàm băm theo chỉ số cảnh (`random(seed)` của `remotion` cũng được).
- Vùng an toàn dọc 9:16: chừa ~200 px trên, ~380 px dưới và ~120 px bên phải cho nút của TikTok/Reels.
- Chữ tiếng Việt: font phải có dấu tiếng Việt (gói `@fontsource/<font>/vietnamese-*.css`), và phải được nạp trong `fonts.ts` (có `delayRender`).
- Hiệu năng: dựng web một video 60 giây hiện mất vài phút; việc mới không được làm chậm quá 30%. Tránh `filter: blur()` lớn, bóng đổ mềm nhiều lớp, hàng trăm phần tử chuyển động.

### 0.6 Lệnh kiểm (chạy trước khi đẩy)
```bash
# Studio
cd tools/video/studio && npm test && npx tsc --noEmit && npm run build:web
# Dashboard
cd apps/dashboard && npx tsc --noEmit && npx vitest run && npx eslint app && npx next build && git checkout -- next-env.d.ts
# Python (cần môi trường có numpy; test spec/options/lint không cần giọng)
cd tools/video && python -m unittest tests.test_options tests.test_spec tests.test_lint
# Định dạng (chỉ trên file bạn sửa)
npx prettier --no-config --single-quote --tab-width 4 --print-width 200 --arrow-parens avoid --write <files>
```
Kiểm hình: viết một script Playwright mở một trang HTML tĩnh nạp `apps/dashboard/public/lexvid-web/lexvid.js`, gọi `mountPreview(el, spec)` rồi `seek(t)` và chụp ảnh; và gọi hàm dựng web của `entry.ts` để ra mp4 rồi trích khung bằng `ffmpeg -ss <t> -frames:v 1`. Spec mẫu: lấy ca `"mọi kiểu cảnh"` trong `tools/video/fixtures/specs.json`, xoá trường `audio`. Chromium có sẵn: `require('playwright')`, `chromium.launch()`. Đặt script trong `tools/video/studio/scripts/` để dùng lại (việc S1).

---

## 1. Tổng quan các giai đoạn

| Giai đoạn | Nội dung | Phụ thuộc |
|---|---|---|
| S | Nền móng: kiểm khả năng web-renderer, công cụ chụp hình, hệ "theme" | Không |
| T | Theme, nền, font, hình khối | S |
| M | Chuyển cảnh và chuyển động | S |
| P | Phụ đề | S |
| D | Trang trí, nhấn chữ, sticker | S, T |
| K | Làm đẹp từng kiểu cảnh | S, M |
| C | Khung: thanh tiến trình, số thứ tự, logo, ảnh bìa | S, T |
| V | Biến thể và cú pháp kịch bản cho phong cách | T, M, K |
| Q | Thư viện xem phong cách, kiểm hình tự động | S, T |

Thứ tự làm (mỗi bước là một PR), đã chốt theo quyết định ở mục 4:
1. S0 → S1 → S2 (nền móng)
2. T1 (ba theme Tối, Tối giản, Sổ tay) + T2 phần nền `ke-dong` cho Sổ tay + Q1 đợt đầu + **Q0** (nút đổi nhanh) — đây là đợt người dùng thấy đầu tiên
3. P1 → P2 (phụ đề)
4. M1 → M2 (chuyển cảnh, chuyển động)
5. T3, T4, T5, phần còn lại của T2, T1b
6. C1 → C3 (logo chữ/ảnh) → C2 → C4 → C5
7. K1…K13 (mỗi kiểu cảnh một PR, thứ tự tuỳ ý)
8. D1 → D2 → D4 → D5 → D3, P3, P4
9. M3, M4, M5, V1 → V2 → V3, Q2, Q3, Q4
Các việc trong cùng bước phần lớn làm độc lập được.

Mỗi tuỳ chọn mới phải có mặc định = vẻ hiện tại (để video cũ không đổi), trừ khi ghi "đổi mặc định".

---

## S. Nền móng

### S0. Kiểm web-renderer hỗ trợ CSS nào (bắt buộc làm đầu tiên)
- **Làm gì:** tạo `tools/video/studio/scripts/css-probe/`: một composition nhỏ (hoặc spec dùng cảnh `card`) vẽ một lưới ô, mỗi ô thử một thuộc tính: `linear-gradient`, `radial-gradient`, `repeating-linear-gradient` (giấy kẻ dòng, chấm bi), `clip-path` (circle, polygon), `filter: blur/drop-shadow`, `backdrop-filter`, `-webkit-text-stroke`, `text-shadow` nhiều lớp, `mix-blend-mode`, `mask-image`, SVG inline có `stroke-dasharray/dashoffset` (vẽ nét), SVG `<path>` có fill, `border-style: dashed`, `outline`, emoji (😀 ✅), font khác Inter, `transform: rotate/skew/perspective/rotateY` (lật 3D), `opacity` lồng nhau, `overflow: hidden` + `border-radius` (cắt bo góc), ảnh `<img>` PNG/SVG.
- Dựng **cùng một khung** bằng Chromium (Remotion `render.mjs --still`) và bằng web-renderer (`renderStillOnWeb` trong Playwright), ghép hai ảnh cạnh nhau.
- **Kết quả nộp:** `.agents/web-renderer-css-2026-12.md`: bảng thuộc tính → chạy / chạy sai / không chạy (kèm ảnh so sánh lưu trong `tools/video/studio/scripts/css-probe/out/`, **không commit ảnh lớn**, chỉ một ảnh ghép ≤ 500 KB). Ghi phiên bản `@remotion/web-renderer` (hiện 4.0.545).
- **Xong khi:** mọi việc sau tra được bảng này. Nếu một thuộc tính không chạy, các việc sau dùng cách thay thế ghi trong bảng (ví dụ nền chấm bi bằng SVG thay vì `radial-gradient`).

### S1. Công cụ chụp khung để so sánh
- `tools/video/studio/scripts/snap.mjs`: nhận `--spec <file> --times 1,4.5,9 --out <dir> [--web]`. Không có `--web`: chụp bằng Player/Chromium. Có `--web`: dựng web từng khung (`renderStillOnWeb`). Ra PNG + một ảnh ghép (contact sheet).
- `npm run snap -- ...` trong `package.json`.
- **Xong khi:** README studio có 3 dòng hướng dẫn; chạy được với ca "mọi kiểu cảnh".

### S2. Hệ theme (token) thay cho việc sửa trực tiếp `C`
- Hiện `applyAccent()` sửa thẳng `C.lime` (biến toàn cục). Đổi thành: `theme.ts` xuất kiểu `Theme = { bg, surface, surface2, line, ink, muted, subtle, accent, sky, pink, peach, rose, ok, danger, font, lineW, radius, shadow, captionBg, ... }`, một `ThemeContext`, hook `useTheme()`. `Video.tsx` và `Cover.tsx` tạo theme từ spec (`makeTheme(spec)`) rồi bọc Provider.
- Đổi dần các chỗ dùng `C.x` sang `useTheme().x` (grep `C\.` trong `src/`). Giữ `C` xuất ra như cũ để không vỡ chỗ nào sót, nhưng mọi file trong `scenes/` và `ui/` phải dùng `useTheme()`.
- `Box` đọc `lineW/radius/shadow` từ theme (để có kiểu "mềm" không viền).
- **Không đổi hình:** ảnh chụp trước và sau (S1) của ca "mọi kiểu cảnh" phải giống hệt (so từng pixel hoặc chênh < 0,5%).
- **Test:** `test/spec.test.ts` vẫn qua; thêm test `makeTheme({accent:'sky'}).accent === '#B9D8FF'`.

---

## T. Theme, nền, font, hình khối

### T1. Tuỳ chọn `theme` (bộ phối màu dựng sẵn)
- Đợt đầu chỉ làm `kem` (giữ nguyên), `toi`, `toi-gian`, `so-tay`. `pastel` và `tuong-phan` là việc T1b, làm sau.
- Giá trị (id → tên hiện trên dashboard):
  - `kem` "Giấy kem" (mặc định = hiện tại)
  - `toi` "Tối": nền `#141414`, bề mặt `#1F1F1F`, chữ `#F5F1E8`, viền `#F5F1E8`, nhấn giữ theo `accent`
  - `pastel` "Pastel": nền `#FDF6FF`, viền `#3A3350`, bóng nhạt
  - `tuong-phan` "Tương phản cao": nền trắng, viền đen dày 8, chữ đen, nhấn vàng `#FFE600`
  - `toi-gian` "Tối giản": không viền, không bóng cứng, bo 24, bóng mềm `0 12px 32px rgba(0,0,0,.08)` (nếu S0 cho biết bóng mềm không chạy trên web thì dùng viền mảnh 2 px màu `#E5E0D8`)
  - `so-tay` "Sổ tay": nền giấy kẻ dòng (xem T2), viền xanh mực `#24407A`, chữ mực
- Màu nhấn (`accent`) vẫn chọn riêng và áp lên mọi theme.
- Kiểm tương phản: chữ trên nền và chữ trên ô nhấn đạt WCAG AA (≥ 4,5:1). Ghi số tương phản vào comment cạnh bảng màu.
- Dashboard: trong "Hình", thêm hàng "Phong cách" dạng nút có ô màu nhỏ (như `ACCENTS`).
- Làm đủ 0.3.

### T2. Tuỳ chọn `background` (nền)
- `doi-mau` "Đổi tông theo cảnh" (mặc định, hiện có: `TINTS` trong `Video.tsx`), `tron` "Một màu", `cham` "Chấm bi", `ke-dong` "Giấy kẻ", `luoi` "Lưới ô vuông", `vet-mau` "Vệt màu trôi" (2–3 hình tròn lớn màu nhạt trôi chậm, dịch tối đa 40 px trong cả video), `hat` "Hạt giấy" (nhiễu nhẹ).
- Màu nền lấy từ theme (`toi` thì chấm bi màu sáng mờ…).
- Vẽ bằng SVG hoặc CSS theo bảng S0. Nền phải đứng yên hoặc chuyển rất chậm (không làm rối mắt khi có chữ).
- Khi có video quay (`spec.background`, chế độ cam) thì bỏ qua tuỳ chọn này.
- Chuyển nền giữa cảnh: ở `doi-mau`, màu nền chuyển mượt trong 0,3 s thay vì đổi đột ngột (nội suy màu theo `t`).

### T3. Tuỳ chọn `font`
- `inter` (mặc định), `be-vietnam` "Be Vietnam Pro", `lexend` "Lexend", `nunito` "Nunito", `mono` "JetBrains Mono" (chỉ cho chữ tiếng Anh/mã, kiểm có dấu tiếng Việt chưa; không có thì bỏ).
- Thêm gói `@fontsource/<tên>` (ghim phiên bản chính xác, không `^`), nạp `vietnamese-*` + `latin-*` cho các độ đậm đang dùng (500, 600, 700, 800; font nào thiếu 800 thì dùng 700).
- `fonts.ts`: chỉ chờ (`delayRender`) font đang được chọn; esbuild sao chép file font vào `public/lexvid-web/fonts/` (xem `web/build.mjs`). Kiểm dung lượng bundle tăng bao nhiêu, ghi vào PR.
- Kiểm chữ có dấu khó: "Tiếng Việt Ưu Ở Ữ ặ ỡ".

### T4. Tuỳ chọn `shape` (hình khối)
- `khoi` "Khối viền đậm" (mặc định: viền 6, bóng cứng 8, bo 36), `mem` "Mềm" (viền 0–2, bo 28, bóng mềm/nhạt), `vuong` "Vuông" (bo 8, viền 5, bóng 10), `vien` "Chỉ viền" (viền 4, không bóng).
- Đọc qua theme (S2), áp cho `Box`, bong bóng chat, chip `Mark`, phụ đề.
- Cho phép theme gợi ý shape mặc định (ví dụ `toi-gian` → `mem`) nhưng người dùng chọn lại được. Cách làm: shape có giá trị `auto` là mặc định, `auto` = theo theme. **Chú ý:** `auto` với theme `kem` phải ra đúng `khoi` (để không đổi hình cũ).

### T5. Bảng màu nhấn mở rộng
- Thêm vào `ACCENTS` (cả Python và TS): `vang` `#FFE45C`, `cam` `#FF8A3D`, `hong` `#FF9EC7`, `xanh-duong` `#6AA8FF`, `do` `#FF6B6B`. Giữ id cũ.
- Kiểm chữ đen trên mỗi màu ≥ 4,5:1 (đỏ/xanh dương có thể cần chữ trắng → thêm `accentInk` trong theme).

---

## M. Chuyển cảnh và chuyển động

### M1. Tuỳ chọn `transition` (chuyển cảnh)
- Hiện: mỗi cảnh mờ dần 0,2 s khi cảnh sau bắt đầu (`FADE` trong `Video.tsx`); cảnh mới tự "pop" vào.
- Giá trị: `mo` "Mờ dần" (mặc định), `truot` "Trượt ngang" (cảnh cũ trượt trái ra, cảnh mới trượt từ phải vào), `day-len` "Đẩy lên", `phong` "Phóng to" (cảnh cũ phóng 1→1,08 + mờ, cảnh mới 0,94→1), `lat` "Lật thẻ" (rotateY, chỉ khi S0 cho biết perspective chạy trên web), `quet` "Quét màu" (một dải màu nhấn quét ngang che chỗ đổi cảnh trong 0,35 s), `cat` "Cắt thẳng" (không hiệu ứng).
- Cách làm: trong `Video.tsx` tính cho mỗi cảnh `enter` (0→1 trong 0,35 s đầu) và `exit` (0→1 trong 0,3 s sau `until`), truyền qua một hàm `transitionStyle(kind, enter, exit, layout)` trả `CSSProperties` cho lớp bọc cảnh. Đặt trong file mới `src/transitions.ts`, có test thuần (không React) cho từng loại tại 0, 0,5, 1.
- Chrome (nhãn, thanh tiến trình) và phụ đề **không** chuyển theo cảnh.
- Tiếng động `scene` (whoosh) giữ nguyên thời điểm.
- Ghi chú: hai cảnh chồng nhau trong lúc chuyển. Phần chồng phải ≤ 0,35 s và không làm lệch thời gian hiện mục của cảnh mới (vẫn theo `itemTimes`).

### M2. Tuỳ chọn `motion` (độ "nảy" của chuyển động)
- `nhe` "Nhẹ" (mờ + dịch 16 px, không phóng), `vua` "Vừa" (mặc định = `pop()` hiện tại), `vui` "Vui" (lò xo nảy hơn: damping 9, phóng 0,85→1, xoay ±2°), `manh` "Mạnh" (trượt 120 px + lố 6%).
- Đổi `pop(p)` trong `anim.ts` thành `appearStyle(p, motion, index)` và `useAppear(at)` nhận damping theo motion. Truyền motion qua theme/context để không phải sửa chữ ký mọi cảnh.
- `index` để xen kẽ hướng (mục chẵn từ trái, lẻ từ phải) ở `vui`/`manh`.

### M3. Máy quay trôi nhẹ (Ken Burns)
- Tuỳ chọn bật/tắt `drift` (mặc định tắt). Khi bật, lớp bọc mỗi cảnh phóng từ 1,00 → 1,03 và dịch tối đa 12 px suốt thời gian cảnh. Hướng đổi theo chỉ số cảnh.
- Không áp cho phụ đề và Chrome.

### M4. Nhấn theo nhịp lời đọc
- Khi một mục vừa hiện (tại `itemTimes`), cả khối cảnh "nhún" nhẹ: phóng 1→1,015→1 trong 0,25 s. Bật khi `motion` là `vui` hoặc `manh`.
- Dùng chung `itemTimes` để khớp tiếng "pop".

### M5. Câu mở 1 giây đầu ("hook" đập mắt)
- Cảnh `title` đầu video: chữ tiêu đề vào bằng phóng 1,25→1 + rung nhẹ 2 khung, dòng phụ trượt lên sau 0,35 s (giữ), thêm một gạch dưới màu nhấn tự vẽ dài ra (SVG `stroke-dashoffset` hoặc div `width` 0→100% nếu SVG không chạy trên web).
- Chỉ áp khi cảnh `title` là cảnh đầu.

---

## P. Phụ đề

### P1. Tuỳ chọn `captionLook` (kiểu phụ đề)
- Hiện (`ui/Captions.tsx`): khung bo tròn, tiếng Anh nền màu nhấn, từ đang đọc nền đen chữ nhấn.
- Giá trị:
  - `khung` "Khung" (mặc định, hiện tại)
  - `vien-chu` "Chữ viền" (kiểu TikTok: chữ trắng đậm 800, viền đen 6 px bằng `-webkit-text-stroke` hoặc `text-shadow` 8 hướng, không khung; từ đang đọc đổi sang màu nhấn và to 1,1)
  - `karaoke` "Karaoke" (cả trang hiện mờ 40%, chữ "đổ màu" dần theo từ đã đọc; từ đang đọc gạch chân màu nhấn)
  - `bong-bong` "Bong bóng" (mỗi từ là một viên tròn nhỏ hiện lần lượt như gõ phím)
  - `toi-gian` "Tối giản" (chữ nhỏ 38, xám đậm, nền trắng mờ 85%, không viền, từ đang đọc đậm hơn)
- Nếu `-webkit-text-stroke` không chạy trên web (S0), dùng `text-shadow` nhiều lớp; nếu cả hai đều không, `vien-chu` vẽ chữ lên khung đen bán trong suốt.
- Giữ cách chia trang hiện có (`pagesOf` trong `words.ts`) và luật khoảng cách đã sửa: ô sáng không được chạm chữ bên cạnh (padding < độ rộng dấu cách).

### P2. Vị trí và cỡ phụ đề
- `captionPos`: `duoi` "Dưới" (mặc định, như hiện tại), `giua` "Giữa" (ngay dưới khung cảnh, sát hơn 40 px), `tren` "Trên" (dưới nhãn góc trên). Đổi `captionsTop` trong `layout.ts` theo tuỳ chọn; khi phụ đề ở trên thì khung cảnh dời xuống tương ứng.
- `captionSize`: `nho` 38, `vua` 46 (mặc định), `lon` 56.
- `captionWords`: số từ tối đa mỗi trang 3–8 (mặc định giữ theo `pagesOf` hiện tại). Sửa `pagesOf` nhận tham số; **thay đổi này phải giữ kết quả cũ khi không truyền tham số** (test `timing.test.ts`).

### P3. Nhấn từ khoá trong phụ đề
- Từ tiếng Anh nằm trong cụm được nhấn ở kịch bản (xem D2, cú pháp `*từ*` trong `NÓI:`) thì trong phụ đề hiện màu nhấn + đậm 800 kể cả khi chưa đọc tới.
- Python/TS: `NÓI: {Never say *discuss about*.}` → phụ đề giữ chữ không có dấu `*`, kèm danh sách khoảng ký tự được nhấn (`emph: [[6, 20]]`) trong caption. Giọng AI đọc chữ không có `*`.

### P4. Phụ đề hai dòng Anh–Việt (tuỳ chọn)
- `captionVi`: bật thì dưới câu tiếng Anh có dòng nghĩa tiếng Việt nhỏ. Nguồn nghĩa: cú pháp mới trong kịch bản `NÓI: {Friday works for me.}[Thứ Sáu được đó.]` — phần trong `[...]` ngay sau `{...}` là nghĩa, không đọc. Song song Python/TS + lint (báo khi `[...]` không đứng sau `{...}`).

---

## D. Trang trí và nhấn chữ

### D1. Trang trí quanh khung (`decor`)
- `khong` (mặc định), `it` "Ít", `nhieu` "Nhiều". Vẽ 2–6 hình nhỏ quanh khung cảnh: ngôi sao 4 cánh, nét nguệch ngoạc, mũi tên cong, vòng tròn, dấu "+" — SVG đơn sắc theo màu viền/nhấn của theme, vị trí chọn theo hàm băm chỉ số cảnh (không trùng nội dung: đặt trong dải 60 px quanh mép khung cảnh, ngoài vùng chữ).
- Hình hiện bằng phóng 0→1 lệch 0,1 s mỗi cái, xoay chậm ±8° suốt cảnh.
- Thư mục `src/decor/` với mỗi hình là một component SVG nhỏ (tự vẽ, không lấy hình có bản quyền).

### D2. Nhấn chữ trong dòng `CHỮ:`
- Cú pháp: `*chữ*` → bút dạ quang (nền màu nhấn kéo từ trái sang phải trong 0,4 s, sau khi dòng hiện 0,3 s); `_chữ_` → gạch chân vẽ dần; `~chữ~` → gạch ngang đỏ (như `Struck`).
- Song song: `script.py`/`script.ts` giữ nguyên chuỗi có dấu trong spec (để bộ vẽ tự tách) **hoặc** tách thành mảng đoạn `[{text, mark}]`. Chọn: giữ chuỗi trong spec, tách ở bộ vẽ bằng hàm `parseInline(text)` trong `src/inline.tsx` (có test). Như vậy không phải đổi Python/TS, chỉ cập nhật lint: báo dấu `*`/`_`/`~` lẻ (không đóng).
- Áp cho mọi chỗ vẽ chữ của cảnh (Card, List, Steps, Chat, Email, Dialog, Compare, Quiz, Quote, Outro, Title). Phụ đề không áp (đã có P3).
- Cập nhật `AUTHORING.md` mục 3 + bảng lỗi.

### D3. Sticker / emoji
- Cho phép emoji trong `CHỮ:` hiện đúng màu trên cả hai bộ dựng. Nếu S0 cho biết web-renderer không vẽ emoji màu: dùng bộ SVG emoji tự do giấy phép (Twemoji, CC-BY 4.0, phải ghi nguồn trong `LICENSE`) và thay ký tự emoji bằng `<img>` khi vẽ.
- Thêm dòng kịch bản tuỳ chọn `NHÃN: 🔥 Hay dùng` → một nhãn dán nghiêng 6° ở góc trên phải khung cảnh, hiện sau 0,5 s. Song song Python/TS (trường `sticker` của cảnh, chuỗi ≤ 24 ký tự), schema, lint, AUTHORING.

### D4. Mũi tên chỉ và vòng khoanh
- Ở `wrong-right` và `compare`: khi dòng ✓ hiện, vẽ một vòng khoanh tay (SVG path dashoffset) quanh chữ ✓, hoặc mũi tên cong từ ✗ sang ✓. Bật khi `decor` ≠ `khong`.

### D5. Hiệu ứng ăn mừng khi đúng
- `quiz` lúc lộ đáp án và `wrong-right` lúc hiện ✓: 12–20 mảnh giấy màu (hình vuông/tròn nhỏ) bắn ra từ ô đúng, rơi theo trọng lực trong 0,9 s. Quỹ đạo tính theo công thức tất định (hàm băm). Bật khi `motion` là `vui`/`manh`.

---

## K. Làm đẹp từng kiểu cảnh

Mỗi mục là một PR nhỏ, không đổi lược đồ (trừ khi ghi), chỉ đổi cách vẽ. Phải giữ thời điểm hiện mục theo `itemTimes`.

- **K1 `chat`:** trước mỗi tin của người kia hiện bong bóng "đang gõ…" (3 chấm nhún) 0,5 s; có giờ gửi nhỏ dưới tin cuối ("9:41"); tin của mình có dấu "Đã xem" khi tin kế tiếp hiện. Đầu khung có thanh tên + chấm xanh "đang hoạt động".
- **K2 `email`:** khung giống cửa sổ thư (3 chấm đỏ-vàng-xanh góc trái), dòng thân thư hiện bằng gõ chữ (typewriter: số ký tự tăng theo thời gian đến khi tới mục kế) và con trỏ nhấp nháy; nút "Gửi" ở cuối nhấp vào lúc gần hết cảnh (có tiếng `tap`).
- **K3 `dialog`:** ảnh đại diện tròn có chữ cái đầu (màu theo tên, băm tên ra màu trong bảng theme); người đang nói được phóng nhẹ, người kia mờ 70%.
- **K4 `wrong-right`:** ✗ rung ngang 3 lần khi hiện; dòng ✓ trượt lên thay chỗ; ghi chú hiện như ghi chú dán (nền vàng nhạt, nghiêng 2°).
- **K5 `list`:** 3 biến thể (dùng ở V1): danh sách đánh số trong ô (hiện tại), thẻ xếp chồng lệch nhau, viên nhãn (pill) xếp dòng. Mục mới hiện thì mục cũ mờ 60% để mắt theo mục đang đọc (tuỳ chọn `focus`, mặc định tắt).
- **K6 `steps`:** đường nối vẽ dần tới bước kế; bước đã qua có dấu ✓; bước đang đọc to hơn.
- **K7 `compare`:** hai cột vào từ hai phía; cột phải (cách đúng) viền màu nhấn đậm; giữa có chữ "→".
- **K8 `quiz`:** vòng đếm ngược 3-2-1 quanh câu hỏi trước khi lộ đáp án (kéo dài đúng khoảng từ mục cuối đến `revealAt`); lựa chọn sai mờ đi và nghiêng nhẹ khi lộ đáp án.
- **K9 `number`:** số đếm từ 0 lên giá trị trong 0,8 s (chỉ khi giá trị là số, có thể có `%`, `+`, dấu chấm/phẩy ngăn cách; chữ khác thì giữ nguyên); vòng tròn tiến độ quanh số nếu là `%`.
- **K10 `quote`:** dấu ngoặc kép lớn màu nhấn vẽ trước, câu hiện theo từng từ, tên người nói trượt vào sau.
- **K11 `title`:** xem M5; thêm biến thể "chữ chạy" (tiêu đề hiện từng chữ).
- **K12 `outro`:** câu chốt + mũi tên nhún chỉ xuống/nút "Lưu lại" giả lập có biểu tượng bookmark nhấp nháy; nền chuyển sang màu nhấn ở 0,5 s cuối để video kết thúc gọn.
- **K13 `card`:** thẻ chữ hiện tại đơn điệu: chữ to dần theo độ dài (càng ngắn càng to, 64–110), dòng đầu đậm, các dòng sau nhạt; xoay nhẹ −1°.

---

## C. Khung (chrome), ảnh bìa

### C1. Kiểu thanh tiến trình `progressStyle`
- `thanh` "Thanh trên cùng" (mặc định), `doan` "Chia đoạn theo cảnh" (kiểu Stories: mỗi cảnh một đoạn, có khe 6 px), `cham` "Chấm" (mỗi cảnh một chấm ở mép dưới khung cảnh), `khong` = tắt (gộp với tuỳ chọn `progress` hiện có: giữ `progress` boolean để tương thích, `progressStyle` chỉ có tác dụng khi `progress` bật).

### C2. Số thứ tự mục (`counter`)
- Bật thì video kiểu "5 câu…" hiện huy hiệu "2/5" ở góc trên trái mỗi cảnh có nội dung (bỏ `title`, `outro`). Đếm theo cảnh có lời đọc. Mặc định tắt.

### C3. Logo/thương hiệu góc (`watermark`): chữ hoặc ảnh
- Tuỳ chọn `watermark`: `khong` (mặc định), `chu` (chữ), `anh` (logo ảnh). Kèm `watermarkText` (≤ 20 ký tự, mặc định "Lexica"), `watermarkPos` (`duoi-trai` mặc định, `tren-phai`, `tren-trai`, `duoi-phai`; chú ý vùng an toàn 0.5), `watermarkOpacity` 0,4–1 (mặc định 0,8).
- **Chữ:** chữ đậm 700 cỡ 34 có chấm tròn màu nhấn phía trước, màu theo theme.
- **Ảnh:** người dùng chọn file PNG/SVG/WebP ≤ 200 KB trong bảng "Tuỳ chỉnh dựng". Dashboard đọc file thành data URL (`FileReader.readAsDataURL`) và lưu vào tuỳ chọn `watermarkImage` (chuỗi bắt đầu `data:image/png;base64,` / `data:image/svg+xml;base64,` / `data:image/webp;base64,`). Vì nằm trong options nên nó tự đi theo gói dựng (cả GitHub lẫn trình duyệt) và theo Mẫu dựng trong Supabase, không cần bucket mới. Ảnh vẽ cao 72 px, rộng theo tỉ lệ, tối đa 260 px.
  - `normalize()` (Python) và `normalizeOptions()` (TS): chỉ nhận chuỗi đúng 3 tiền tố trên và độ dài ≤ 280 000 ký tự (≈ 200 KB sau base64); sai thì bỏ (về rỗng) và nếu `watermark` = `anh` mà không có ảnh thì coi như `chu`.
  - SVG có thể chứa script: bộ vẽ chỉ dùng nó trong `<img src>` (trình duyệt không chạy script trong `<img>`), **không** chèn SVG thô vào DOM.
  - localStorage (`dash-video-options`) có giới hạn ~5 MB: 200 KB là ổn, nhưng bọc ghi trong try/catch (đã có).
  - Bảng `dash_video_presets.options` là jsonb, không giới hạn cỡ: thêm vào migration mới một `check (pg_column_size(options) < 400000)` để tránh lưu nhầm file lớn (migration 0011, idempotent, kèm test SQL như các bảng khác trong `supabase/tests/dashboard_access.sql`, và tăng số migration mong đợi trong `supabase/tests/run.sh`).
- Dashboard: nút "Chọn logo…", ảnh thu nhỏ đã chọn, nút "Bỏ logo"; báo lỗi rõ khi file quá 200 KB hoặc sai định dạng.
- Cảnh `title` và ảnh bìa: logo vẫn hiện (nhỏ) để nhận diện, trừ khi `watermark` = `khong`.

### C4. Ảnh bìa theo theme
- `Cover.tsx` dùng theme (S2), font (T3), nền (T2). Thêm 3 bố cục bìa: `khoi` (hiện tại, hai khối màu nghiêng), `chu-lon` (chữ khổng lồ chiếm 70% khung, một từ được nhấn màu: từ trong `*…*` của tiêu đề hoặc từ dài nhất), `khung-hinh` (lấy một khung đẹp của video: cảnh có nhiều mục nhất, ở thời điểm mục cuối hiện, thu nhỏ 80% đặt nghiêng trên nền màu nhấn + tiêu đề phía trên). Tuỳ chọn `coverLayout`.

### C5. Vùng an toàn trong bản xem trước
- Nút "Hiện vùng nút TikTok" trong `noi-dung/Preview.tsx`: phủ một lớp mờ lên vùng nút phải/dưới để biết chữ có bị che không. Chỉ ở xem trước, không vào video.

---

## V. Biến thể và phong cách theo cảnh

### V1. Tự động đổi biến thể (`variety`)
- Mỗi cảnh có 2–3 biến thể bố cục (K5 cho list; chat: căn giữa/khung điện thoại; steps: dọc/ngang; compare: hai cột/hai dòng trên-dưới…). `variety`: `tat` (mặc định, luôn biến thể 0), `tu-dong` (chọn theo `hash(title + chỉ số cảnh)` nên hai video khác nhau trông khác nhau, cùng video dựng lại thì giống nhau).
- Mỗi component cảnh nhận `variant: number` qua context; spec không đổi.

### V2. Dòng `DÁNG:` trong kịch bản (phong cách riêng cho một cảnh)
- Cú pháp: `DÁNG: thẻ` / `DÁNG: tối` / `DÁNG: nghiêng`… Một dòng, các từ khoá cách nhau dấu phẩy. Từ khoá: tên biến thể (`thẻ`, `nhãn`, `ngang`, `điện thoại`), nền riêng của cảnh (`tối`, `nhấn` = nền màu nhấn), `to` (chữ to hơn 15%), `nghiêng` (xoay khung −2°).
- Song song `script.py`/`script.ts` (trường `look: string[]` của cảnh), `spec.py`/`video-spec.ts` (đưa vào spec cảnh), `spec.ts` (schema `look: z.array(z.string()).optional()`), lint (báo từ khoá không biết, gợi ý từ gần nhất), fixtures, `AUTHORING.md` (bảng từ khoá + ví dụ), nút "Chèn cảnh" không cần đổi.

### V3. Gợi ý phong cách cho AI viết kịch bản
- `AUTHORING.md`: thêm mục "Phong cách": khi nào dùng `DÁNG:`, `*nhấn*`, `NHÃN:`; tối đa 1 cảnh `DÁNG: tối` mỗi video; không nhấn quá 1 cụm mỗi dòng. Chép sang `public/video-authoring.md`.

---

## Q. Công cụ chọn và kiểm phong cách

### Q0. Nút đổi phong cách nhanh trên UI (bắt buộc, theo quyết định 2)
- Ngay trên khối "Làm video: chọn cách bạn dựng" trong `ContentEditor.tsx` (hàm `Exports`), **ngoài** phần gập "Tuỳ chỉnh dựng", thêm hàng **"Phong cách:"** gồm các nút lớn, mỗi nút có ô màu minh hoạ nhỏ: "Mặc định" và các mẫu có sẵn của Q1 đã làm xong (lúc đầu chỉ "Mặc định", "Tối", "Tối giản", "Sổ tay"). Bấm một nút = áp mẫu ngay, bản xem trước cập nhật ngay.
- Nút đang dùng được tô đậm. Nếu người dùng đã chỉnh tay khác mẫu, hiện nhãn "Đã chỉnh tay" và nút "Về mặc định" luôn thấy được (không phải mở phần gập).
- Đi cùng phần gập "Tuỳ chỉnh dựng" để chỉnh chi tiết; "Mẫu dựng" (#246) vẫn ở trong đó.
- Mỗi lần thêm một theme/mẫu có sẵn mới thì thêm nút ở đây (danh sách lấy từ `BUILT_IN_PRESETS`, không viết cứng hai nơi).

### Q1. Mẫu dựng có sẵn (preset hệ thống)
- Ngoài mẫu người dùng tự lưu (#246, bảng `dash_video_presets`), thêm các mẫu cố định (đợt đầu: "Mặc định", "Tối", "Tối giản", "Sổ tay"; làm thêm khi xong các việc liên quan) trong code (`video-options.ts`, `BUILT_IN_PRESETS`): "Mặc định", "Sạch sẽ" (toi-gian + font be-vietnam + captionLook toi-gian), "TikTok sôi động" (vui + vien-chu + decor nhieu + transition truot + drift), "Đêm" (toi + accent tím + karaoke), "Sổ tay" (so-tay + font nunito + ke-dong). Hiện đầu danh sách "Mẫu dựng" với nhãn "(có sẵn)", không xoá/cập nhật được.

### Q2. Trang "Xem các phong cách"
- Trong `BuildOptions.tsx`, nút "Xem thử các phong cách" mở một lưới 2×N bản xem trước nhỏ (`mountPreview`) của cùng kịch bản đang mở, mỗi ô một mẫu có sẵn, dừng ở cùng một thời điểm (chọn cảnh có nhiều mục nhất). Bấm một ô = áp mẫu đó. Chỉ tạo Player khi mở (tốn bộ nhớ).

### Q3. Kiểm hình tự động trong CI
- Test studio mới: với mỗi theme × một vài thời điểm, dựng khung bằng Chromium (`render.mjs --still`), kiểm ảnh không rỗng (đã có `png()` trong `test/render.test.mjs`) và không có lỗi console. **Không** so pixel với ảnh mẫu trong CI (dễ vỡ do font hệ thống); so pixel chỉ chạy tay bằng S1.
- Giới hạn thời gian: toàn bộ thêm ≤ 3 phút CI.

### Q4. Đo hiệu năng dựng web
- Script `scripts/bench-web.mjs`: dựng web ca "mọi kiểu cảnh" với mẫu "Mặc định" và "TikTok sôi động", in thời gian. Ghi kết quả vào PR của mỗi việc ở M và D.

---

## 2. Những việc chưa nên làm (và lý do)
- Nhạc nền nhịp theo beat: chờ #249 (người dùng tải nhạc lên). Không đóng gói nhạc sẵn (quyết định của chủ dự án).
- Nhân vật/mascot hoạt hình: cần thiết kế hình riêng; chưa có.
- Hình động Lottie: cần thêm `@remotion/lottie` và file JSON; chưa rõ web-renderer có hỗ trợ không. Để sau S0, nếu chạy thì thành một việc riêng.
- 3D (`@remotion/three`): nặng, dựng web gần như chắc chắn không chạy.
- AI tự chọn phong cách theo nội dung: để sau khi có V1–V2 và vài video thật để so.

## 3. Định nghĩa "xong" cho mọi việc
1. Mặc định không đổi hình cũ (trừ khi việc ghi rõ), kiểm bằng S1 trước/sau.
2. Chạy được trên cả ba khổ 9:16, 16:9, 1:1 (chụp mỗi khổ một khung).
3. Dựng web cho ra hình đúng (hoặc có đường lùi ghi trong PR) — kèm ảnh khung trích từ mp4 dựng web.
4. Đủ các bước 0.3 nếu thêm tuỳ chọn; fixtures đã tạo lại; test hai bên qua.
5. `npm run build:web` đã chạy và bundle mới được commit (`apps/dashboard/public/lexvid-web/`).
6. PR mô tả bằng tiếng Việt: làm gì, kiểm gì (kèm ảnh), chưa kiểm gì.

## 4. Issue trên GitHub
Mỗi đợt ở mục 1 là một issue (có danh sách việc con): #262 (1/9 nền móng), #263 (2/9 ba theme + nút đổi nhanh), #264 (3/9 phụ đề), #265 (4/9 chuyển động), #266 (5/9 font, hình khối, màu, nền), #267 (6/9 khung, logo, bìa), #268 (7/9 từng kiểu cảnh), #269 (8/9 trang trí, nhấn chữ), #270 (9/9 biến thể, DÁNG:, công cụ kiểm). Làm xong một ô thì đánh dấu ô đó trong issue; PR ghi "Phần của #26x".

## 5. Quyết định của chủ dự án (2026-12-06)
1. **T1 làm cả ba theme trước:** `toi` (Tối), `toi-gian` (Tối giản), `so-tay` (Sổ tay). `pastel`, `tuong-phan` làm sau (việc T1b).
2. **Giữ mặc định như hiện tại**, nhưng phải có **nút trên UI để đổi phong cách dễ dàng**: xem Q0 (bắt buộc, làm cùng đợt với T1).
3. **Logo góc: khi thì chữ, khi thì logo ảnh**: C3 làm cả hai chế độ (xem C3 đã sửa).
