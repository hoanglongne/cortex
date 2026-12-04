# Hệ thống quản lý nội dung marketing (2026-12-03)

**Ở đâu:** dashboard.cortexlearn.app → tab **Nội dung**. Database: migration `supabase/migrations/0005_dashboard_content.sql`.
**Nguyên tắc giữ nguyên:** bạn tự đăng từ tài khoản của mình. Dashboard **không đăng, không gửi gì ra ngoài**; nó chỉ lên kế hoạch, giữ bản nháp, nhắc lịch và ghi số.

## Một nội dung đi qua các bước

| Bước | Làm gì | Ở đâu trong tab Nội dung |
|---|---|---|
| Ý tưởng | Ghi hết, kể cả ý dở. Nguồn: thẻ câu chêm (`apps/lexica/app/data/talkCards.ts`), comment, lời người học | Kế hoạch → ô "Ý tưởng mới" |
| Đang làm | Viết, quay, dựng; tích từng bước trong danh sách của định dạng | Mở nội dung → Các bước |
| Chờ duyệt | Đọc lại lần cuối, nhất là tiếng Anh. Bản nháp Claude viết luôn nằm ở đây | Kế hoạch → cột Chờ duyệt |
| Sẵn sàng | Thêm lần đăng: kênh + ngày | Mở nội dung → "Đăng ở đâu, khi nào" |
| Đã đăng | Bấm "Đã đăng hôm nay"; sau 24–48 giờ ghi số | Lịch đăng, Số liệu |
| Làm lại | Bài có tín hiệu → "Tạo bản mới" sang định dạng khác | Mở nội dung → "Làm lại sang định dạng khác" |

## 4 định dạng

| Định dạng | Đăng ở | Khổ, độ dài | Thời gian làm (ước lượng) |
|---|---|---|---|
| Bài viết | Facebook group, Threads | 40–120 chữ | ~20–30 phút |
| Ảnh / carousel | Facebook, Instagram, Threads | 1080×1080 hoặc 1080×1350, ≤5 ảnh | ~10–20 phút/ảnh khi có khung Canva |
| Video ngắn | TikTok, Reels, YouTube Shorts | Dọc 9:16, 20–45 giây, luôn có phụ đề | ~1–2 giờ |
| Video dài | YouTube | Ngang 16:9, 5–12 phút, thumbnail 1280×720 | ~4–8 giờ |

**Mức tin cậy: thấp.** Các con số độ dài, thời gian là kinh nghiệm chung, **chưa đo trên Lexica**. Khi mỗi định dạng có ~15 lần đăng, xem tab Số liệu (theo định dạng, kênh, chủ đề) và sửa bảng này theo số của mình.

Video có trường riêng: câu mở 3 giây, kịch bản (có khung mẫu cho câu chêm), độ dài, link file (Drive/Canva; dashboard không lưu file), và số đo riêng: chia sẻ, lưu, % xem trung bình.

**Dựng video (cập nhật 04/12/2026):**
1. Trong kịch bản, câu tiếng Anh để trong `{ }`.
2. Editor có Teleprompter (chế độ "Thu tiếng Việt" chỉ hiện phần bạn đọc), "Tải phụ đề (.srt)" và "Tải gói dựng".
3. Công cụ `tools/video` (hướng dẫn: `tools/video/README.md`, plan: `cong-cu-video-plan-2026-12.md`) có hai chế độ:
   - `faceless`: giọng bạn thu + câu Anh đọc bằng Kokoro, ra video chữ trên nền;
   - `cam`: video bạn quay, máy cắt khoảng lặng, gắn chữ và phụ đề.
   - Hình do Remotion vẽ (`tools/video/studio`). Mỗi đoạn kịch bản chọn kiểu cảnh bằng `KIỂU:`: tin nhắn, thư, hội thoại, sai đúng, danh sách, hình, mở đầu, kết. Ảnh mẫu ở `tools/video/catalog/README.md`.
   - Thêm 2 kiểu video: **slide giải thích** viết bằng file `.md`; **giới thiệu tính năng** quay thẳng từ app Lexica bằng Playwright (`tools/video/flows/README.md`, lệnh `demo`). Plan: `bo-may-video-plan-2026-12.md`.
4. Giọng Việt AI đã thử và bỏ (`faceless-thu-2026-12.md`).

## Luật đăng dashboard tự kiểm (tab Lịch đăng)

Lấy từ `noi-dung-cau-chem-2026-12.md`:
- Mỗi **nhóm** Facebook tối đa 1 bài / 7 ngày (không áp cho tài khoản, kênh của mình).
- Không đăng **một nội dung** vào nhiều nơi trong **cùng một ngày**.
- Nhóm đánh dấu **cấm link** mà bài có link → cảnh báo.
- Đã đăng ≥1 ngày mà **chưa ghi số** → nhắc (cả ở Tổng quan).
- Lên lịch mà **quá ngày** chưa đánh dấu đã đăng → nhắc.

Link về app luôn có `?src=` theo nền tảng: `fb`, `tt` (TikTok), `th` (Threads), `yt` (YouTube), `ig` (Instagram). Tab Người cũng có các nguồn này.

## Lời người học

Tab **Lời người học**: chép nguyên văn comment, câu trong phỏng vấn, tin nhắn; gắn "ý chính" (ví dụ "sợ nói sai", "câu chêm kỳ"). Đây là nguồn cho mục Customer Language trong `product-marketing.md`. Một người nói thì chỉ là **theo dõi**; ≥5 người cùng ý trong một phân khúc mới đưa vào định vị.

## Lưu ý về thời gian (quan trọng)

Mảng nội dung có **3–4 giờ/tuần** (`marketing-ideas-2026-11.md`). Hệ thống hỗ trợ video, nhưng **kế hoạch hiện tại vẫn là Facebook group bằng bài viết**; chưa có quyết định làm video. Một video dài ăn hết giờ của cả tuần. Gợi ý thứ tự nếu muốn thử video: bài viết có nhiều comment → làm lại thành 1 video ngắn → khi có 3–5 video ngắn cùng chủ đề có tín hiệu mới gộp thành video dài. Muốn đổi kế hoạch thì ghi vào Sổ quyết định.

## Đã nạp sẵn

6 bài nháp bản 2 (`noi-dung-cau-chem-2026-12.md`) ở cột **Chờ duyệt**, kèm mã thẻ Lexica và chủ đề. Chưa có kênh nào: bạn thêm 3–5 nhóm ở tab **Kênh** (ghi luật nhóm, có cho link không).
