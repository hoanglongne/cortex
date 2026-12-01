# Giữ chân và chống rời bỏ, Lexica (2026-11-22)

**Trạng thái:** kế hoạch. **Chưa có người dùng, chưa có thanh toán, nên chưa có churn thuê bao.** Trước mắt "churn" là **người học bỏ app** (kích hoạt và retention). Mọi ngưỡng bên dưới là **đề xuất chưa có dữ liệu**, chỉnh khi có 30–50 người. Không sửa code, không gửi gì ra ngoài.
**Nguồn:** code Lexica (`lexicaStore.ts`, `EngagementSync.tsx`, `lib/engagement/*`, `PledgeCard.tsx`, `PaceNudge.tsx`, `StudyDateBanner.tsx`), API push (`cortex-core-api/src/modules/push/*`), `pricing-2026-11.md`, `paywalls-2026-11.md`, `onboarding-2026-11.md`, `posthog-dashboard-lexica.md`.
**Không đọc:** các file `.env` (tôi không kiểm khoá push/VAPID có được cấu hình không; code Lexica ghi push đang tắt).

## 1. Kết luận ngắn

1. **Hai giai đoạn, hai việc khác nhau.** Giờ: giữ người học quay lại (nhắn tay cho 30–50 người đầu, 1–1,5 giờ/tuần). Sau khi có Plus: giữ người đã trả tiền gia hạn, mà ở Việt Nam với VietQR đó chủ yếu là **nhắc gia hạn**, không phải "dunning" kiểu thẻ.
2. **Lexica có nhiều cơ chế gắn kết cho người *đang học*** (chuỗi ngày, khoá chuỗi, hẹn dùng ngoài đời, bạn học, gợi ý hạ nhịp), nhưng **gần như không có gì cho người *đã bỏ*:** không có màn "chào mừng quay lại", không có nhắc học hằng ngày (push server chỉ gửi tin xã hội: hẹn giờ, quà, nhờ đặt câu), không có email.
3. **Hai chỗ có thể đang tự đẩy người bỏ đi (suy từ code, chưa quan sát người thật):** chuỗi ngày về 1 sau đúng một ngày nghỉ với người chưa đăng nhập; và thông điệp lộ trình ("bỏ một ngày thì lộ trình dời theo, không mất gì") mâu thuẫn với chuỗi ngày.
4. **Việc rẻ nhất, hiệu quả nhất lúc này:** theo dõi từng người trong PostHog, nhắn tay một tin ngắn khi họ nghỉ 3–4 ngày, và hỏi thẳng người nghỉ 14 ngày "điều gì làm bạn ngừng?". Mỗi người rời bỏ là một buổi phỏng vấn miễn phí.
5. **Không cần công cụ giữ chân** (Churnkey, ProsperStack) lúc này: chúng gắn với Stripe/Chargebee, mà ta dùng VietQR/PayOS và chưa có thuê bao.

## 2. Định nghĩa churn cho giai đoạn hiện tại (đề xuất)

Dựa vào sự kiện đã có (`onb_try_done`, `path_start`, `today_start`, `today_complete`). Dùng ngày theo giờ địa phương của người học.

| Trạng thái | Định nghĩa | Ý nghĩa | Việc làm |
|---|---|---|---|
| **Chưa kích hoạt** | Có `onb_try_done` hoặc `path_start`, nhưng không có `today_start` sau 24 giờ | Rơi ở onboarding | Xem Recordings; nếu là người bạn quen thì hỏi |
| **Rơi giữa phiên** | Có `today_start`, không có `today_complete` ngày đầu | Phiên quá dài, lỗi hoặc không hứng | Xem chặng cuối cùng (`today_stage`) |
| **Mới nghỉ** | Đã có ≥1 `today_complete`, không có `today_start` 3 ngày liền (từ ngày thứ 4) | Cửa sổ dễ kéo lại nhất | Nhắn nhẹ một tin (mục 3) |
| **Có nguy cơ** | Đã ≥3 phiên và nghỉ 7 ngày | Thói quen đang tan | Nhắn tin thứ hai, mềm hơn |
| **Đã bỏ (tạm tính)** | 14 ngày không `today_start` | Coi là rời đi | Một buổi hỏi lý do, rồi để yên |
| **Đã quay lại** | Một người ở trạng thái trên có `today_start` | Ghi nhận cách nào đã kéo họ về | Ghi vào bảng |

