# Gói trả phí Lexica Plus (kế hoạch, 10/12/2026)

**Nguồn:**
- `docs/BUSINESS_MODEL.md`
- `.agents/pricing-2026-11.md`, `.agents/paywalls-2026-11.md`, `.agents/product-marketing.md` (v5.1), `.agents/tong-quan-2026-12.md`
- Hạn mức AI ở PR #306 (`ai-quota.ts`)

Giá và chi phí là ước tính, chưa kiểm bằng người trả tiền thật.

## 1. Tóm tắt

- **Plus chỉ bán phần tốn tiền AI.** Phần học từ cốt lõi, luyện nói chấm trên máy và sao lưu vẫn miễn phí.
  - Đây là các quyết định đã chốt ngày 22/11 trong `paywalls`, mục 10.
- **Không có thuê bao tự trừ tiền.** Bán **gói trả trước theo kỳ**: 1 tháng, 3 tháng, 12 tháng. Hết hạn thì tự về gói miễn phí.
  - Lý do: chuyển khoản VietQR không tự trừ tiền định kỳ. Cách này cũng nằm trong 4 quyết định đã chốt ngày 22/11 (`pricing`, mục 9).
- **Thanh toán:** PayOS (VietQR), có webhook xác nhận tự động.
- **Không tin app để biết ai có Plus.** Máy chủ kiểm Plus khi trừ lượt AI (`AiQuota`), app chỉ hiển thị.
- **Gói tháng 79k** (chốt 10/12), có gói 3 và 12 tháng rẻ hơn.
- **Mở bán theo kiểu "thành viên sáng lập"** cho người dùng sớm, giữ giá năm đầu. Xem mục 7 về thời điểm.

## 2. Miễn phí và Plus

| | Miễn phí | Plus |
|---|---|---|
| Học từ (Hiểu, Nhớ, Gặp, Dùng), ôn, Album, Bắt gặp, đoạn đọc có sẵn, trò chơi | Đủ | Đủ |
| Luyện nói, chấm phát âm trên máy, "từ khó nói" | Không giới hạn | Không giới hạn |
| Sao lưu, đồng bộ nhiều máy | Có (cần tài khoản) | Có |
| Bài đọc viết riêng cho từ của bạn | 2/ngày | 5/ngày |
| AI chữa câu của bạn | 5/ngày | 30/ngày |
| Nhận dạng giọng trên máy chủ (khi trình duyệt không nghe được) | 10/ngày | 50/ngày |
| Giọng tự nhiên cho câu mới (câu chưa có trong kho giọng) | Không (nghe giọng làm sẵn và giọng máy; `LEXICA_TTS_FREE=on` mở lại) | 50/ngày |
| Báo cáo âm hay sai theo tuần | – | Có, **khi làm xong** (mục 6, giai đoạn 3) |
| Oratio | Miễn phí, có giới hạn | Thêm buổi gửi đi chấm, **khi làm xong** |

**Về hạn mức Plus** (đã chốt 10/12: giữ như bảng trên):
- Ghi "dùng thoải mái, tối đa X/ngày", **không ghi "không giới hạn"**. Hạn mức là để chặn lạm dụng; người học bình thường không chạm tới.
- Plus **không bị trần cả app** của gói miễn phí chặn, vì người đã trả tiền không được bị chặn do người khác.
- Chỉ bán những gì đã có. Báo cáo âm theo tuần và thêm buổi Oratio chỉ đưa vào trang Plus khi đã làm xong.

## 3. Giá (đã chốt 10/12: gói tháng 79k)

| Gói | Giá | Quy ra mỗi tháng | Ghi chú |
|---|---|---|---|
| 1 tháng | 79.000đ | 79k | Mức thấp nhất trong 3 mức thử 79/99/129k (`pricing`, mục 9) |
| 3 tháng | 199.000đ | ~66k | Giảm ~16%. Khớp "lộ trình", người học hay nghĩ theo đợt |
| 12 tháng | 649.000đ | ~54k | Giảm ~32% |
| **Thành viên sáng lập** (100 người đầu) | 499.000đ cho 12 tháng | ~42k | Giữ giá này khi gia hạn năm sau. Đây là ưu đãi có hạn thật (100 suất), không phải đếm ngược giả |

