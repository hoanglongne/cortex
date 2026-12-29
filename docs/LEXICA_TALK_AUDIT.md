# Giao tiếp: rà lại danh sách thẻ (issue #218)

Ngày rà: 2026-12-07. Phạm vi: bộ Giao tiếp đi kèm app (lúc rà 40 thẻ, nay đã 473) (`apps/lexica/app/data/talkCards.ts`). Thẻ Studio xuất bản qua gói `talk` (manifest) không đếm được từ repo; chủ dự án cần kéo số từ Studio để cộng vào.

## Kết luận ngắn
1. **Chưa đủ.** 40 thẻ ≈ **4 ngày** học ở nhịp 10 từ/ngày. Lộ trình là 30 ngày, tức cần khoảng **300 thẻ**.
2. **Rủi ro lớn hơn #178 nghĩ:** onboarding mặc định xếp người mới vào **Giao tiếp** (`OnboardingFlow.tsx`: `readBranchPick() ?? 'talk'`), và `generateInitialDeck` chỉ chia thẻ mới **của đúng nhánh** (không lùi sang Chứng chỉ). Người mới không chọn gì sẽ hết thẻ mới sau khoảng 4 ngày, đúng lúc quyết định ở lại hay bỏ.
3. **Chất lượng 40 thẻ hiện có tốt.** Mọi thẻ có câu dùng đúng cụm, có tình huống để nói và câu mẫu, nghĩa tiếng Việt, mức độ khớp elo (kiểm bằng `__tests__/unit/talkDeck.test.ts`). Vấn đề là **số lượng và độ phủ chủ đề**, không phải chất lượng.

## Độ phủ theo chủ đề (40 thẻ)
Gán tay theo nghĩa chính của từng cụm.

| Chủ đề | Số thẻ | Thẻ | Đánh giá |
|---|---|---|---|
| Công việc, họp, email | 12 | follow up, touch base, heads up, on the same page, get back to, out of office, work from home, push back, wrap up, bring up, on short notice, fill out | Thừa so với phần còn lại |
| Giải quyết vấn đề, thói quen | 10 | figure out, deal with, sort out, come up with, run out of, fall through, cut corners, get used to, get the hang of, give it a try | Đủ cho giai đoạn đầu |
| Gặp gỡ, nói chuyện thường ngày | 5 | catch up, hang out, no worries, take your time, look forward to | Thiếu: chào hỏi, giới thiệu, small talk |
| Đi lại, du lịch | 4 | on my way, running late, check in, pick up | Thiếu: hỏi đường, sân bay, khách sạn, taxi |
| Ý kiến, giao tiếp | 5 | make sense, keep in mind, point out, turn down, show up | Thiếu: bày tỏ ý kiến, đồng ý, từ chối lịch sự |
| Mua sắm, ăn uống | 3 | sold out, on sale, to go | Thiếu: gọi món, trả giá, thanh toán, đổi trả |
| Xin lỗi, cảm ơn, nhờ vả | 0 (1 phần) | — | **Trống**, và là nhóm hay dùng nhất |
| Sức khoẻ, khám bệnh | 0 | — | Trống |
| Điện thoại, hẹn gặp, tin nhắn | 0 | — | Trống |
| Phỏng vấn, xin việc | 0 | — | Trống |
| Nhà ở, thuê nhà, dịch vụ | 0 | — | Trống |
| Công nghệ, đồ điện tử | 0 | — | Trống |
| Phàn nàn, phản hồi dịch vụ | 0 | — | Trống |

Mức độ: 16 Cơ bản, 16 Trung cấp, 8 Nâng cao. Người mới chỉ có 16 thẻ Cơ bản (1,6 ngày).

## Mục tiêu đề xuất
| Mốc | Số thẻ | Ý nghĩa |
|---|---|---|
| Tối thiểu để mở lại làm nhánh mặc định | **150** | 15 ngày, đủ nửa lộ trình, đủ để thấy giá trị trước khi hết thẻ |
| Đủ lộ trình 30 ngày | **300** | 10 thẻ/ngày × 30 ngày; có ôn lại thì dư |
| Cân bằng mức độ | 40% Cơ bản, 40% Trung cấp, 20% Nâng cao | Hiện 40/40/20 trên 40 thẻ, giữ tỉ lệ này |
| Số thẻ mỗi chủ đề | 12–20 | 15–20 chủ đề, mỗi chủ đề một "tuần" nhỏ |