Ngưỡng 3/7/14 ngày là **giả định** (app học thường có nhịp hằng ngày), không phải số của Lexica. Sau 4–6 tuần, vẽ phân bố "khoảng nghỉ trước khi quay lại" từ chính dữ liệu và chỉnh lại.

**Điều kiện để theo từng người:** PostHog tách người dùng ẩn danh theo ID trình duyệt; họ chỉ nối với danh tính khi **đăng nhập** (`$identify`). Nên khi mời 30–50 người đầu, **nhờ họ tạo tài khoản ngay**: vừa theo dõi được từng người, vừa không mất tiến độ nếu đổi máy (tiến độ ẩn danh nằm trong trình duyệt, xóa dữ liệu là mất). Cách tạm cho người chưa đăng nhập: link riêng `?src=` cho từng nhóm (xem biểu đồ 9) và hỏi họ tên người dùng.

## 3. Nhắn tay lại cho 30–50 người đầu (không cần code)

### Quy trình hằng tuần (15–20 phút, thứ Hai, cùng buổi với bảng PostHog)
1. Mở danh sách người dùng trong PostHog (Persons) hoặc nhóm (Cohort) "đã có `today_complete`, không có `today_start` trong 3 ngày".
2. Với từng người: ghi vào bảng tính: tên, trạng thái, lần học cuối, đã nhắn lần nào, kết quả.
3. Nhắn tin theo mẫu bên dưới, **một người một lần**, qua kênh họ đã cho phép (Zalo/Messenger; không dùng kênh họ chưa đồng ý).
4. Ghi câu trả lời nguyên văn vào mục **Learnings** của `product-marketing.md`.

### Luật chống làm phiền
- **Xin phép từ đầu**, ngay trong buổi phỏng vấn: "Nếu bạn nghỉ vài ngày mình nhắn hỏi thăm một tin được không? Chỉ tối đa hai tin trong hai tuần, không nhắn hằng ngày."
- **Tối đa 2 tin trong 14 ngày**, sau đó dừng. Người bảo "đừng nhắn nữa" thì dừng ngay và ghi lại.
- **Không nhắn ngoài giờ** (sau 21:00, trước 8:00). Không dùng tin nhắn hàng loạt giống nhau.
- **Tin phải có ích hoặc hỏi thật**, không phải "quay lại đi". Không dùng cảm giác tội lỗi ("bạn bỏ cuộc rồi sao?").
- **Nhắn từ tên của bạn**, như người thật, không đóng vai app.

### Mẫu tin (bản nháp, chỉnh theo từng người)
**Mới nghỉ (3–4 ngày):**
> Chào [tên], mình thấy bạn chưa học mấy hôm nay, không sao đâu. Mình đang cố làm phiên 10 phút này ít nặng hơn. Hôm qua có chỗ nào làm bạn thấy phiền hay quá dài không? Bạn nói thật giúp mình nhé, có gì mình sửa.

**Có nguy cơ (7 ngày, tin thứ hai):**
> [Tên] ơi, mình hỏi lần cuối thôi nhé: bạn muốn mình chỉnh số từ mỗi ngày xuống ít hơn, hay Lexica chưa hợp với bạn? Cả hai câu trả lời đều giúp mình rất nhiều.

