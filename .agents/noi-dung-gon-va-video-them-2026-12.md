# Kế hoạch: tab Nội dung gọn hơn + 3 việc thêm cho video (2026-12-04)

**Yêu cầu (04/12):** làm việc 1, 2, 3 trong `video-cong-cu-them-2026-12.md`, tìm thêm việc cùng loại, và sửa tab Nội dung trong dashboard.

## Dashboard

| Việc | Cách làm |
|---|---|
| Bảng gọn | Thẻ nhỏ lại, mỗi cột hiện 5 thẻ, có nút "xem thêm N". Thêm kiểu xem **Danh sách**, mỗi nội dung một dòng. Kiểu xem được nhớ trong trình duyệt. |
| Sidebar đóng được | Nút thu gọn, còn icon (rộng 64px), được nhớ trong trình duyệt. |
| Mở nội dung | Hộp thoại lớn gần đầy trang thay cho drawer. Màn rộng chia 2 cột: bên trái soạn nội dung, bên phải các bước, nơi đăng và bản làm lại. |
| File tải về | Mỗi file có một ô giải thích: để làm gì, khi nào cần, bước tiếp theo. Gói dựng có sẵn lệnh để chép. |
| Bỏ "Thẻ Lexica dùng" | Gỡ khỏi form. Cột `card_refs` trong DB giữ nguyên, không cần migration. |

## Video (tools/video/studio)

1. **Phụ đề sáng từng chữ.** Mỗi câu phụ đề được chia thành từng chữ, giờ của mỗi chữ ước theo số ký tự (gần đúng). `@remotion/captions` `createTikTokStyleCaptions` cắt câu dài thành trang ngắn. Chữ đang nói được tô sáng. Muốn kiểu cũ thì dùng `captionStyle: "line"`.
2. **Tiếng động UI.** Dùng Kenney *Interface Sounds*, CC0. kenney.nl bị chặn trong môi trường này nên lấy từ bản đóng gói trên GitHub `Calinou/kenney-interface-sounds`, có kèm LICENSE gốc của Kenney. Chỉ chép 5 file vào repo, khoảng 0,2 MB. Tiếng phát khi một ý hiện ra (dùng chung giờ với hình), khi đổi cảnh, khi chạm trong cảnh quay app, và khi hiện câu đúng/sai. Tắt bằng `sfx: false`.
3. **Ảnh bìa.** Thêm composition `Cover` và dựng bằng `renderStill`. `lexvid` xuất thêm `<tên>.cover.png` cạnh mp4.

### Tìm thêm (chưa làm, xếp theo lợi ích / công sức)

- **Thanh tiến độ** mảnh ở mép video. Không cần thư viện. Làm luôn trong đợt này.
- **Chuyển cảnh kiểu trượt hoặc lau** bằng `@remotion/transitions` (cùng bản 4.0.545). Timeline hiện tại không dùng Sequence, nên phải sửa cách xếp cảnh. Để sau.
- **Hình người Open Peeps (CC0)** cho cảnh hội thoại (đã ghi ở tài liệu trước).

## Thứ tự

Dashboard (bỏ trường thẻ, file tải về, hộp thoại, bảng, sidebar) → phụ đề → tiếng động → ảnh bìa + thanh tiến độ. Mỗi việc một issue, cùng PR #184.

## Nguồn (đọc 04/12/2026)

- https://www.remotion.dev/docs/captions/create-tiktok-style-captions
- https://www.remotion.dev/docs/transitions
- https://github.com/Calinou/kenney-interface-sounds (LICENSE.txt: "Interface Sounds (1.0)… License: CC0"), https://kenney.nl/assets/interface-sounds
