# Dựng trên trình duyệt (`@remotion/web-renderer`): CSS nào chạy

Ngày đo: 2026-12-06. Phiên bản: `@remotion/web-renderer` 4.0.545, Chromium của Playwright trong môi trường cloud. Việc S0 của `.agents/style-video-plan-2026-12.md` (issue #262).
Độ tin cậy: **cao** cho "chạy / không chạy" (mình xem tận mắt ảnh từng ô); **trung bình** cho các chênh lệch nhỏ về kích thước (đo bằng mắt và độ lệch điểm ảnh trung bình, không có ngưỡng cố định).

## Cách đo
Mỗi ô là một mẫu CSS 300×300 (`tools/video/studio/scripts/css-probe/probe.tsx`). Cùng ô được vẽ hai lần:
1. bằng chính Chromium (đây là cách Remotion dựng trên GitHub Actions và bản xem trước dùng);
2. bằng `renderStillOnWeb` (đây là "Dựng trên máy này" trong dashboard).
Chạy lại: `node scripts/css-probe/build.mjs && NODE_PATH=$(npm root -g) node scripts/css-probe/run.cjs` trong `tools/video/studio`; kết quả vào `scripts/css-probe/out/` (không commit). Hai ảnh so sánh đã commit: `scripts/css-probe/ket-qua-1-so-sanh.png`, `ket-qua-2-thay-the.png` (trái = Chromium, phải = dựng web).

## Kết quả

### Chạy đúng (dùng thoải mái)
`linear-gradient` (kể cả điểm dừng cứng `#a 0 50%, #b 50% 100%`), `clip-path` (circle, polygon), `filter: drop-shadow`, `box-shadow` (cứng và mềm), `-webkit-text-stroke`, `text-shadow` nhiều lớp, `mix-blend-mode`, SVG inline (path, polygon, line, `stroke-dasharray/dashoffset`, `<pattern>`, `<radialGradient>`), `outline`, emoji màu (🔥✅😀), font Inter có dấu tiếng Việt, `backdrop-filter`, `<img src="data:image/svg+xml;base64,…">`, `letter-spacing` + `text-transform`, `text-decoration: line-through` có màu và độ dày, `display: inline-block` + nền + bo góc, `opacity` lồng nhau, `overflow: hidden` + `border-radius` **khi không có viền**, `background-clip: text` (chữ chuyển màu), `transform: rotate`, `scaleX`.

### Chạy sai hoặc không chạy (có cách thay)
| Thuộc tính | Hiện tượng trên dựng web | Cách thay |
|---|---|---|
| `radial-gradient` | Vẽ **trống** (không báo lỗi) | SVG `<radialGradient>` trong `<svg><rect fill="url(#g)"/></svg>` |
| `conic-gradient` | Vẽ trống | Vẽ bằng SVG (path hình quạt) |
| `repeating-linear-gradient` | Vẽ sai (một dải màu đặc phai dần) | SVG `<line>` lặp bằng `Array.from`, hoặc `<pattern>` |
| Nền chấm bi bằng `radial-gradient` + `background-size` | Vẽ sai (một chấm ở góc) | SVG `<pattern>` với `<circle>` |
| `mask-image: radial-gradient(...)` | **Báo lỗi** `Unsupported mask-image layer` và làm hỏng cả khung dựng | Bỏ mask; dùng `clip-path: circle()` |
| `background-image: url("data:image/svg+xml…")` | **Báo lỗi** (cả khung hỏng) | Đặt `<img>` hoặc `<svg>` thật làm lớp nền |
| `transform` có `skew` | Không skew (chỉ xoay) | Tránh skew |
| `perspective` + `rotateY` (lật 3D) | Không có phối cảnh, chỉ co ngang như `scaleX` | Dùng `scaleX` từ 1 → 0 → 1 để giả lật thẻ |
| `overflow: hidden` + `border-radius` **có `border`** | Viền và cắt bị lệch ở mép | Không đặt viền trên khung cắt; viền vẽ bằng phần tử bọc ngoài |
| `filter: blur()` | Mờ **ít hơn** nhiều so với Chromium (khoảng nửa) | Nhân bán kính mờ gấp ~2 nếu muốn giống; kiểm bằng ảnh chụp |
| `border-style: dashed` | Nét đứt khác nhịp một chút | Chấp nhận, hoặc vẽ bằng SVG `stroke-dasharray` |
| Phần tử có viền + `transform` (rotate/scale) | Kích thước khung hình sau biến đổi nhỏ hơn Chromium vài chục phần trăm trong ô thử | Với phần tử cần chính xác kích thước, đặt `box-sizing: border-box` và kiểm lại; chưa rõ nguyên nhân (**chưa kiểm sâu**) |

### Quy tắc cho các việc sau trong kế hoạch
1. **Cấm** dùng: `radial-gradient`, `conic-gradient`, `repeating-*-gradient`, `mask-image`, `background-image: url(data:…)`, `skew`, `perspective`/`rotateY` trong code vẽ video. Dùng cột "Cách thay".
2. Một thuộc tính không được hỗ trợ có thể làm **cả khung dựng báo lỗi** (không chỉ vẽ sai). Vì vậy mọi hiệu ứng mới phải được dựng thử bằng dựng web trước khi merge (xem S1 `snap.mjs --web`).
3. Bản xem trước (Player) và dựng trên GitHub dùng Chromium thật nên **không** phát hiện được các lỗi trên: chỉ dựng web mới lộ ra.
4. Nền (T2): chấm bi, giấy kẻ, lưới = SVG `<pattern>` hoặc `<line>`; vệt màu trôi = phần tử tròn `border-radius: 50%` có `filter: blur()` (nhớ nhân bán kính); hạt giấy = SVG `feTurbulence` **chưa thử**, S2/T2 phải thử trước khi dùng.
5. Phụ đề viền chữ (P1 `vien-chu`): `-webkit-text-stroke` và `text-shadow` nhiều lớp đều chạy; dùng `text-shadow` cho chắc.
6. Chữ chuyển màu (`background-clip: text`) chạy được: dùng cho tiêu đề nếu cần.
7. Emoji và sticker (D3): emoji màu chạy được; **chưa kiểm** trên máy Windows/macOS của người dùng (font emoji do hệ điều hành cấp). Nếu cần giống nhau mọi máy thì dùng bộ SVG.
8. Lật thẻ (M1 `lat`): chỉ làm bằng `scaleX`.

## Chưa kiểm (ghi để khỏi nhầm là đã biết)
`feTurbulence`/`feGaussianBlur` trong SVG, `clip-path: path()`, phông khác Inter, `text-stroke` với `paint-order`, hiệu năng khi dựng cả video (S0 chỉ kiểm khung tĩnh), cùng thuộc tính trong Firefox/Safari (dựng web chỉ chạy trên Chrome/Edge theo `entry.ts`).