Thứ tự sản xuất theo mức hay dùng: (1) xin lỗi, cảm ơn, nhờ vả, đồng ý/từ chối; (2) chào hỏi, giới thiệu, small talk; (3) ăn uống, mua sắm, thanh toán; (4) đi lại, sân bay, khách sạn, hỏi đường; (5) điện thoại, hẹn gặp, tin nhắn; (6) sức khoẻ; (7) phỏng vấn; (8) phàn nàn, phản hồi; (9) nhà ở, công nghệ. Công việc/họp đã đủ, chưa cần thêm.

## Tiêu chí chất lượng cho mỗi thẻ
Đã kiểm tự động cho thẻ đi kèm app (`talkDeck.test.ts`), và là chuẩn khi duyệt thẻ Studio:
1. Id duy nhất, cụm không trùng thẻ khác.
2. **Câu dùng thật** bằng tiếng Việt chêm tiếng Anh, chứa đúng cụm, nói chuyện tự nhiên (không phải câu sách giáo khoa).
3. **Tình huống để nói** (`situation.prompt`) và **câu mẫu** (`situation.model`) có chứa cụm.
4. Nghĩa tiếng Việt ngắn, đúng nghĩa trong ngữ cảnh.
5. Mức độ và elo khớp nhau (Cơ bản 800–899, Trung cấp 900–1199, Nâng cao 1100–1500).
6. **Có audio** cho cụm và câu (theo `docs/LEXICA_AUDIO_SPEC.md`). Chưa kiểm được từ repo: cần xem gói `talk` đã xuất bản.
7. Người bản ngữ hoặc giáo viên duyệt lại cụm có ghi chú sắc thái (ví dụ *touch base* mang giọng công sở Mỹ).

## Đã chọn hướng B (cập nhật)
- **Thẻ**: bộ đi kèm app nay có **473 thẻ** (187 Cơ bản / 206 Trung cấp / 80 Nâng cao), vượt mốc 300 để phủ 30 ngày ở nhịp 10 từ/ngày, phủ các chủ đề thiếu: hỏi lại khi nghe chưa rõ, đề nghị và lời khuyên, đồng ý và phản đối, khen và động viên, dịch vụ và sửa chữa, đặt chỗ, du lịch, giải trí và mạng xã hội, công nghệ, email công việc, công việc, tiền và ngân hàng, thời tiết, sở thích, gia đình và quan hệ, học tập, cảm xúc, khẩn cấp, tiệc tùng, chỉ đường, việc nhà, nối ý khi nói, xin lỗi và cảm ơn, nhờ vả, chào hỏi, gọi món, mua sắm, thanh toán, sân bay, khách sạn, điện thoại, hẹn lịch, sức khỏe, phỏng vấn, khiếu nại, nhà ở, công nghệ. `talkDeck.test.ts` kiểm cụm xuất hiện đủ trong câu và câu mẫu.
- **Đường lùi**: khi người học Giao tiếp đã bắt đầu hết mọi cụm ở mức của mình, Home hiện thẻ đề nghị chuyển sang Chứng chỉ (`TalkRanOutCard`, sự kiện `talk_ran_out_switch`).

## Còn lại (chưa làm được từ repo)
- **Bảng để duyệt:** `docs/LEXICA_TALK_REVIEW.md` liệt kê cả 473 thẻ (cụm, nghĩa, câu dùng thật, tình huống, câu mẫu) kèm cột "Duyệt" cho người bản ngữ. Tạo lại bằng `node --experimental-strip-types scripts/talk-review.mjs` trong `apps/lexica`.
- **Âm thanh:** thẻ đi kèm app đã nằm trong danh sách của `tools/lexica-voices` (qua `getAllCards`). Chạy workflow **Lexica voices** trong tab Actions một lần (cần secrets Supabase) là có đủ giọng cho cả 473 thẻ. Chưa kiểm sau khi chạy.
- 433 thẻ mới do AI soạn, **chưa có người bản ngữ duyệt** sắc thái nghĩa. Nên duyệt trước khi kéo người dùng mới.
- Âm thanh cho thẻ mới chưa kiểm.
- Gói `talk` từ Studio không đếm được từ repo; số này cộng thêm vào 473 thẻ đi kèm.

