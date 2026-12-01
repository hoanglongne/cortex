# Audit onboarding Lexica (2026-11-22)

**Phạm vi:** luồng từ lần mở đầu tiên tới hết phiên "Hôm nay" đầu tiên. Đọc code, **chưa chạy thử trên máy, chưa có số liệu người dùng** (chưa có ai dùng). Không sửa code.
**Nguồn code:** `app/page.tsx`, `onboarding/page.tsx`, `components/TryFirst.tsx`, `OnboardingModal.tsx`, `LevelTestWelcome.tsx`, `test/*`, `path/setup/page.tsx`, `components/TodayCard.tsx`, `today/page.tsx`.
**Giới hạn:** chưa grep hết các sự kiện PostHog; chỉ biết chắc `today_start`, `today_stage`, `today_complete` có trong `today/page.tsx`. Chưa xác nhận có sự kiện cho các màn onboarding/test/setup.

## 1. Luồng thật hiện nay

Người mới mở `/` → `/onboarding` rồi đi qua:

| # | Màn | Việc phải làm | Có bỏ qua được không |
|---|---|---|---|
| 1 | Thử một thẻ (`TryFirst`) | Xem 1 thẻ, quẹt biết/chưa | Có ("Để sau") |
| 2–7 | `OnboardingModal` 6 bước: câu chêm → **chọn nhánh** → **chọn kiểu đời sống** → 4 bước → mỗi ngày một nút → lộ trình 30 ngày | Đọc, chọn 2 thứ bắt buộc | Nút X bỏ qua được, nhưng nút "Tiếp theo" bị khoá ở bước nhánh và bước đời sống |
| 8 | Chào mừng, chọn "Test nhanh" hoặc "Tự chọn level" | 1 lựa chọn | Có (tự chọn level) |
| 9 | Bài test: 15–30 câu, ~6 phút (theo chữ trên màn) | Trả lời | Không nếu chọn test |
| 10 | Kết quả test, nhận level | 1 nút | Có (chọn tay) |
| 11 | `/path/setup`: **chọn nhánh lần nữa**, chọn nhịp, thấy level | 1 nút "Bắt đầu phiên đầu tiên" | Không |
| 12 | `/today`: phiên đầu tiên (Ôn → Học → Đọc → Nói) | ~10 phút | Tạm dừng được |

**Hệ quả (suy từ code):** trước khi chạm vào giá trị thật (phiên Hôm nay), người mới phải qua khoảng 10 màn và, nếu chọn test, thêm khoảng 6 phút làm bài. Tôi ước tính tổng thời gian tới phiên đầu tiên là **10–15 phút**, rồi mới tới phiên ~10 phút. Đây là ước tính từ cấu trúc, chưa đo.

## 2. Aha moment: giả thuyết, chưa phải kết luận

Chưa có dữ liệu retention, nên **chưa thể xác định aha moment bằng số**. Giả thuyết để kiểm chứng khi có 30–50 người:

- **Ứng viên A (khuyến nghị theo dõi):** hoàn thành chặng "Học" đầu tiên (đọc câu chêm và đoán nghĩa) trong phiên đầu. Đây là lần đầu họ thấy khác biệt "câu chêm".
- **Ứng viên B:** hoàn thành `today_complete` ngày 1.
- **Ứng viên C:** một lần `speak_attempt` với `heard = true`.
- Cách kiểm: so D7 của người có/không có từng hành động trong 24 giờ đầu (cách làm đúng: chỉ tính hành động trong cửa sổ đầu, retention tính sau đó; xem skill). Với mẫu nhỏ chỉ ghi lại, đừng kết luận.

## 3. Phát hiện (Finding → Impact → Recommendation → Ưu tiên)

