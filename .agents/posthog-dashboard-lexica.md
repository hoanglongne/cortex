# Bảng PostHog cho Lexica (6 tuần đầu)

**Mục đích:** trả lời 3 câu hỏi của kế hoạch marketing: (1) người mới có bắt đầu và hoàn thành phiên đầu không, (2) họ có quay lại không, (3) bao nhiêu người đã dùng ≥3 phiên.
**Cách tạo:** PostHog → Dashboards → New dashboard "Lexica — 6 tuần đầu", rồi thêm từng biểu đồ dưới đây (Product analytics → New insight).
**Ngày soạn:** 2026-11-20. Tên sự kiện và thuộc tính lấy từ code (`apps/lexica/app/...`, `packages/events/index.ts`); chưa kiểm trên PostHog thật.

## Quy tắc chung (đọc trước)

- **Mọi biểu đồ phải lọc `app = lexica`.** Lexica, Oratio, Teach, Synapse dùng chung `@cortex/events`, và mỗi sự kiện đều có thuộc tính `app`. Nếu dùng chung một project PostHog, thiếu bộ lọc này thì số bị lẫn.
- **Loại người trong đội** (bạn, tester) khỏi số: thêm bộ lọc "không phải email/ID của bạn" hoặc đặt một thuộc tính nội bộ sau này. Chưa có sẵn, nên tạm ghi lại ID của mình để trừ ra khi đọc.
- **Chưa có `$pageview` hay autocapture.** Tracker gửi sự kiện thẳng tới `/capture/`, nên chỉ có những sự kiện tự đặt tên. Đừng tạo biểu đồ dựa vào `$pageview`.
- **Người dùng ẩn danh và người đã đăng nhập** được nối bằng `$identify` sau khi đăng nhập, nên một người không bị đếm hai lần sau khi đăng ký.
- **Mẫu nhỏ:** với dưới ~30 người, đọc từng dòng người dùng (Persons/Recordings), đừng tin vào phần trăm.

## Biểu đồ 1: phễu kích hoạt (quan trọng nhất)

- **Loại:** Funnel, trong 7 ngày kể từ bước đầu.
- **Bước (từ 2026-11-22, đã có sự kiện onboarding):** `onb_try_done` → `onb_steps_done` → `path_start` → `today_start` → `today_complete`. Sự kiện phụ: `onb_try_answer`, `onb_branch` (`branch`), `onb_persona` (`persona`), `test_start`/`test_skip`/`test_done`. `sign_up` không còn là bước đầu vì người ẩn danh không đăng ký.
- **Lọc:** `app = lexica`.
- **Đọc gì:** tỉ lệ rơi giữa các bước. Rơi ở `sign_up` → `today_start` là vấn đề onboarding; rơi ở `today_start` → `today_complete` là phiên quá dài, khó hoặc lỗi.
- **Lưu ý:** người dùng ẩn danh vẫn có thể `today_start` mà không `sign_up` (kiểm tra bằng biểu đồ 2). Nếu vậy, hãy làm phiên bản phễu bắt đầu từ `today_start`.

## Biểu đồ 2: số người dùng thật theo ngày

- **Loại:** Trends, "Unique users" của `today_start`, theo ngày; thêm đường thứ hai là `today_complete`.
- **Lọc:** `app = lexica`.
- **Đọc gì:** có bao nhiêu người mỗi ngày thật sự bắt đầu và xong phiên. Đây là số "đang dùng", không phải số đăng ký.

## Biểu đồ 3: quay lại (retention) ngày 1 / ngày 7

- **Loại:** Retention, theo ngày.
- **Sự kiện bắt đầu (cohort):** `today_start` (lần đầu).
- **Sự kiện quay lại:** `today_start`.
- **Khoảng:** 7–30 ngày.
- **Lọc:** `app = lexica`.
- **Đọc gì:** D1, D7. Docs `BUSINESS_MODEL.md` tham chiếu khoảng 40% / 20% / 10%+ cho D1 / D7 / D30, nhưng đó là mốc chung, không phải kết luận. Với mẫu nhỏ, chỉ ghi lại.
- **Nếu ít người:** đổi sang xem từng người: ai quay lại, ai không.

## Biểu đồ 4: số người đã làm ≥3 phiên (mục tiêu 30–50 người)

- **Loại:** Trends, "Unique users", công thức: **số người có `today_complete` ≥ 3 lần.**
- **Cách làm đơn giản nhất:** Insight "Lifecycle"/"Stickiness" của `today_complete`: xem phân bố số ngày hoạt động mỗi người; cột "3+ ngày".
- **Lọc:** `app = lexica`.
- **Đọc gì:** đây là số ghi vào mục tiêu "30–50 người dùng thật" trong `marketing-ideas-2026-11.md`.
- **Lưu ý:** Stickiness đếm số *ngày* khác nhau, không phải số phiên trong cùng một ngày. Đó là điều ta cần.

## Biểu đồ 5: phiên đầu tiên, người dùng dừng ở đâu