Cả bốn mức giá đã chốt ngày 10/12. Giá nằm trong code (`apps/cortex-core-api/src/modules/plus/plans.ts`), đổi giá thì phải deploy lại.

**So sánh:**
- ELSA khoảng 145.000đ/tháng, gói năm 769.000–1.590.000đ (App Store VN, chụp 20/11).
- Hoà vốn hạ tầng (~2,5 triệu/tháng) cần khoảng 32 người mua gói tháng, hoặc khoảng 60 thành viên sáng lập.

### 3.1 Chi phí AI và biên lợi nhuận (ước tính thô)

Giả định:
- 1 USD ≈ 26.000đ, nên 79k ≈ $3,0.
- Giá Gemini lấy từ các trang tổng hợp, gấp đôi từ 01/01/2027.
- Chưa trừ phí PayOS. Chưa trừ thuế (khoảng 7% nếu vượt ngưỡng, cần hỏi lại).

**Đã giảm chi phí mỗi lần gọi** (10/12):
- Chữa câu và nhận dạng giọng chạy trên Gemini Flash-Lite, tắt chế độ "suy nghĩ".
- Model đặt được bằng `LEXICA_LITE_MODEL` / `LEXICA_SPEECH_MODEL`.
- Model rẻ lỗi thì tự hỏi lại model chính một lần.
- Giá Flash-Lite chưa kiểm trên trang chính thức. Ước giảm 3–5 lần.

**Chi phí cho một người dùng Plus** (với hạn mức ở mục 2):

| Người dùng xài | AI/tháng, 2026 → 2027 | Biên lãi ở 79k |
|---|---|---|
| 25% hạn mức (chăm) | ~$0,9 → ~$1,8 | ~70% → ~40% |
| 100% hạn mức (kịch trần, hiếm) | ~$3,5 → ~$7 | hoà → lỗ |

**Bài học từ bảng này:**
- Giọng câu mới (Gemini TTS) chiếm gần nửa chi phí.
- Khi chuyển sang VPS, chạy Kokoro trên máy chủ thì khoản này gần như bằng 0. Biên lãi khi đó khoảng 85% (2026) → 65% (2027) cho người dùng chăm.
- Theo dõi chi phí thật mỗi tuần trên Google Cloud Billing.

**Lớp học (B2B):** học viên trong lớp có giáo viên giao bài tự có Plus khi còn ở lớp, rời lớp thì mất. Giá trung tâm vẫn theo BUSINESS_MODEL, chưa tính ở đây.

## 4. Chỗ mời nâng cấp

Theo `paywalls`:
- Lời mời luôn có nút "để sau" cùng cỡ.
- Không bao giờ hiện trong onboarding, giữa phiên Hôm nay, hay dưới dạng popup.

1. **Hết lượt AI hôm nay** (đã có màn "hết lượt" ở chữa câu): thêm một dòng "Plus: 30 lần/ngày" và nút **Xem Plus**.
   - Bài đọc riêng: khi hết lượt, ghi một dòng nhỏ dưới đoạn có sẵn.
2. **Mốc ngày 14** của lộ trình (điểm chào chính, đã chốt): một thẻ trong màn kết quả, kèm số thật ("bạn đã dùng được X từ").
3. **Trang Tôi:** một ô "Gói của bạn" (Miễn phí / Plus đến ngày …). Đây là chỗ luôn tìm được, không chủ động mời.
4. **Sắp hết hạn** (Plus còn 3 ngày): một dòng ở Hôm nay, kèm push nếu người học đã bật push. Đây là lời nhắc duy nhất được phép chủ động.

## 5. Kỹ thuật

### 5.1 Dữ liệu (migration `0019_lexica_plus.sql`)

**Bảng `lexica_plus`:**
- Cột: `user_id` (pk), `plus_until`, `founder` (bool, giữ giá), `updated_at`.
- Người học chỉ đọc được dòng của mình. Không ai ghi trực tiếp.

**Bảng `lexica_orders`:**
- Cột: `order_code` (bigint, mã gửi PayOS), `user_id`, `plan` ('m1' | 'm3' | 'y1' | 'founder'), `amount`, `status` ('pending' | 'paid' | 'cancelled' | 'expired'), `created_at`, `paid_at`, `payos_ref`.
- Chỉ service role ghi.