### F1. Quá nhiều màn trước phiên đầu — Ưu tiên CAO
- **Finding:** ~10 màn + bài test 15–30 câu trước `/today`.
- **Impact:** theo skill, 40–60% bỏ sau một phiên và 75–80% trong ngày đầu là mức phổ biến trong ngành (mốc chung, không phải số của Lexica). Mỗi màn thêm là một chỗ rơi. Trong 6 tuần ta chỉ cần ~30–50 người, mất ai cũng đau.
- **Recommendation (làm ở code, nhỏ):** cho người mới vào phiên đầu **ngay sau khi chọn nhánh**, với level mặc định theo nhánh (Giao tiếp: beginner/elementary), và đưa bài test thành lời mời **sau phiên đầu** ("Muốn Lexica chỉnh độ khó cho bạn? Làm test 6 phút"). Giữ nguyên cả test và chọn tay, chỉ đổi thứ tự.
- **Công sức:** vừa (1–2 ngày: sửa điều hướng ở `page.tsx`, `onboarding/page.tsx`, `path/setup`). Cần test lại luồng redirect (có nhiều nhánh `router.replace` dễ vòng lặp).

### F2. Hỏi nhánh hai lần — Ưu tiên CAO (dễ)
- **Finding:** nhánh được hỏi ở bước 2 của modal và hỏi lại ở `/path/setup` (có điền sẵn từ `readBranchPick()`).
- **Impact:** người dùng thấy lặp lại, dễ nghĩ app lỗi hoặc thừa.
- **Recommendation:** bỏ phần chọn nhánh khỏi `/path/setup` khi đã có `readBranchPick()`, chỉ còn chọn nhịp (hoặc dùng mặc định 10 từ/ngày, đổi sau). Công sức nhỏ.

### F3. Mặc định nhánh là `cert` (IELTS), trái với ICP đã chốt — Ưu tiên CAO
- **Finding:** `path/setup` dùng `old?.branch ?? readBranchPick() ?? 'cert'`.
- **Impact:** nếu người mới bỏ qua modal (nút X), họ vào nhánh Chứng chỉ, trong khi ta đang nhắm người học Giao tiếp.
- **Recommendation:** đổi mặc định sang `talk` trong giai đoạn thử nghiệm B2C, hoặc ép chọn nhánh. Một dòng code, nhưng là quyết định sản phẩm: **cần bạn xác nhận**.

### F4. Bước "kiểu đời sống" bắt buộc nhưng ít ảnh hưởng tới giá trị đầu — Ưu tiên TRUNG BÌNH
- **Finding:** nút Tiếp theo bị khoá tới khi chọn một trong 4 kiểu (người học thường, tech, doanh nghiệp, sinh viên).
- **Impact:** thêm một quyết định trước khi thấy giá trị. Mặt khác dữ liệu này đáng giá cho **persona** (đang thiếu 5 điểm dữ liệu trong `customer-research-2026-11.md`).
- **Recommendation:** giữ câu hỏi nhưng làm **không bắt buộc** (mặc định "Người học thường"), hoặc dời sang sau phiên đầu. Ghi nhận câu trả lời vào PostHog để có dữ liệu persona miễn phí.

### F5. Màn giải thích dài, thiếu "làm thay vì đọc" — Ưu tiên TRUNG BÌNH
- **Finding:** 4 bước của modal (4 bước của một từ, mỗi ngày một nút, lộ trình 30 ngày) là chữ. Điểm mạnh: `TryFirst` đã cho thử 1 thẻ trước. Điểm yếu: thẻ thử là **từ tiếng Anh đơn lẻ** (biết/chưa), không phải **câu chêm**, tức không cho thấy điểm khác biệt chính.
- **Impact:** người dùng thử cái "giống Duolingo/Quizlet" trước, rồi mới nghe giải thích câu chêm bằng chữ.
- **Recommendation:** đổi thẻ thử thành **một câu chêm thật** (câu tiếng Việt chêm 1 cụm tiếng Anh), kèm nghe phát âm. Dữ liệu có sẵn trong `talkCards.ts`. Rút modal còn 3 bước: ý tưởng, nhánh, "bắt đầu". Bỏ "lộ trình 30 ngày" và "4 bước" khỏi trước phiên đầu (đã có ở Home qua `GuideCard`, `StepNumbers`).