- **Loại:** Trends, sự kiện `today_stage`, chia theo thuộc tính `stage`; hoặc Funnel theo từng giá trị của `stage` nếu giá trị theo thứ tự.
- **Lọc:** `app = lexica`.
- **Đọc gì:** các chặng của phiên Hôm nay (Ôn → Học → Đọc → Nói). Nếu nhiều người dừng ở "Nói", đó là rào cản của luyện nói (mic, quyền, sợ nói).
- **Cần kiểm:** các giá trị thật của `stage`; mở bảng sự kiện để xem trước khi dựng.

## Biểu đồ 6: có ai thử luyện nói không

- **Loại:** Trends, `speak_attempt`, đếm số người và số lượt; chia theo `heard` (true/false).
- **Lọc:** `app = lexica`.
- **Đọc gì:** tỉ lệ `heard = false` cao nghĩa là máy không nghe được giọng (mic, trình duyệt, tiếng ồn). Đây vừa là lỗi sản phẩm vừa là rủi ro lời hứa "nói ra được".
- **Thuộc tính khác để chia:** `level`, `phrase`, `sentence`.

## Biểu đồ 7: nhớ lại có đúng không

- **Loại:** Trends, `recall_check`, chia theo `correct` (true/false), có thể chia thêm theo `is_new`.
- **Lọc:** `app = lexica`.
- **Đọc gì:** tỉ lệ đúng khi ôn. Nếu quá thấp, thẻ quá khó hoặc nội dung chưa tốt; nếu gần 100%, quá dễ. Sơ bộ, chưa phải bằng chứng "nhớ lâu".

## Biểu đồ 8: phiên có hoàn thành, mất bao lâu

- **Loại:** Trends, `session_complete`, giá trị trung bình của `seconds`, `new_cards`, `max_combo`.
- **Lọc:** `app = lexica`.
- **Đọc gì:** phiên kéo dài bao lâu so với mục tiêu "10 phút". `seconds` ~ 600 là đúng ý; dài hơn nhiều thì phiên quá nặng.
- **Cẩn thận:** `session_complete` đến từ SwipeDeck (phiên học bằng thẻ), `today_complete` đến từ phiên Hôm nay. Hai sự kiện đo hai thứ khác nhau.

## Biểu đồ 9: người đến từ đâu (gắn với việc 1–3 của kế hoạch)

- **Hiện chưa làm được đầy đủ:** code không gửi nguồn (utm) kèm `sign_up`. Có hai cách:
  1. **Tạm thời, thủ công:** dùng link riêng cho mỗi nơi (ví dụ `?src=pv` cho phỏng vấn, `?src=fb` cho nhóm Facebook) và ghi lại danh sách ai đến từ đâu vào một bảng tính.
  2. **Sau này, thêm thuộc tính nguồn vào `sign_up`.** Đây là một thay đổi code nhỏ, không nên làm trước khi có người dùng. Hỏi lại khi cần.
- **Lý do cần:** để biết việc 1 (phỏng vấn), 2 (nội dung chia sẻ) hay 3 (giáo viên) thực sự mang người đến.

## Biểu đồ 10: phản hồi người dùng

- **Loại:** Trends, `feedback_sent`, chia theo `kind`.
- **Lọc:** `app = lexica`.
- **Đọc gì:** loại phản hồi nào hay xuất hiện; đối chiếu với nội dung bảng `lexica_feedback`.

## Cách đọc hàng tuần (15 phút, thứ Hai)

1. Biểu đồ 2: số người dùng thật tuần trước có tăng không?
2. Biểu đồ 1: phễu rơi ở bước nào?
3. Biểu đồ 3: D1/D7 (ghi lại, chưa kết luận).
4. Biểu đồ 4: bao nhiêu người đạt ≥3 phiên? (Mục tiêu 30–50 sau 6 tuần.)
5. Biểu đồ 6: lỗi "không nghe được giọng" có cao không?
6. Ghi 3 dòng vào `product-marketing.md` mục **Learnings** (trạng thái `watch` nếu chỉ một lần quan sát).

## Việc tiếp theo ngoài PostHog

- **Chưa có sẵn:** sự kiện cho "đã trả lời PMF" (khảo sát "nếu không còn Lexica, bạn thấy thế nào?"). Dùng Google Form/Typeform thủ công cho 6 tuần đầu thay vì làm code.
- **Cân nhắc sau:** thuộc tính nguồn trên `sign_up`; cờ nội bộ để loại số của đội khỏi biểu đồ.
- **Cần xác nhận trên PostHog thật** (tôi chưa mở được): tên sự kiện đã hiện chưa, giá trị `stage`, và project có dùng chung với app khác không.

## Biểu đồ 11: chạm hạn mức miễn phí (thêm 2026-11-22)

- **Loại:** Trends, sự kiện `limit_reached`, chia theo `kind` (`sentence`, `reading`, `transcribe`), đếm số người duy nhất.
- **Lọc:** `app = lexica`.
- **Đọc gì:** có ai chạm hạn mức không, ở loại nào. Số cao bất thường ở người mới nghĩa là hạn mức theo IP đang chặn oan (nhiều người chung mạng). Chưa có dữ liệu thật.
