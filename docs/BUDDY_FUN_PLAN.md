# Buddy: làm cho vui hơn (issue #214)

Chỉ là plan, chưa có code. Nối tiếp `docs/BUDDY_PLAN.md` (issue #100).

## 1. Đã làm gì, người dùng chạm tới gì

Đã làm gần hết kế hoạch #100: "Hôm nay bạn học gì", tặng từ, đố nhau, mục tiêu nhóm tuần, khiên, giờ học chung, nhờ đặt câu, cột mốc chung, chặn bạn. Chưa làm: chơi thời gian thực (F), tên nhóm (H).

**Chưa có số liệu thật** về việc người dùng chạm tới cái nào. Các sự kiện đo đã gửi (`buddy_view`, `buddy_gift_sent`, `buddy_quiz_sent`, `buddy_shield`, `buddy_date_checkin`...) nhưng chưa ai đọc. Việc rẻ nhất, nên làm trước: kéo số liệu 14 ngày gần nhất của các sự kiện này.

**Giả thuyết vì sao vẫn chưa vui** (chưa kiểm chứng): hầu hết thứ đang có là việc *phải làm* (đặt câu, hẹn giờ, nhiệm vụ nhóm), ít thứ *bật cười* hay *thấy mình được chú ý* trong vài giây. Phần lớn người dùng có 0–1 bạn, nên mọi thứ cần bạn đều trống.

## 2. Các ý đã chốt

Hướng: thiết thực, dựa trên kết quả nghiên cứu về cách học, không cần hai người online cùng lúc. Các kết quả nghiên cứu là chung, chưa kiểm chứng trong Lexica, nên mỗi ý đều có sự kiện đo.

| Thứ tự | Ý | Cơ sở | Chi phí | Sự kiện đo |
|---|---|---|---|---|
| 1 (#278) | **Đố đúng lúc sắp quên**: nâng cấp "Đố nhau", app chọn từ của bạn sắp đến hạn ôn thay vì ngẫu nhiên | Retrieval practice + spacing | S | `buddy_quiz_sent { due }`, `buddy_quiz_answered` |
| 2 (#279) | **Đua bản ghi**: gửi bản ghi phiên ôn (đã lưu trong `lib/engagement/ghost.ts`) cho bạn chơi lại cùng bộ câu, so thời gian và số câu đúng | Thi đua với người gần trình độ | S–M | `buddy_race_sent`, `buddy_race_played { won }` |
| 3 (#280) | **Bạn học ẩn danh**: ghép với người lạ cùng trình độ, biệt danh ngẫu nhiên, chỉ có nút cố định (không chat), dùng được ý 1, 2, 4 | Giải quyết chỗ phần lớn người dùng có 0 bạn | M | `buddy_anon_opt_in`, `buddy_anon_matched`, giữ chân 7 ngày |
| 4 (#281) | **Giải thích cho bạn**: bạn sai một từ nhiều lần mà mình đã thuộc, app mời mình viết một câu giải thích/ví dụ gửi bạn | Learning by teaching | M | `buddy_explain_sent`, `buddy_explain_helpful` |
| 5 (#282) | **Mẹo nhớ của người học**: mẹo nhớ do người học viết cho từng từ, mẹo được bấm "giúp mình" nhiều nhất hiện trên thẻ | Keyword method, tự tạo liên tưởng | M | `mnemonic_added`, `mnemonic_helpful`, số lần quên của từ có mẹo |
| 6 (#283) | **Kế hoạch "nếu… thì…" có người theo dõi**: mở rộng "giờ học chung"; lỡ 2 ngày thì bạn được báo, có nút nhắc một chạm | Implementation intentions + accountability | S | `buddy_plan_set`, `buddy_nudge_sent`, quay lại trong 24h |
| 7 (#284) | **Sửa câu có tiêu chí**: nâng cấp "nhờ đặt câu", người sửa chấm bằng 3 nút (đúng nghĩa / tự nhiên / sai ngữ pháp) | Output hypothesis + phản hồi cụ thể | S | `buddy_ask_rated { verdict }` |

Đã bỏ: ăn mừng mốc của bạn, biểu cảm trên từ, từ bí mật, chọc nhẹ, thẻ tuần chung, gài bẫy, cược tuần, câu chế.

## 3. Việc tiếp theo

1. Trước khi code: kéo số liệu 14 ngày của các sự kiện Buddy cũ để biết cái gì đang không ai dùng.
2. Làm theo thứ tự trên; 5, 6, 7 chỉ làm sau khi có số liệu từ 1–4.
3. Mỗi ý là một issue con của #214: #278–#284.