### F6. Phiên đầu dài ~10 phút với 4 chặng, chặng Đọc phụ thuộc mạng — Ưu tiên CAO (cần xem thực tế)
- **Finding:** `/today` chạy tuần tự Ôn → Học → Đọc → Nói. Người mới chưa có từ cần ôn, nên chặng Ôn thường trống. Chặng Đọc có thể gọi AI để viết đoạn (`generatedReading`) và có thể rơi vào thông báo "Mai thử lại nhé" khi mất mạng/quá tải. Chặng Nói cần mic.
- **Impact:** nếu Đọc hoặc Nói lỗi ở phiên đầu, **peak-end** của người mới là một màn lỗi hoặc "Chưa có từ nào để nói".
- **Recommendation:** (a) theo dõi tỉ lệ Đọc dùng nguồn nào (`today_stage` đã gửi `source`: ready/ai/quote/none); nếu `none` đáng kể thì cố định một đoạn có sẵn cho ngày 1; (b) cho phép "Xong hôm nay" sớm sau chặng Học ở ngày đầu, chặng Nói là phần thưởng chứ không bắt buộc; (c) hỏi quyền mic bằng một câu giải thích trước khi bật.
- **Cần:** chạy thử trên điện thoại thật để biết chặng nào gãy.

### F7. Không có sự kiện đo từng bước onboarding — Ưu tiên CAO (cho việc đo)
- **Finding:** (chưa xác nhận hoàn toàn) không thấy `capture()` ở onboarding/test/setup. `sign_up` chỉ có trong `auth.ts`, mà đăng nhập không nằm trong luồng chính (AuthGate dùng ở các trang như Bạn học).
- **Impact:** phễu trong `posthog-dashboard-lexica.md` (`sign_up` → `today_start` → `today_complete`) **bỏ lỡ phần lớn người mới**: người dùng ẩn danh không bao giờ `sign_up`. Ta sẽ không biết họ rơi ở màn nào.
- **Recommendation (code nhỏ, ~vài giờ):** thêm 5 sự kiện: `onb_try_done`, `onb_branch` (kèm `branch`), `onb_persona` (kèm kiểu), `test_start`/`test_done`, `path_start`. Đổi phễu biểu đồ 1 thành: `onb_try_done` → `path_start` → `today_start` → `today_complete`.
- **Làm trước khi mời bất kỳ ai** (nếu không, 6 tuần đầu sẽ thiếu dữ liệu quan trọng nhất).

### F8. Đăng nhập, lưu tiến độ — Ưu tiên TRUNG BÌNH (chưa rõ)
- **Finding:** tiến độ nằm trong store trên máy; `AuthGate` có ở các trang xã hội. Chưa rõ nếu người dùng đổi máy hoặc xoá dữ liệu trình duyệt thì mất không.
- **Impact:** người dùng phỏng vấn có thể đổi thiết bị giữa các buổi; mất streak là lý do bỏ.
- **Recommendation:** sau `today_complete` ngày 1, mời một lần "Lưu tiến độ bằng email" (đã có `InstallCard` hiện cho ngày đầu; có thể thêm một thẻ đăng nhập cạnh nó). **Cần bạn xác nhận** tiến độ có đồng bộ lên server hay chỉ nằm trên máy.

### F9. Cài app (PWA) hiện ở cuối ngày đầu — Ưu tiên THẤP
- **Finding:** `InstallCard` chỉ xuất hiện ở recap ngày đầu. Đây là đúng thời điểm (sau giá trị).
- **Recommendation:** giữ. Đo bao nhiêu người cài (chưa có sự kiện).

### F10. Cổng nhập "Cortex Hub" và popup gây nhiễu — Ưu tiên THẤP
- **Finding:** popup "Kết nối Cortex Hub" xuất hiện sau mỗi 25 từ, nếu `CORTEX_HUB_URL` có cấu hình. Popup "học quá nhiều" ở 30 từ.
- **Impact:** với người mới chưa biết Cortex là gì, đây là chữ lạ giữa lúc đang học.
- **Recommendation:** tắt popup Cortex Hub cho người dùng B2C trong 6 tuần đầu.

## 4. Thiết kế luồng đề xuất (phiên bản "thử nghiệm 6 tuần")