## Tiêu chí giữ thẻ (issue #339, 2026-12-17)
Người học phản hồi: nhiều thẻ Giao tiếp dễ đến mức coi thường ("miss you", "take the subway"). Từ nay một thẻ chỉ được phát nếu thoả ít nhất một ý:
1. **Người Việt hay nói sai hoặc dịch từng chữ sai**: "get used to" (khác "used to"), "look forward to" (đi với V-ing), "it depends", "would you mind".
2. **Người bản ngữ dùng nhiều mà sách ít dạy**: "I hate to bother you", "call it a day", "cut it out", "caught off guard".
3. **Sắc thái lịch sự hoặc giọng điệu**: "I was wondering if", "with all due respect", "if you don't mind".
4. **Thành ngữ và cụm động từ** nghĩa không đoán được từ từng chữ: "come across", "turn out", "bite the bullet".

Bỏ (ngừng phát) cụm mà người học từ B1 đã biết và đứng riêng không dạy thêm gì: lời chào cơ bản, chỉ đường ("turn left"), đồ ăn thức uống, việc nhà ("do the dishes"), "happy birthday"…

Đã làm: ngừng phát **125 thẻ** (`TALK_RETIRED` trong `app/data/talkCards.ts`; thẻ vẫn còn trong bộ nên tiến độ đã có không mất), thêm **41 thẻ** sâu hơn (g475 đến g516). Còn lại để phát: 61 Cơ bản, 224 Trung cấp, 95 Nâng cao. Người chọn mức Cơ bản chỉ có khoảng 6 ngày thẻ mới rồi được gợi ý lên mức tiếp (thẻ "hết thẻ mới" của #218).

Chưa làm được: người bản ngữ duyệt (#218). Việc phân loại "quá dễ" ở đây là phán đoán của AI, nên danh sách `TALK_RETIRED` là chỗ người duyệt nên xem đầu tiên.

## Đổi luật chọn thẻ (2026-12-26, thay cho mục trên)
Người dùng thử vẫn thấy nhiều cụm "nhảm tới mức nực cười". Lần trước chỉ bỏ những cụm trông quá dễ, nên phần còn lại vẫn đầy "to go", "I'm full", "the bill". Luật mới đảo ngược: **cụm nào không viết được lý do đáng học thì không được phát**.

- Lý do nằm ở `app/data/talkNotes.ts`, hiện ngay dưới nghĩa trên thẻ. Lý do hợp lệ: nghĩa không đoán được từ từng chữ, lỗi người Việt hay mắc, hoặc nói được với ai. "Hay dùng" không phải lý do.
- `TALK_RETIRED` tự tính: mọi thẻ không có ghi chú. Thẻ đó không được phát, không vào Ôn, Nói, Chơi, Album; tiến độ cũ vẫn giữ.
- Đang phát **292 thẻ**: 139 thẻ cũ có lý do, 153 cụm mới (g517 đến g669). Không còn mức Cơ bản trong nhánh này.
- Nhánh Giao tiếp không còn chặn theo mức. Độ khó bắt đầu theo mức đã chọn rồi tăng theo những cụm người học nói đã biết (`lib/journey/talkLevel.ts`).
- Thẻ thử đầu tiên khi mở app chỉ lấy từ `FIRST_PHRASES` (`TryFirst.tsx`): cụm trông dễ mà nghĩa bất ngờ.
- Ghi chú và cụm mới do AI soạn, vẫn cần người bản ngữ duyệt (#218). Gói `talk` từ Studio không qua luật này.

## Đủ thẻ cho 30 ngày ở nhịp 15 từ/ngày (2026-12-28)
Bộ 292 thẻ hết trước ngày 30 ở nhịp 10, và khoảng ngày 20 ở nhịp 15. Thêm **291 cụm** (g670 đến g960), đang phát **583 thẻ**: 255 Trung cấp, 328 Nâng cao.

- Vẫn theo luật ở mục trên: cụm nào cũng có ghi chú vì sao đáng học. Khi soạn đã bỏ những cụm còn quá dễ (give up, pay attention, rush hour, take a nap…).
- Không thêm từ đơn: nhánh này toàn cụm, game cần từ đơn (Mưa từ, Lưới chữ, Thám tử) vẫn khoá với nhánh này.
- Chủ đề được thêm nhiều: cảm xúc, quan hệ, tiền bạc và trả giá, công việc, sức khoẻ, đồng ý và phản đối khéo, xin phép và từ chối lịch sự, nối ý khi kể chuyện, tục ngữ có câu tương đương trong tiếng Việt.
- Chưa làm: người bản ngữ duyệt (`LEXICA_TALK_REVIEW.md`), giọng đọc thu sẵn cho cụm mới (chạy workflow **Lexica voices**).

## Thêm cụm gắn với tình huống (2026-12-29)
Rà lại 583 thẻ cho #218: đủ số lượng, thẻ nào cũng đủ nghĩa, tình huống, câu mẫu, ghi chú, không trùng. Nhưng khi bỏ cụm quá dễ, gần hết cụm gắn với một tình huống cụ thể cũng bị bỏ theo, nên bộ thẻ nghiêng về thành ngữ. Thêm **40 cụm** (37 thẻ mới g961 đến g999, và viết lại 3 thẻ đã ngừng: g380, g398, g401), đang phát **623 thẻ**.

| Tình huống | Cụm thêm |
|---|---|
| Sân bay, khách sạn, đi chơi (9) | a red-eye, bump me up to, a tight connection, on standby, clear customs, an aisle seat, travel light, a tourist trap, jet lag |
| Thuê nhà, sửa chữa (8) | put down a deposit, utilities included, break the lease, wear and tear, a handyman, act up, a fixer-upper, move in with |
| Phỏng vấn, xin việc (8) | walk me through, hand in my notice, a good fit, room to grow, wear many hats, a steep learning curve, a track record, between jobs |
| Họp online, công nghệ (7) | you froze, jump on a call, hop off, a hard stop, back it up, the site is down, turn it off and on again |
| Khiếu nại, đổi trả (8) | I was overcharged, make it right, store credit, final sale, get the runaround, under warranty, out of order, let it slide |

- Id chỉ còn tới g999 (test bắt dạng `g` và ba chữ số). Còn trống g967 và g997; thêm nhiều hơn thì phải nới dạng id trước.
- Lần chạy **Lexica voices** ngày 2026-12-15 chỉ có tới g474, nên cần chạy lại một lần. Lần đó cũng báo không có manifest Studio ở `CONTENT_MANIFEST_URL` (404), tức là chưa có gói `talk` nào để cộng thêm.
- Còn lại của #218: người bản ngữ duyệt (`LEXICA_TALK_REVIEW.md`), chạy giọng đọc rồi nghe thử.

## Đọc lại cả 623 cụm, chọn 60 cụm hỏi trước (2026-12-29)
- **Sửa ngay 29 cụm**: câu mẫu cứng như sách (`Let us call it a day`, `I am going to hit the sack`), câu mẫu lệch tình huống hoặc lệch ghi chú (g029, g342, g447, g475, g478, g833), nghĩa sai (g357 `for what it's worth` không phải "dù sao thì"), ghi chú ngược (g317 `hear me out` mềm hơn `listen to me`), chữ `i` viết thường (g486, g488), hai cụm dùng chung một câu (g696 trùng g661).
- **60 cụm còn phân vân** nằm ở `LEXICA_TALK_REVIEW_TOP.md`, bản điền câu trả lời là `LEXICA_TALK_REVIEW_TOP.csv`. Mỗi cụm một câu hỏi bằng tiếng Anh, chừng 30 phút.
- 25 câu mẫu đã đổi, nên cần chạy lại **Lexica voices** để có giọng đọc cho câu mới.