**Đã bỏ (14 ngày, xin 1 phút, không nhắc quay lại):**
> Chào [tên], mình muốn hiểu vì sao bạn dừng học Lexica. Không cần quay lại, mình chỉ cần 3–5 phút nghe bạn kể thật (mình gửi 50k cảm ơn nếu bạn đồng ý). Bạn rảnh khi nào?

### Câu hỏi cho người đã bỏ (3–5 phút)
1. Lần cuối bạn học là khi nào? Hôm đó chuyện gì xảy ra?
2. Điều gì làm bạn không mở app vào ngày hôm sau?
3. Có lúc nào bạn định học nhưng thấy ngại hay mệt? Vì sao?
4. Bạn đang dùng gì khác để học (nếu có)? Nó có gì mà Lexica chưa có?
5. Nếu mình chỉnh một thứ thì bạn thấy nên chỉnh thứ gì?
Ghi nguyên văn; tag theo nguồn và mức tin cậy (dưới 5 người cùng lý do thì chỉ là giả thuyết).

**Ngân sách:** 14 ngày một lần quà 50k cho người đã bỏ chịu trả lời, tối đa vài người mỗi tháng, nằm trong khoản 1–1,5 triệu quà phỏng vấn.

## 4. Cơ chế giữ chân hiện có (từ code) và còn thiếu gì

| Cơ chế | Hiện có | Nhận xét |
|---|---|---|
| **Chuỗi ngày** | Có, mỗi ngày hoàn thành phiên tính một ngày; ngày nghỉ làm chuỗi về 1 (`lexicaStore.ts`) | Có thể phạt nặng người mới nghỉ một ngày |
| **Khoá chuỗi** | Có, tự dùng khi nghỉ đúng một ngày (`EngagementSync.tsx`) | Chỉ cho người **đã đăng nhập**, và khoá chỉ rơi ngẫu nhiên từ "hộp" (xác suất ~12% mỗi lần mở theo bảng trong SQL), nên người mới gần như không có |
| **Lộ trình dời theo** | "Bỏ một ngày thì lộ trình dời theo, không mất gì" | Thông điệp thân thiện, nhưng mâu thuẫn với chuỗi ngày về 1 |
| **Gợi ý hạ nhịp** (`PaceNudge`) | Có, đề nghị nhịp thấp hơn khi tuần trước thiếu | Tốt, kín đáo; chỉ hiện khi người dùng quay lại |
| **Gợi ý đổi level** (`LevelHintCard`) | Có | Tốt |
| **Hẹn dùng ngoài đời** (`PledgeCard`) | Có, hôm sau Home hỏi lại | Chỉ hiện khi người dùng mở app |
| **Bạn học, hẹn giờ học chung** | Có; banner chỉ hiện khi app đang mở | Mạnh với người có bạn cùng dùng; cần **ít nhất 2 người quen nhau** |
| **Push** | Server có, chỉ gửi tin xã hội (hẹn giờ, quà, nhờ đặt câu), có giờ yên tĩnh 22:00–08:00. Code Lexica ghi push đang tắt | **Không có nhắc học hằng ngày hay nhắc khi nghỉ** |
| **Email** | Chỉ email của hệ thống đăng nhập | Không có email giữ chân |
| **Lưu tiến độ** | Người chưa đăng nhập: tiến độ nằm trong trình duyệt | Mất khi đổi máy hay xoá dữ liệu: dễ thành churn "oan" |
| **Chào mừng quay lại** | **Không thấy** (tìm trong code) | Người nghỉ 5 ngày thấy Home như bình thường; phần Ôn có thể đã dồn nhiều (chưa kiểm có giới hạn hay không) |