```
Mở link
 → [1] Một câu chêm thật (nghe + quẹt "biết/chưa")        ~30 giây
 → [2] "Bạn học tiếng Anh để làm gì?" Giao tiếp | Chứng chỉ ~10 giây (mặc định Giao tiếp)
 → [3] Vào thẳng phiên Hôm nay, level mặc định            
        Học (thẻ câu chêm) → Đọc → Nói (không bắt buộc)    ~6–10 phút
 → [4] Recap: số từ đã Hiểu/Nhớ/..., "Mai quay lại"
        + mời: Lưu tiến độ (email), Cài app, Làm test level
 → Ngày 2: nhắc quay lại (xem mục 6)
```
Số màn trước giá trị: 2 (so với ~10 hiện nay). Test, kiểu đời sống, 30 ngày: dời sang sau phiên đầu.

**Không cần thay đổi:** thiết kế phiên Hôm nay, recap, 4 số (đã tốt cho peak-end).

## 5. Việc nên làm theo thứ tự (phù hợp 1 người, 20–30h/tuần)

| Thứ tự | Việc | Công sức | Phụ thuộc |
|---|---|---|---|
| 1 | F7: thêm sự kiện onboarding + cập nhật phễu | vài giờ | trước khi mời ai |
| 2 | F2 + F3: bỏ hỏi nhánh lần 2, mặc định `talk` | ~2–3 giờ | bạn xác nhận F3 |
| 3 | F1: dời bài test ra sau phiên đầu | 1–2 ngày | cần test redirect |
| 4 | F5: đổi thẻ thử thành câu chêm, rút modal | 1 ngày | |
| 5 | F6: kiểm tra phiên đầu trên điện thoại thật, sửa chỗ gãy | 0,5–1 ngày | |
| 6 | F4, F8, F10: làm khi có phản hồi | | |

Nếu chỉ làm **hai** việc trước khi mời người thử: **F7** (để có dữ liệu) và **F1+F2+F3** (để họ tới được phiên đầu).

## 6. Email/nhắc quay lại

Chưa có hạ tầng email. Với 30–50 người đầu, **nhắn tay** (Zalo/Messenger) cho người đã phỏng vấn vào ngày 2 và ngày 5 ("hôm nay bạn thử phiên 10 phút nhé, có gì chưa ổn nói mình"), thay vì xây email tự động. Ghi lại ai quay lại sau nhắn, ai không. Push notification đang tắt trong code (`app/page.tsx` ghi rõ chưa có route đăng ký) nên đừng hứa nhắc tự động.

## 7. Thí nghiệm (chỉ khi đã có đủ người; trước đó chỉ ghi nhận)

Với <100 người không A/B được. Thay vào đó: quan sát 5–8 người đầu làm trên màn hình (Meet/Zoom, họ chia sẻ màn hình), ghi lại nơi họ dừng, đọc to, thắc mắc. Đây là "nghiên cứu người dùng" rẻ nhất và gắn với Việc 1 trong `marketing-ideas-2026-11.md`.

## 8. Câu hỏi cần bạn quyết định

1. Mặc định nhánh là `talk` trong giai đoạn thử (F3)?
2. Đồng ý dời bài test level ra sau phiên đầu (F1)? Nếu test dùng để chọn level tốt hơn, có thể giữ nó nhưng chỉ cho nhánh Chứng chỉ.
3. Tiến độ có lưu server khi chưa đăng nhập không (F8)?
4. Bạn muốn tôi triển khai F7 (sự kiện) và F2/F3 ngay không? Hiện tôi chỉ đề xuất, chưa sửa code.

## Changelog
- 2026-11-22 — Bản đầu: audit từ code, chưa có dữ liệu người dùng.
- 2026-11-22 — Đã triển khai (code Lexica): F7 (sự kiện `onb_*`, `test_*`, `path_start`), F2/F3 (không hỏi lại nhánh, mặc định `talk`), F1 (lần đầu bỏ bài test và màn setup: onboarding → thẳng `/today` với level beginner, 10 từ/ngày; mời làm test ở recap ngày đầu, sự kiện `test_invite_click`), F5 (thẻ thử là câu chêm; modal lần đầu còn 3 bước, kiểu đời sống không bắt buộc). e2e onboarding 6/6 qua; test "phiên Hôm nay" ở core-flow vẫn lỗi từ trước (chặng Đọc).
