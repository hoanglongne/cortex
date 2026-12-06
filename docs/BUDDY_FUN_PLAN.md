# Buddy: làm cho vui hơn (issue #214)

Chỉ là plan, chưa có code. Nối tiếp `docs/BUDDY_PLAN.md` (issue #100).

## 1. Đã làm gì, người dùng chạm tới gì

Đã làm gần hết kế hoạch #100: "Hôm nay bạn học gì", tặng từ, đố nhau, mục tiêu nhóm tuần, khiên, giờ học chung, nhờ đặt câu, cột mốc chung, chặn bạn. Chưa làm: chơi thời gian thực (F), tên nhóm (H).

**Chưa có số liệu thật** về việc người dùng chạm tới cái nào. Các sự kiện đo đã gửi (`buddy_view`, `buddy_gift_sent`, `buddy_quiz_sent`, `buddy_shield`, `buddy_date_checkin`...) nhưng chưa ai đọc. Việc rẻ nhất, nên làm trước: kéo số liệu 14 ngày gần nhất của các sự kiện này.

**Giả thuyết vì sao vẫn chưa vui** (chưa kiểm chứng): hầu hết thứ đang có là việc *phải làm* (đặt câu, hẹn giờ, nhiệm vụ nhóm), ít thứ *bật cười* hay *thấy mình được chú ý* trong vài giây. Phần lớn người dùng có 0–1 bạn, nên mọi thứ cần bạn đều trống.

## 2. Năm ý làm Buddy vui

| # | Ý | Vì sao vui | Chi phí | Rủi ro |
|---|---|---|---|---|
| 1 | **Ăn mừng mốc của bạn**: bạn đạt mốc (thuộc 100 từ, chuỗi 7 ngày, thắng thách đấu) thì ở Hôm nay hiện một dòng, chạm một lần là gửi pháo giấy có tên mình | Được chú ý đúng lúc, chạm 1 lần, hai chiều | S. Mốc đã có sẵn trong `daily_activity`, thêm 1 bảng phản ứng nhỏ | Thấp. Chỉ gửi cho bạn đã kết |
| 2 | **Biểu cảm trên từ**: ở "Hôm nay bạn học gì", chạm một từ để thả 😮 / 😂 / 🤯 ("từ này kỳ vậy!"). Bạn thấy ai phản ứng với từ nào | Chuyện để nói, rất nhẹ, biến danh sách từ thành thứ để chơi | S | Thấp. 3 biểu tượng cố định, không gõ chữ |
| 3 | **Từ bí mật**: mình giấu một từ, cho 3 gợi ý (nghĩa, chữ cái đầu, câu có chỗ trống), bạn đoán trong 3 lần, không cùng lúc | Trò đố do bạn bè tạo, mang tính cá nhân hơn "Đố nhau" 5 từ | M. Dùng lại cơ chế đố nhau, thêm màn gợi ý | Gợi ý tự do cần lọc; dùng gợi ý tự sinh để an toàn |
| 4 | **Chọc nhẹ**: bạn 2 ngày chưa học thì mình gửi một sticker "nhớ cậu" (1 lần/ngày/bạn). Bạn mở app thấy lời chọc, học xong thì mình thấy "Hà đã quay lại nhờ cậu" | Có lý do để hai người nhắn nhau, có kết quả nhìn thấy | S–M | Có thể thành làm phiền: giới hạn tần suất, nút tắt |
| 5 | **Thẻ tuần chung**: Chủ nhật, một ảnh vuông gồm cả nhóm (số từ, ngày chung, từ khó nhất của cả nhóm), tải về hoặc chia sẻ Zalo | Thứ để khoe và rủ người mới vào | M (có sẵn mã vẽ ảnh Biết – Dùng bên Oratio để tham khảo) | Quyền riêng tư: chỉ số và từ trong kho chung, mỗi người phải bật |

**Đề xuất:** làm 1 và 2 trước (rẻ, hai chiều, không cần gõ chữ), rồi 4. Giữ 3 và 5 sau khi có số liệu. Không làm thêm thứ nào cần nhiều bạn hơn khi người dùng chưa có bạn: kèm theo là nút "mời bạn" rõ hơn ở Hôm nay.

## 3. Việc tiếp theo

1. Bạn chọn ý (đề xuất: 1, 2, 4).
2. Mình tách thành issue con cho từng ý đã chọn, mỗi issue có "xong khi" và sự kiện đo (`buddy_cheer_sent`, `buddy_react`, `buddy_nudge`...).
3. Trước khi làm: kéo số liệu sự kiện cũ để biết cái gì đang chết.