### Những gì tôi đề xuất làm trong app (chỉ liệt kê, chưa làm; làm khi bạn đồng ý)
1. **Màn "chào mừng quay lại"** trên Home khi nghỉ ≥3 ngày: không nhắc tội lỗi; cho thấy "bạn đã dùng được X từ" và một nút "phiên 5 phút hôm nay" (giảm số thẻ Ôn). Rẻ, tác động trực tiếp.
2. **Giới hạn số thẻ Ôn dồn** sau khi nghỉ (ví dụ chia nhỏ ra vài ngày), nếu hiện chưa có. Cần kiểm trong `useTodayPlan` trước.
3. **Chuỗi ngày nhẹ tay:** cho người mới 1 lần khoá tự động, hoặc đổi cách nói. Một quyết định sản phẩm của bạn.
4. **Nhắc học hằng ngày tuỳ chọn** (push, khi đã bật) với giờ do người dùng chọn: **không** làm trước khi có dữ liệu cho thấy ai muốn.

Không đưa vào kế hoạch: nhắc học hàng loạt bằng email, thông báo "bạn sắp mất chuỗi" (dạng gây áp lực), nút huỷ khó tìm.

## 5. Churn thuê bao khi có Plus (kế hoạch, chưa dựng)

Dựa trên `pricing-2026-11.md` (thuê bao tháng và gói trả trước theo kỳ) và VietQR không tự trừ tiền.

### Điều khác với cách làm phổ biến
- **VietQR không tự trừ tiền:** mỗi lần gia hạn là người học phải **chủ động chuyển khoản**. "Thanh toán thất bại" thực chất là **quên gia hạn hay không còn nhu cầu**. Phần "dunning" thành **nhắc gia hạn**, có thể chuyển được bằng cách thể hiện giá trị chứ không bằng thử lại thẻ.
- **Gói trả trước theo kỳ** (3 tháng hoặc lộ trình 30 ngày): không có "huỷ", chỉ có **không gia hạn**. Nên cần một khoảnh khắc rõ để quyết định, và một lối đi nhẹ để ở lại.
- Tôi chưa kiểm PayOS có hỗ trợ trừ tiền định kỳ không (nếu có, cần luồng huỷ rõ ràng).

### Chuỗi nhắc gia hạn (khi có kênh liên lạc người dùng đã đồng ý)
| Thời điểm | Nội dung | Ghi chú |
|---|---|---|
| T−7 ngày | "Gói của bạn còn 7 ngày. Trong kỳ này bạn đã dùng được **[X] từ**, học **[Y] ngày**." Kèm mã QR gia hạn | Nhấn vào giá trị đã có, không nói "bạn sắp mất" |
| T−3 ngày | Nhắc ngắn, đường dẫn gia hạn một chạm | |
| T-0 | Hết hạn: bản miễn phí tiếp tục, dữ liệu giữ nguyên | **Không xoá dữ liệu, không "hard cancel"** |
| T+7 ngày | Tin cuối: "Nếu bạn muốn quay lại, đường dẫn này vẫn dùng được" | Một tin, rồi dừng |
Tin tối đa: 3 tin/kỳ. Người đã bảo dừng thì dừng.

### Khi người dùng chọn không gia hạn (một câu hỏi, không bắt buộc)
> Bạn có muốn cho mình biết vì sao không gia hạn không? (không bắt buộc)
- Lý do gợi ý: *Chưa có thời gian học*; *Giá hơi cao*; *Chưa thấy cần phần Plus*; *Đã đạt mục tiêu (ví dụ thi xong)*; *Sang app khác*; *Gặp lỗi*; *Khác*.
- **Đề nghị theo lý do (dùng tiết kiệm, không dồn nhiều):**
  - Chưa có thời gian: **tạm dừng** (giữ phần còn lại của kỳ, dời sang 1 tháng sau), không giảm giá.
  - Giá cao: một giảm giá nhỏ (khoảng 20%) cho **một kỳ**, hoặc về miễn phí. Không giảm sâu (tránh người học tập quen chờ giảm giá). Giá thực tế chưa chốt.
  - Chưa thấy cần: hỏi tính năng nào đáng giá (đưa vào phỏng vấn), về bản miễn phí.
  - Đã đạt mục tiêu: **chúc mừng và để yên**, mời quay lại khi có mục tiêu mới. Đây là "churn tốt", đừng cố giữ.
  - Gặp lỗi: chuyển sang sửa lỗi, không đề nghị gì khác.