**Hàm `lexica_plus_until(uid)`** (security definer):
- Trả ngày hết hạn xa nhất trong hai nguồn: `lexica_plus.plus_until` và lớp học đang tham gia (`cortex_class_members`).

**Hàm `lexica_grant_plus(uid, days, founder)`** (chỉ service role):
- Cộng thêm ngày, tính từ `max(now, plus_until)`.
- Dùng chung cho webhook, tặng tay, và chuyển khoản nhận tay khi PayOS lỗi.

**Test SQL:** `supabase/tests/plus.sql`, gồm:
- người khác không đọc được;
- cộng dồn đúng;
- lớp học cho Plus, rời lớp thì mất.

### 5.2 API (`apps/cortex-core-api`, module `plus`)

**`POST /v1/plus/checkout`** (cần tài khoản **không phải khách ẩn danh**):
1. Tạo đơn `pending`.
2. Gọi PayOS tạo link thanh toán.
3. Trả `checkoutUrl` và mã QR.

Phải là tài khoản thật để người học không mất Plus khi mất máy.

**`POST /v1/plus/payos/webhook`:**
1. Kiểm chữ ký bằng `PAYOS_CHECKSUM_KEY`.
2. Tìm đơn và kiểm đúng số tiền.
3. Đánh dấu `paid`, rồi gọi `lexica_grant_plus`.

Webhook có thể đến 2 lần, nên phải idempotent: đơn đã `paid` thì bỏ qua.

**`GET /v1/plus/me`:** trả `{ plus, until, founder, limits }` để app hiển thị.

**`AiQuota.take`:**
- Có tài khoản thì hỏi `lexica_plus_until`, cache 5 phút.
- Có Plus thì dùng `LEXICA_AI_PLUS` (mặc định ở mục 2) và bỏ qua trần cả app.

**Biến môi trường (Railway):**
- Mới: `PAYOS_CLIENT_ID`, `PAYOS_API_KEY`, `PAYOS_CHECKSUM_KEY` (bí mật, không đưa vào code hay chat), `LEXICA_AI_PLUS`.
- Giá đặt trong code, đổi giá thì deploy lại. Như vậy không ai sửa giá được bằng biến.

### 5.3 App Lexica

- **Trang `/plus`:**
  - Có: miễn phí và Plus khác gì (bảng mục 2), 3–4 gói, câu hỏi thường gặp (hết hạn thì sao, hoàn tiền, không tự trừ tiền).
  - Bấm mua thì chuyển sang trang PayOS, trả về `/plus?paid=1`.
  - Khi quay về, app hỏi `/v1/plus/me` vài lần đến khi thấy Plus.
- **Ô "Gói của bạn"** ở trang Tôi; các chỗ mời ở mục 4.
- **Gửi token khi xin giọng đọc mới:** `<audio src>` không gửi được token. Đổi thành `fetch` có token rồi phát blob, **chỉ với người có Plus**. Người miễn phí giữ nguyên như bây giờ.
- **Sự kiện PostHog** (thêm vào `docs/EVENTS.md`):
  - `plus_view` (`from`: limit | day14 | me | expiry)
  - `plus_checkout` (`plan`)
  - `plus_paid` (`plan`, `amount`). Gửi từ API sau khi webhook xác nhận, không gửi từ app.
  - `plus_dismiss`

### 5.4 Pháp lý và vận hành (việc của bạn, làm trước khi mở bán)

- **Thuế:** gọi Chi cục Thuế hỏi có cần đăng ký hộ kinh doanh trước khi thu không. Câu hỏi soạn sẵn trong `pricing`, mục 11.
- **PayOS:** mở tài khoản, tạo kênh thanh toán, lấy 3 khoá. **Cần kiểm:** PayOS có nhận cá nhân không hay phải là hộ kinh doanh/công ty, phí mỗi giao dịch bao nhiêu. Mình chưa kiểm được trên trang PayOS.
- **Điều khoản:** sửa trang điều khoản và trang riêng tư để thêm:
  - gói trả trước, không tự gia hạn;
  - hoàn tiền: đề xuất hoàn 100% trong 7 ngày đầu nếu chưa dùng hết hạn mức AI quá 3 ngày;
  - cách liên hệ.
