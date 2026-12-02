# Ý tưởng marketing cho Lexica — chọn 3 việc (2026-11-20)

**Ràng buộc đã chốt:** 3 triệu đ/tháng; 1 người; 20–30 giờ/tuần cho **tất cả** công việc (gồm code) → marketing **~8–10 giờ/tuần**. Lexica (lexica.cortexlearn.app) chưa mở công khai, chưa có người dùng, chưa có số retention.
**ICP:** B2C nhánh Giao tiếp trước; B2B/IELTS dài hạn; trung tâm là đối tác. **Giọng:** gần gũi + chia sẻ tri thức.
**Số trong ngoặc** là số ý tưởng trong thư viện 139 ý tưởng của skill.

## Nguyên tắc chọn

1. **Chưa có người dùng thì mục tiêu duy nhất của 4–6 tuần tới là: 30–50 người dùng thật, và biết họ có quay lại không.** Không phải "tăng trưởng".
2. **Không chạy quảng cáo trả phí.** Chưa biết retention, chưa có giá, nên tiền quảng cáo sẽ mua người dùng bỏ đi.
3. **Việc nào cũng phải vừa tạo người dùng, vừa tạo dữ liệu** (lời người học thật cho `Customer Language`, số cho PMF).
4. **Tối đa 3 việc, mỗi việc có ngưỡng dừng.**

## 3 việc nên làm

### Việc 1 — Nhóm người dùng đầu tiên qua phỏng vấn (Customer Language #139, Early Access Pricing #81, Two-Sided Referrals #137 sau)

- **Là gì:** Mỗi buổi phỏng vấn (kế hoạch 10 buổi trong `customer-research-2026-11.md`) kết thúc bằng lời mời dùng thử Lexica ("bản sớm, miễn phí, bạn góp ý giúp mình"). Mỗi người dùng thử được hỏi: "Còn ai nên thử không?" (referral thủ công).
- **Vì sao hợp:** Không có người dùng, không có kênh nào rẻ hơn mời trực tiếp. Vừa lấy lời verbatim cho copy vừa có người thật. Hợp giọng gần gũi.
- **Cách bắt đầu (3 bước):**
  1. Chốt danh sách 30 người quen/đồng nghiệp cũ/bạn của bạn đúng ICP (đang dùng ELSA/Duolingo, muốn nói tốt hơn).
  2. Gửi tin nhắn mời phỏng vấn (mẫu trong file research), 100–150k/buổi.
  3. Sau buổi, tặng link và theo dõi bằng PostHog (`sign_up`, `today_start`, `today_complete`).
- **Kết quả mong muốn (6 tuần):** 8–10 buổi phỏng vấn; 30–50 người đã dùng ≥3 phiên Hôm nay; số D1/D7 đầu tiên.
- **Nguồn lực:** ~4–5 giờ/tuần; 1–1,5 triệu đ quà phỏng vấn tổng cộng.
- **Ngưỡng dừng/đổi hướng:** nếu sau 6 buổi, ≥4 người nói "không thấy cần" hoặc "thẻ câu chêm kỳ", dừng marketing và sửa sản phẩm/định vị trước.

### Việc 2 — Chia sẻ "câu chêm" miễn phí: nội dung ngắn kiểu cho đi tri thức (Content Repurposing #5, Comment Marketing #44, Community Marketing #35)

- **Là gì:** Mỗi tuần 2–3 bài/clip rất ngắn, mỗi bài là một **tình huống giao tiếp thật** (họp, nhắn tin cho sếp, đi du lịch) kèm vài cụm tiếng Anh dùng được, theo đúng cách thẻ câu chêm đang dạy. **Không bán**, chỉ cho đi. Một nội dung gốc đem đi nhiều chỗ (ảnh, đoạn text, short video, bài đăng nhóm). Nội dung có sẵn trong `talkCards.ts` (40 cụm + 4 hội thoại), `Studio` sinh thêm.
- **Vì sao hợp:** Đúng giọng "chia sẻ tri thức cho cộng đồng" bạn muốn; chi phí gần 0; dùng lại nội dung đang có; tạo đường dẫn tự nhiên về app. Đồng thời để **kiểm chứng lời hứa "câu chêm"** trước khi dựng thêm.
- **Cách bắt đầu:**
  1. Chọn 1 nền tảng chính để thử, ưu tiên nơi người Việt học tiếng Anh tụ tập (nhóm Facebook học tiếng Anh, TikTok, hoặc Threads). **Việc cần bạn chọn.**
  2. Làm 6 bài mẫu từ 6 tình huống đầu tiên; mỗi bài có link tới một thẻ/bộ thẻ miễn phí.
  3. Đọc comment, ghi lại **từ ngữ người ta dùng** để cập nhật `Customer Language`.
- **Kết quả mong muốn:** trong 4–6 tuần có 15–20 bài; vài trăm lượt xem là đủ để biết bài nào chạm; ≥10 người từ nội dung vào dùng thử.
- **Nguồn lực:** ~3–4 giờ/tuần; 0đ (hoặc ≤200k nếu cần công cụ chỉnh video).
- **Ngưỡng dừng:** sau 15 bài mà gần như không ai bấm vào link hoặc nhắn hỏi, đổi nền tảng/định dạng, không tăng giờ làm.
- **Cẩn thận:** tôn trọng luật nhóm (nhiều nhóm cấm quảng cáo); đăng như một người chia sẻ thật, không spam, không giả làm người dùng.

### Việc 3 — Một đường nhỏ làm quen giáo viên/trung tâm (Newsletter Swaps #58 để sau; ở đây là làm quen thủ công)