- Luôn có "Tiếp tục dùng miễn phí" ngang hàng; không giấu, không làm khó.

### Chỉ khi có thuê bao tự gia hạn
Cần cách huỷ tự phục vụ trong 1–2 bước, thông báo trước khi gia hạn, và xác nhận đã huỷ. **Tôi chưa kiểm quy định Việt Nam về huỷ thuê bao và bảo vệ người tiêu dùng**; hỏi cơ quan có thẩm quyền hoặc luật sư/kế toán khi có kế hoạch cụ thể (liên quan `pricing-2026-11.md`, mục 11).

### Hoàn tiền và tạm dừng (cần bạn quyết định, xem mục 8)
Chưa có chính sách. Gợi ý để cân nhắc: cho phép tạm dừng một lần mỗi kỳ; hoàn tiền trong một thời gian ngắn đầu tiên nếu chưa dùng nhiều. Chỉ là ý, không phải khuyến nghị đã kiểm.

### B2B (giáo viên, trung tâm)
- **Tín hiệu sớm (xem tay mỗi tuần khi có lớp):** lớp không giao bài 2 tuần, ít học viên làm bài, giáo viên không mở app. App `teach` đã có cảnh báo học viên bỏ học; chưa kiểm cách dùng.
- **Chạm lại:** gọi hoặc nhắn cho giáo viên, hỏi họ thấy gì đang cản. Trung tâm gia hạn theo kỳ (thường theo học kỳ); chuẩn bị bản tóm tắt giá trị (số học viên hoạt động, số từ đã dùng được) trước khi hết kỳ.
- Lớp thí điểm miễn phí (đã chốt): theo dõi "dùng bao nhiêu tuần" và "có xin tiếp không" như dấu hiệu gia hạn.

## 6. Cách đo

### Chỉ số nên theo dõi (đơn giản, đủ cho 30–50 người)
| Chỉ số | Cách xem | Mục đích |
|---|---|---|
| Tỉ lệ kích hoạt | `onb_try_done` → `path_start` → `today_start` → `today_complete` (biểu đồ 1) | Rơi ở đâu lúc đầu |
| Quay lại D1, D7, D14 | Retention của `today_start` (biểu đồ 3) | Có ở lại không |
| **Lifecycle (mới, quay lại, hồi sinh, ngủ yên)** | Insight Lifecycle của `today_start` hằng tuần | Nhìn cùng lúc số người mới, đang học, bỏ và quay lại |
| Khoảng nghỉ trước khi quay lại | Từ dữ liệu từng người | Chỉnh lại ngưỡng 3/7/14 ngày |
| Tỉ lệ quay lại sau khi nhắn | Bảng tay: đã nhắn / quay lại trong 3 ngày | Cách nào hiệu quả |
| Lý do bỏ | Bảng tay, nhóm theo chủ đề | Sửa sản phẩm |
Sau khi có Plus thêm: tỉ lệ gia hạn đúng hạn, tỉ lệ quay lại sau hết hạn, phân bố lý do không gia hạn, và so sánh theo gói (tháng với trả trước).

### Chưa nên làm
- **Chấm điểm sức khoẻ (health score) hay mô hình dự đoán:** với <100 người thì không có đủ dữ liệu để kiểm. Dùng quy tắc trạng thái ở mục 2 và đọc từng người. Khi đủ dữ liệu, thử một điểm đơn giản và kiểm với kết quả thật trước khi tin.
- **A/B test luồng huỷ hay tin nhắn:** quá ít người. Chỉ ghi nhận.