- **Nhận tiền tay khi PayOS lỗi:** chuyển khoản thủ công, rồi bạn chạy `lexica_grant_plus` trong SQL Editor.

## 6. Thứ tự làm

| Giai đoạn | Việc | Ai | Ước công |
|---|---|---|---|
| 0 | Thuế, PayOS, chốt giá, điều khoản hoàn tiền | Bạn | 1 tuần (chờ giấy tờ) |
| 1 ✅ | Migration 0019 + test SQL; module `plus` API (checkout, webhook, me); `AiQuota` đọc Plus; trang `/plus`, ô ở trang Tôi, nút ở chỗ hết lượt; sự kiện | Dev | **Đã làm** (mục 9) |
| 1b | Thử thật với số tiền nhỏ (gói thử 2.000đ chỉ bật bằng biến môi trường), rồi tắt | Bạn + dev | 1 buổi |
| 2 ✅ | Thẻ mốc ngày 14, thẻ sắp hết hạn, push nhắc hết hạn (cần `LEXICA_PUSH_CRON=on`), Plus cho học viên trong lớp (migration `0020_plus_for_classes.sql`), trang giá `/lexica-plus` trên `landing` | Dev | **Đã làm** |
| 3 | Báo cáo âm theo tuần (giá trị Plus mới); thêm buổi Oratio cho Plus; thử 79/129k với nhóm khác | Dev, sau khi có số liệu | sau |

## 7. Khi nào mở bán

Kế hoạch marketing (`.agents/tong-quan-2026-12.md`, `pricing`, mục 7) đặt điều kiện trước khi đặt giá chính thức:
- ≥30 người dùng ≥3 phiên;
- có số quay lại sau 1 ngày (D1);
- ≥5 người cùng phân khúc trả lời phỏng vấn vòng 2.

Giai đoạn 1 của kế hoạch kết thúc 15/01/2027.

**Đề xuất:**
- **Làm kỹ thuật ngay** (giai đoạn 1 xong trước 15/01).
- **Mở bán thành viên sáng lập từ 15/01**, cho người dùng đã học ≥3 phiên. Nếu lúc đó chưa đủ 30 người thì chỉ mời trong phỏng vấn, chưa đặt nút công khai.

**Lý do:**
- Có nút mua thật là bài thử ý định trả tiền mạnh nhất (`pricing`, mục 6, "thử cam kết thật").
- Mở bán trước khi có người ở lại thì số người mua gần như bằng 0, và không biết vì giá hay vì sản phẩm.

## 8. Cần bạn quyết

1. ~~Giá~~ Đã chốt 10/12: 79k / 199k / 649k, sáng lập 499k/năm.
2. ~~Hạn mức Plus~~ Đã chốt 10/12: giữ như mục 2.
3. **Thời điểm mở bán:** từ 15/01 như mục 7, hay sớm hơn?
4. **Hoàn tiền 7 ngày** như mục 5.4?
5. **Sao lưu nhiều máy:** giữ miễn phí như `paywalls` đề xuất? BUSINESS_MODEL đang ghi là Plus.

## 9. Đã làm (giai đoạn 1)

**Dữ liệu:** `supabase/migrations/0019_lexica_plus.sql`, test ở `supabase/tests/plus.sql`.
- Hai bảng `lexica_plus` và `lexica_orders`. App không đọc hay ghi trực tiếp được bảng nào.
- Hàm cho API (chỉ service role gọi được):
  - `lexica_plus_until`: Plus của một người hết hạn khi nào;
  - `lexica_grant_plus`: cộng thêm ngày Plus;
  - `lexica_order_paid`: đánh dấu đơn đã trả và cộng ngày; gọi lại lần hai thì không cộng nữa;
  - `lexica_founders_sold`: đã bán bao nhiêu suất sáng lập.
- Hàm cho app: `lexica_plus_status` (Plus của chính mình).
- Plus cho học viên trong lớp: migration `0020_plus_for_classes.sql` (lớp chưa lưu trữ và có Lexica thì học viên có Plus, rời lớp thì mất; không có ngày hết hạn). Thêm cột `lexica_plus.expiry_pushed_for` để push nhắc hết hạn chỉ gửi một lần cho mỗi ngày hết hạn.

