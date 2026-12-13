# Motion Studio Rules

Bộ quy tắc bắt buộc cho skill `motion-graphics-studio`. Dùng cả khi thiết kế lẫn khi chấm điểm ở Bước 5.

## 1. Chống AI Slop

- CẤM chữ căn giữa đơn điệu trên nền gradient tím/xanh mặc định.
- CẤM chuyển động `linear` (trừ loop xoay liên tục hoặc thanh tiến độ).
- CẤM nhồi chữ: tối đa ~12 từ trên màn hình mỗi cảnh, một ý chính mỗi cảnh.
- CẤM đổ bóng/glow/blur tràn lan, emoji làm icon, stock gradient blob không liên quan thương hiệu.
- Màu, font, UI chỉ lấy từ `brand.md`.
- Mỗi cảnh phải có một "hero" thị giác (UI mockup, đồ họa vector, con số lớn…), không chỉ là câu chữ.

## 2. Easing & Physics

- Vào cảnh (ease-out mạnh): `cubic-bezier(0.16, 1, 0.3, 1)`.
- Ra cảnh (ease-in): `cubic-bezier(0.7, 0, 0.84, 0)`.
- Di chuyển trong cảnh (ease-in-out): `cubic-bezier(0.65, 0, 0.35, 1)`.
- Nhấn mạnh: overshoot nhẹ `cubic-bezier(0.34, 1.56, 0.64, 1)` hoặc spring (stiffness ~170, damping ~18, mass 1).
- Anticipation: lùi nhẹ 4–8% trước khi lao tới. Follow-through: vượt và lắng lại ~100–200ms.
- Stagger phần tử 40–90ms, không cho mọi thứ xuất hiện cùng lúc.
- Thời lượng animation phần tử: 350–700ms; chuyển cảnh: 400–800ms.

## 3. Nhịp điệu (Pacing)

- Mỗi cảnh 1.5s–3.5s; cảnh mở và cảnh kết có thể dài hơn một chút.
- Có breathing room: ≥ 300ms tĩnh sau khi thông tin chính hiện xong.
- Thay đổi tốc độ cảnh (nhanh–chậm xen kẽ), tránh nhịp đều như máy.
- Cắt/chuyển cảnh nên rơi vào nhịp thoại hoặc nhịp nhạc; cuối câu thoại là điểm chuyển hợp lý.
- Chuyển cảnh có chủ đích (mask reveal, match cut, shared-element), không dùng fade lặp lại.

## 4. Bố cục (Layout)

- Dùng lưới (ví dụ 12 cột, lề an toàn ≥ 6% mỗi cạnh), căn chỉnh theo trục rõ ràng, không đặt chữ ngẫu hứng.
- Phân cấp thị giác: một tiêu điểm chính, tối đa hai cấp phụ. Tỉ lệ cỡ chữ giữa tiêu đề và phụ ≥ 2:1.
- Khoảng trắng rộng rãi; không lấp đầy khung hình.
- Kết hợp UI mockup thật từ `brand.md`, micro-interactions (hover, toggle, typing), cursor animation (di chuyển theo đường cong, có click ripple), đồ họa vector sắc nét (SVG, không raster mờ).
- Typography: độ tương phản ≥ 4.5:1, cỡ chữ tối thiểu ~40px ở 1080p, tối đa hai font.

## 5. Tiêu chí chấm điểm (Bước 5)

Chấm 1–10 mỗi tiêu chí, nêu bằng chứng (cảnh + timestamp):

| # | Tiêu chí | Đạt 8+ khi |
|---|----------|-----------|
| 1 | Bố cục & Khoảng trắng | Lưới rõ, có tiêu điểm, không chật |
| 2 | Độ rõ Typography | Đọc được trong ≤ 1s, tương phản đủ |
| 3 | Nhất quán thương hiệu | Chỉ dùng màu/font/UI trong `brand.md` |
| 4 | Độ mượt & Nhịp điệu | Easing tự nhiên, nhịp biến thiên, transition có chủ đích |
| 5 | Khớp Voiceover | Hình chạm đúng từ khóa, lệch ≤ 100ms |

Phải nêu ≥ 3 lỗi cụ thể mỗi vòng, sửa, render lại, tối thiểu 2 vòng.
