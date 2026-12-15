# Lexica: rà artwork (issue #217)

Mới là rà soát và đề xuất, **chưa vẽ hàng loạt**: issue ghi rõ chủ dự án phải duyệt phong cách trước.

## Hiện có

- Bộ trang trí vẽ tay `app/components/brand/Decor.tsx` (Burst, Sparkle, Squiggle, Star, Heart, Crown, Stamp, Smiley, PeekEyes, Cloud, Rainbow...), 16 icon game (`GameIcon`), icon chủ đề (`TopicIcon`), `WordFan`.
- Hướng B "Thẻ sưu tầm": phẳng 2D, viền đen dày, bóng cứng, không gradient.

## Chỗ còn chung chung (đã đối chiếu code)

| Chỗ | Hiện tại | Ghi chú |
|---|---|---|
| Màn trống | Đã dùng Decor ở Từ của tôi, Buddy, Bắt gặp, Chấm bài; **Thống kê** vừa đổi từ khung nét đứt sang `EmptyState` + PeekEyes | Còn lại ổn |
| Icon điều hướng và hàng menu | `lucide-react` (nét mảnh, rất chung) | Khác hẳn phong cách viền dày của game |
| Nhân vật | Chỉ có Smiley và PeekEyes, không có nhân vật có tên, tính cách | Chỗ lớn nhất để "độc đáo" |
| Thành tích, mốc, ăn mừng | Burst, Star, Crown dùng lại nhiều nơi giống nhau | Thiếu hình riêng cho từng mốc |
| Ảnh mở đầu, onboarding | Chữ và Decor | Chưa có minh hoạ cảnh |
| Thẻ từ | Màu và icon theo chủ đề | Chưa có hình minh hoạ riêng cho từng từ |

## Đề xuất (cần duyệt)

1. **Một nhân vật chính** (tên, hình, 5 biểu cảm: vui, nghĩ, buồn, ăn mừng, ngủ), dùng lại ở màn trống, ăn mừng, onboarding, Buddy.
2. **Bộ icon điều hướng và menu** vẽ cùng nét viền dày với icon game (khoảng 20 cái).
3. **Hình cho mốc**: mỗi mốc chuỗi/từ một huy hiệu (xem `lib/statsStory.ts`, các mốc 3, 7, 14, 30...).

Làm theo lô nhỏ, mỗi lô một khu vực, bắt đầu bằng nhân vật (ảnh hưởng nhiều nhất).

## Cần bạn quyết

- Có nhân vật chính không, và hướng nào (động vật, vật thể, người)?
- Ai vẽ: mình dựng SVG phẳng theo Decor hiện có, hay bạn đưa hình?