**API:** module `apps/cortex-core-api/src/modules/plus`.
- `GET /v1/plus/offer`: các gói đang bán; `open: false` khi chưa đặt khoá PayOS.
- `GET /v1/plus/me`: Plus của tôi (cần đăng nhập).
- `POST /v1/plus/checkout` `{plan}`: tạo đơn rồi trả link PayOS.
  - Cần tài khoản email, khách ẩn danh không mua được.
  - Tối đa 10 đơn mỗi giờ cho mỗi người.
  - Link sống 15 phút.
  - Nội dung chuyển khoản là `LX<mã đơn>`.
- `POST /v1/plus/payos/webhook`: PayOS gọi khi có tiền về.
  - Chữ ký sai thì từ chối.
  - Mã đơn lạ thì trả OK rồi bỏ qua. Đây là trường hợp PayOS gửi thử lúc bạn đăng ký webhook.
- Chữ ký PayOS tự viết, không thêm SDK. Test đối chiếu với chữ ký do SDK chính thức `@payos/node` 2.0.6 tạo ra.
- **Hạn mức AI:** người có Plus được `LEXICA_AI_PLUS` (mặc định 5/30/50/50), đếm theo tài khoản. Không bị trần theo IP hay trần cả app chặn. Trạng thái Plus được nhớ 5 phút; webhook xoá trí nhớ này ngay khi có tiền về.

**App Lexica:**
- Trang `/plus`: bảng miễn phí và Plus, các gói, câu hỏi thường gặp.
  - Bấm Mua thì sang trang PayOS.
  - Quay về `/plus?paid=<mã>` thì app hỏi máy chủ mỗi 3 giây, tối đa 1 phút.
  - Quay về `/plus?cancelled=<mã>` thì báo đã huỷ.
- Trang Tôi có dòng "Gói của bạn".
- Chỗ hết lượt chữa câu có link "Plus: 30 lần mỗi ngày".
- Cả hai chỉ hiện khi Plus đã mở bán (đã đặt khoá PayOS), hoặc khi người học đang có Plus.
- Sự kiện: `plus_view`, `plus_checkout`, `plus_paid` (`docs/EVENTS.md`).

**Chưa làm:**
- Giọng đọc mới cho người Plus vẫn tính theo IP như gói miễn phí, vì `<audio src>` không gửi được token.
- Giai đoạn 2 (mục 6).

### 9.1 Mở bán: việc của bạn, theo thứ tự

1. **Chạy SQL:** chạy `supabase/migrations/0019_lexica_plus.sql` trong Supabase SQL Editor, hoặc `bash supabase/migrate.sh up`.
2. **PayOS:**
   - Tạo kênh thanh toán, lấy Client ID, API Key, Checksum Key.
   - Đặt webhook: `https://<API>/v1/plus/payos/webhook`.
3. **Railway** (API), các biến:
   - `PAYOS_CLIENT_ID`, `PAYOS_API_KEY`, `PAYOS_CHECKSUM_KEY` (bí mật: không đưa vào code hay chat);
   - `LEXICA_PUBLIC_URL`, mặc định `https://lexica.cortexlearn.app`;
   - tuỳ chọn `LEXICA_AI_PLUS`.
   
   Có đủ ba khoá PayOS là Plus mở bán.
4. **Thử thật:**
   - Đặt `PLUS_TEST_PLAN=1`, mua gói thử 2.000đ bằng tài khoản của bạn, kiểm Plus bật trên trang Tôi.
   - Xoá biến này sau khi thử.
5. **Điều khoản:** trang `/terms` đã có mục "Lexica Plus" (bản nháp), bạn đọc lại. Chính sách hoàn tiền vẫn chờ bạn quyết (mục 8, câu 4).

**Muốn tạm dừng bán:** xoá một trong ba khoá PayOS. Người đã mua vẫn giữ Plus đến hết hạn.

**Tặng Plus hoặc nhận chuyển khoản ngoài PayOS:** chạy trong SQL Editor `select lexica_grant_plus('<user id>', 31);`.