### Việc thêm vào bảng PostHog (khi có dữ liệu)
- **Biểu đồ 12:** Lifecycle của `today_start` theo tuần, lọc `app = lexica`.
- **Nhóm 13:** "Mới nghỉ" (đã có `today_complete`; không có `today_start` 3 ngày gần nhất).
- **Sự kiện `welcome_back`** nếu sau này làm màn chào mừng quay lại, kèm khoảng nghỉ để biết người nghỉ lâu có về không.

## 7. Rủi ro và điều chưa biết

1. **Số mẫu nhỏ:** 30–50 người đầu, và nhiều người đến từ quan hệ của bạn, có thể "dễ tính" hơn người lạ. Cần đọc kết quả với sự thận trọng.
2. **Hiệu ứng người quen:** nhắn tay từ bạn có thể kéo người quay lại vì tình cảm, không phải vì sản phẩm. Ghi chú những ca này riêng để không đánh giá quá cao sản phẩm.
3. **Theo dõi ẩn danh:** người chưa đăng nhập khó nối với người thật; xem mục 2.
4. **Tôi chưa kiểm** có giới hạn số thẻ Ôn dồn sau khi nghỉ hay không, và push có được cấu hình hay không.
5. **Dữ liệu cá nhân:** nhắn tin cho người dùng cần sự đồng ý của họ; lưu ý khi có người dưới 18 tuổi (đã có trong `BUSINESS_MODEL.md`: cần chính sách riêng tư).

## 8. Quyết định cần bạn đưa ra

1. **Có đồng ý xin phép từng người thử** để nhắn tối đa 2 tin trong 14 ngày khi họ nghỉ, và dùng kênh họ cho phép (Zalo/Messenger)?
2. **Có yêu cầu người thử tạo tài khoản ngay** (để theo dõi từng người và không mất tiến độ)?
3. **Làm sớm các sửa nhỏ trong app?** (màn chào mừng quay lại, giảm thẻ Ôn dồn, chuỗi ngày nhẹ tay: mục 4.) Tôi đề xuất làm màn chào mừng quay lại trước.
4. **Chính sách tạm dừng và hoàn tiền** cho Plus: để sau khi có dữ liệu phỏng vấn giá, hay bạn đã có ý?

## 9. Đã làm (2026-11-22): màn "chào mừng quay lại"

- **Hiện khi:** đã hoàn thành ít nhất 1 ngày, rồi nghỉ **từ 3 ngày trở lên** (ngưỡng đoán, chỉnh theo dữ liệu thật). Nằm trên thẻ Hôm nay ở Home.
- **Nội dung:** "Chào mừng bạn quay lại", nói rõ bạn đã có gì (số từ "dùng được", hoặc số từ đã học), và "học vài phút hôm nay là đủ, không cần bù những ngày đã qua". Không nhắc chuỗi ngày, không tạo cảm giác tội lỗi.
- **Ẩn:** bấm × thì ẩn cho tới lần nghỉ tiếp theo; học một phiên thì tự hết.
- **Sự kiện:** `welcome_back` (kèm `gap_days`) và `welcome_back_dismiss`.
- **Chưa làm (cố ý):** giảm số thẻ Ôn dồn và "phiên 5 phút". Màn này **không hứa** phiên ngắn hơn vì chưa có. Nó là lời chào, không đổi phiên học.
- File: `app/components/WelcomeBackCard.tsx`, `app/lib/journey/welcomeBack.ts`, gắn vào `app/page.tsx`. Test: `__tests__/unit/welcomeBack.test.ts` (5), `__tests__/e2e/welcome-back.spec.ts` (2). Toàn bộ unit test qua (648); e2e welcome-back và onboarding qua (8/8).

## Changelog
- 2026-11-22 (b) — Làm màn "chào mừng quay lại" trên Home (mục 9).
- 2026-11-22 — Bản đầu: định nghĩa churn giai đoạn đầu, quy trình nhắn tay, đánh giá cơ chế giữ chân hiện có, kế hoạch gia hạn Plus (VietQR), cách đo. Chưa làm gì trong code.