- **Là gì:** Mỗi tuần liên hệ **1 giáo viên IELTS/giao tiếp tự mở lớp hoặc trung tâm nhỏ** mà bạn quen/gián tiếp quen, mời họ xem Lexica và cho ý kiến. Không bán. Mục tiêu: 2–3 giáo viên sẵn sàng thử với lớp nhỏ, **không cần thu tiền**.
- **Vì sao hợp:** B2B là nơi "ra tiền" về lâu dài; trung tâm là đối tác; giáo viên mang cả lớp. `ECOSYSTEM_STRATEGY.md` cũng đề xuất thí điểm 3–5 lớp trước. Giữ một đường nhỏ để không mất B2B khi làm B2C.
- **Cách bắt đầu:**
  1. Liệt kê 10 giáo viên/trung tâm bạn có thể nhắn qua người quen.
  2. Gửi lời mời xem app 15 phút, hỏi "bạn muốn thấy gì từ app để thấy đáng dùng với lớp?"
  3. Ghi lại câu trả lời; chưa hứa tính năng.
- **Kết quả mong muốn:** 5 cuộc trò chuyện; 2–3 giáo viên sẵn sàng thử; 1 lớp thí điểm nhỏ.
- **Nguồn lực:** ~1 giờ/tuần; 0đ.
- **Ngưỡng dừng:** nếu không ai muốn thử sau 5 cuộc trò chuyện, ghi lý do và để B2B lại sau.

## Phân bổ thời gian và tiền (mỗi tuần / tháng)

| Việc | Giờ/tuần | Tiền/tháng |
|---|---|---|
| 1. Phỏng vấn + mời dùng thử | 4–5 | 1–1,5 triệu (quà) |
| 2. Nội dung chia sẻ | 3–4 | 0–0,2 triệu |
| 3. Làm quen giáo viên | 1 | 0 |
| **Tổng** | **8–10** | **~1–1,7 triệu** |

Phần còn lại của 3 triệu (~1,3–2 triệu) **để dành**, chưa chi cho quảng cáo. Nếu có thể, để dành cho: quà phỏng vấn thêm, hoặc thử một đợt nhỏ khi đã có số retention.

## Lịch 6 tuần (đề xuất)

- **Tuần 1:** chốt danh sách 30 người + 10 giáo viên; chọn nền tảng nội dung; viết 3 bài mẫu; bắn 5 lời mời phỏng vấn.
- **Tuần 2–3:** 4–5 buổi phỏng vấn; 6 bài nội dung; 2 cuộc trò chuyện giáo viên; kiểm tra PostHog đã bắn sự kiện chưa.
- **Tuần 4:** xem lại: retention D1, phản hồi thẻ câu chêm; chỉnh định vị trong `product-marketing.md` (v5).
- **Tuần 5–6:** tiếp tục nếu tín hiệu tốt; nếu không, quay lại sản phẩm.

**Gợi ý thời điểm (cần bạn xác nhận):** tháng 1 thường là lúc nhiều người đặt mục tiêu học tiếng Anh (New Year Promotions #80). Nếu bạn muốn tận dụng, mục tiêu là có **bản dùng thử ổn định trước đầu tháng 12**, và đừng chờ hoàn hảo. Đây là suy đoán theo mùa vụ chung, chưa có dữ liệu tìm kiếm của Việt Nam.

## Số đo thành công (chỉ vài số)

| Số | Mục tiêu 6 tuần | Nguồn |
|---|---|---|
| Buổi phỏng vấn đã làm | 8–10 | thủ công |
| Người đã dùng ≥3 phiên | 30–50 | PostHog |
| Quay lại ngày 1 / 7 | ghi nhận số đầu tiên (docs tham chiếu ~40% / ~20%) | PostHog |
| Số người nói "rất thất vọng nếu mất app" (PMF) | chỉ hỏi người đã dùng ≥ vài phiên; mốc 40% | khảo sát 1 câu |
| Giáo viên sẵn sàng thử | 2–3 | thủ công |

## Cái chưa làm (và vì sao)

| Ý tưởng | Vì sao hoãn |
|---|---|
| Trang so sánh/alternative với ELSA, Duolingo (#11) | Chưa có bằng chứng của riêng Lexica; xem `competitors-2026-11.md` |
| Quảng cáo trả phí (Facebook/Google) | Chưa biết retention và chưa có giá |
| Product Hunt (#78) | Khán giả chủ yếu quốc tế; không đúng ICP Việt Nam, giai đoạn này |
| Chương trình giới thiệu hai chiều (#137) | Cần người dùng đang hài lòng trước; làm thủ công ở Việc 1 |
| Tiện ích Chrome (#19) | Có thư mục `extension` nhưng là việc dev lớn; xem lại sau khi có tín hiệu |
| Tổng kết cuối năm (#106) | Hợp tháng 12 nếu đã có người dùng; chưa có ai để tổng kết |
| SEO/glossary (#1, #3) | Chậm có kết quả, nên bắt đầu sau khi nội dung chia sẻ cho thấy chủ đề nào chạm |

## Những chỗ cần bạn quyết định

1. Nền tảng nội dung nào cho Việc 2 (Facebook group, TikTok, Threads, khác)?
2. Bạn có sẵn danh sách 30 người ICP và 10 giáo viên không? Nếu không, bước đầu là lập danh sách.
3. Có chấp nhận mở cho người ngoài dùng thử (bản sớm) ngay không? Việc 1 và 2 đều cần điều này.
4. Dữ liệu PostHog đã bắn đúng sự kiện chưa (`sign_up`, `today_start`, `today_complete`)? Nếu chưa, đây là việc dev số 1 trước khi mời ai.
