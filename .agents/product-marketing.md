# Product Marketing Context — Lexica (app dẫn đầu của hệ sinh thái Cortex)

**Document version:** v5 (v4 + kế hoạch marketing-ideas 6 tuần, xem `.agents/marketing-ideas-2026-11.md`; các mục [GIẢ ĐỊNH] còn lại vẫn chờ xác nhận)
**Last updated:** 2026-11-20
**Research:** xem `.agents/customer-research-2026-11.md` (độ tin cậy thấp–trung bình, chưa có lời người học thật)

> Cách đọc: mục nào ghi **[GIẢ ĐỊNH]** là suy ra từ code/docs, cần bạn xác nhận. Mục **[THIẾU DỮ LIỆU]** là chưa có số thật.
> Nguồn: `apps/lexica` (layout.tsx, OnboardingModal.tsx), `docs/LEXICA_DIRECTION.md`, `docs/BUSINESS_MODEL.md`, `docs/ECOSYSTEM_STRATEGY.md`, README các app.
> Lưu ý nguồn cũ: `apps/lexica/LEXICA_MASTER_CONTEXT.md` và `LEXICA_SITEMAP_AND_FEATURES.md` (từ vựng IELTS kiểu Tinder swipe, "Funnel App" dẫn sang Oratio, energy 30/ngày) đã **lỗi thời** so với `LEXICA_DIRECTION.md` (17/10/2026). Bản này ưu tiên bản mới.

## Product Overview
**One-liner:** Lexica – học từ tiếng Anh từ chính câu tiếng Việt của bạn. (title hiện tại trên app)
**What it does:** Mỗi ngày một phiên ngắn (~10 phút): Ôn → Học → Đọc → Nói. Từ mới đến trong câu tiếng Việt có chêm tiếng Anh (đúng cách người Việt vẫn nói), rồi dần chuyển sang đoạn văn tiếng Anh và luyện nói thành tiếng, máy nghe và chấm. Mỗi từ đi qua 4 bước: **Hiểu → Nhớ → Gặp → Dùng**, và app chỉ đếm từ bạn "dùng được".
**Product category:** App học từ vựng tiếng Anh cho người Việt (người học tìm bằng: "app học từ vựng IELTS", "học từ vựng tiếng Anh", "flashcard", "luyện nói"). **[GIẢ ĐỊNH]** Chưa rõ họ nghĩ đến Lexica là "app flashcard" hay "app luyện IELTS".
**Product type:** PWA (Next.js), cài từ trình duyệt; có kế hoạch app native và extension (`LEXICA_NATIVE_APP_PLAN.md`, `apps/lexica/extension`).
**Business model:** Freemium (theo `BUSINESS_MODEL.md`, bản nháp, giá chưa kiểm chứng):
- Miễn phí: học từ hằng ngày, Album, Bắt gặp, Đọc, luyện nói chấm trên máy, không giới hạn. Không quảng cáo.
- **Cortex Plus** 79–99k đ/tháng hoặc 599–799k đ/năm: phần tốn chi phí AI (nhận xét câu không giới hạn, bài đọc viết riêng nhiều hơn, báo cáo âm theo tuần) và thêm buổi Oratio; giả thuyết, chờ phỏng vấn.
- B2B: giáo viên lẻ ~199k đ/tháng (≤30 học viên); trung tâm ~30–50k đ/học viên/tháng. Học viên trong lớp tự có Plus.
- **[THIẾU DỮ LIỆU]** Chưa có thanh toán chạy thật (kế hoạch: PayOS/VietQR, tháng 2–3).

## Target Audience
**Target users (ĐÃ CHỐT v2):** Hai nhánh trong cùng sản phẩm:
1. **Giao tiếp (ICP dẫn đầu ngay bây giờ, B2C)**: người Việt muốn dùng cụm từ đời thường, hội thoại, nói theo tình huống.
2. **Chứng chỉ (ưu tiên dài hạn, B2B)**: người luyện IELTS (sau này TOEIC/VSTEP), từ vựng map theo band (`LEXICA_IELTS_MAPPING.md`). Đây là nhánh "ra tiền" hơn.
Thứ tự: bắt đầu B2C + Giao tiếp để có người dùng và dữ liệu; chuyển trọng tâm sang Chứng chỉ + B2B (giáo viên, trung tâm) khi đã có số liệu. Mọi quyết định marketing hiện tại phải phục vụ B2C Giao tiếp, nhưng không được làm hỏng đường sang IELTS/B2B.
**B2B buyers (dài hạn):** giáo viên IELTS tự mở lớp, trung tâm tiếng Anh nhỏ (qua app `teach`). **Trung tâm là ĐỐI TÁC, không phải đối thủ** (v2): Lexica nhận phần "giữa hai buổi học", không thay lớp học.
**Primary use case:** "Biết nghĩa nhưng không nói/dùng ra được" — từ "nghe quen" tới "nói ra được".
**Jobs to be done:**
- Nhớ từ mới lâu hơn một tuần mà không phải ép bản thân ngồi học dài.
- Dùng được từ đó khi nói/viết (IELTS Speaking/Writing hoặc đời thường).
- (Giáo viên) Giữ học viên học đều giữa hai buổi, thấy được ai đang bỏ.
**Use cases:** lộ trình 30 ngày (10/15 từ/ngày); ôn SRS; đọc đoạn văn có từ; dán đoạn đọc ngoài app để app tô từ đã học ("Bắt gặp"); viết "một câu hôm nay"; "Hẹn dùng" ngoài đời; giao bài theo lớp.

## Personas (B2C chủ yếu; B2B tách riêng)
| Persona | Cares about | Challenge | Value we promise |
|---|---|---|---|
| **Người học giao tiếp (ưu tiên 1, B2C)** **[GIẢ ĐỊNH chi tiết]** | Nói được trong họp, email, tin nhắn, đời thường | Biết từ nhưng không dám dùng | Cụm từ theo nghề/tình huống, hẹn dùng ngoài đời |
| Người luyện IELTS (dài hạn) **[GIẢ ĐỊNH]** | Band mục tiêu, vốn từ đúng band | Học từ rồi quên; học danh sách khô | Từ nhớ lâu và dùng được qua 4 bước, có luyện nói |
| Giáo viên / trung tâm (B2B) | Học viên học đều, báo cáo cho phụ huynh | Không biết học viên làm gì giữa buổi | Giao bài từ Lexica, thấy 4 con số/học viên, cảnh báo bỏ học |

## Problems & Pain Points
**Core problem:** Người Việt không thiếu từ tiếng Anh; họ thiếu con đường để một từ đi từ "nghe quen" tới "nói ra được". (`LEXICA_DIRECTION.md`)
**Why alternatives fall short:**
- Flashcard/Quizlet/Anki: học nghĩa tách khỏi ngữ cảnh, dễ "nhớ mặt chữ" nhưng không dùng được. **[GIẢ ĐỊNH]**
- Duolingo: chung chung, không bám IELTS/ngữ cảnh người Việt. **[GIẢ ĐỊNH]**
- ELSA: mạnh phát âm, không phải vốn từ theo ngữ cảnh, giá cao hơn. **[GIẢ ĐỊNH — cần kiểm]**
**What it costs them:** thời gian học lại từ đã quên, điểm band thấp hơn kỳ vọng, tiền trung tâm. **[THIẾU DỮ LIỆU]**
**Emotional tension:** xấu hổ khi nói sai/không dám nói; cảm giác "học hoài mà không thấy tiến bộ". **[GIẢ ĐỊNH]**

## Competitive Landscape
**Direct (ĐÃ CHỐT v2): ELSA và Duolingo** — đối thủ chính cần so sánh. Chi tiết cần nghiên cứu bằng skill `competitors`.
**Secondary:** Quizlet/Anki, Memrise, các app từ vựng VN (không phải trọng tâm).
**Indirect:** ghi sổ tay từ, tra từ điển rồi quên, YouTube/Facebook group.
**Đối tác (không phải đối thủ):** các trung tâm tiếng Anh/IELTS — kênh phân phối và khách B2B.
(`BUSINESS_MODEL.md` đã nêu ELSA gọi vốn lớn, Duolingo miễn phí, hàng loạt app IELTS.)

## Differentiation
**Key differentiators (theo code/docs):**
- **Thẻ câu chêm**: từ mới vào bằng câu tiếng Việt chêm tiếng Anh quen thuộc, tiếng Việt rút dần.
- **4 bước, chỉ đếm từ "dùng được"**, không đếm từ "đã xem".
- **Luyện nói ngay trong vòng học**, chấm phát âm chạy trên máy, có thư viện lỗi cho giọng Việt (`BUSINESS_MODEL.md`).
- **Có giáo viên đi cùng**: app `teach` cho lớp học; Oratio để thi thử Speaking với người thật.
- Không quảng cáo; phần học từ cốt lõi luôn miễn phí.
**How we do it differently:** bắt đầu từ cách người Việt đang nói thật, không từ danh sách từ.
**Why that's better:** từ gắn với đời mình nên nhớ lâu và dùng được hơn. **[THIẾU BẰNG CHỨNG — chưa có dữ liệu retention/kết quả]**
**Why customers choose us:** **[THIẾU DỮ LIỆU]** chưa có người dùng thật để hỏi.

## Objections & Anti-Personas **[GIẢ ĐỊNH]**
| Objection | Response |
|---|---|
| "Có ELSA/Duolingo rồi" | Lexica tập trung vốn từ dùng được theo ngữ cảnh Việt, không chỉ phát âm hay game chung |
| "Chêm tiếng Anh vào câu Việt có đúng cách học không?" | Chỉ là cửa vào; rút dần sang đoạn tiếng Anh và nói thành tiếng |
| "App miễn phí có đáng tin không?" | Phần học từ cốt lõi miễn phí, không quảng cáo; chỉ khoá thứ tốn tiền thật (AI, chấm chi tiết) |
**Anti-persona:** người muốn lên band nhanh trong vài ngày; người chỉ cần luyện ngữ pháp/Writing; người cần học hoàn toàn bằng tiếng Anh (không muốn tiếng Việt).

## Switching Dynamics **[GIẢ ĐỊNH]**
**Push:** học danh sách từ rồi quên; app hiện tại nhàm hoặc không bám IELTS.
**Pull:** 10 phút/ngày, thấy rõ "bao nhiêu từ đã dùng được" sau 30 ngày; luyện nói ngay trong app.
**Habit:** đang dùng Quizlet/Anki/sổ tay, hoặc chỉ học ở trung tâm.
**Anxiety:** mất công chuyển danh sách từ cũ; sợ PWA không bền (cài thế nào?); sợ phát âm bị chấm sai.

## Customer Language
**[THIẾU DỮ LIỆU]** Chưa có phỏng vấn/review thật. Nên chạy skill `customer-research` rồi cập nhật mục này. Cụm từ thật có trong sản phẩm:
- "câu chêm", "từ nghe quen → nói ra được", "từ dùng được", "Hôm nay", "Câu của bạn", "Bắt gặp".
**Words to use:** từ dùng được, câu chêm, 10 phút mỗi ngày, 4 bước, nói ra được.
**Words to avoid:** **[GIẢ ĐỊNH]** "học thuộc lòng", "hack band", "cam kết lên band" (chưa có bằng chứng; chính docs nói không nên hứa "quy ra band" khi chưa có số).
**Glossary:**
| Term | Meaning |
|---|---|
| Hiểu / Nhớ / Gặp / Dùng | 4 bước của một từ; Đời là bước 5 (dùng thật ngoài đời) |
| Phiên Hôm nay | Phiên học chính mỗi ngày: Ôn → Học → Đọc → Nói |
| Hai nhánh | Chứng chỉ (IELTS) và Giao tiếp |
| Câu của bạn | Câu người học tự viết/dùng, được lưu để hiện khi ôn |
| Cortex Plus | Gói trả phí (dự kiến) |

## Brand Voice **[GIẢ ĐỊNH — rút từ copy trong app]**
| Attribute | Means | Doesn't mean | Example line |
|---|---|---|---|
| Gần gũi, thật | Nói như người Việt nói, có chêm tiếng Anh | Suồng sã, teen-code | "Người Việt vẫn chêm tiếng Anh khi nói. Lexica bắt đầu từ đúng đó." |
| **Đóng góp cho cộng đồng, cho đi tri thức** (thêm v2) | Chia sẻ miễn phí phần cốt lõi, không quảng cáo, tri thức mở cho người Việt | Làm từ thiện sáo rỗng, hô khẩu hiệu "vì cộng đồng" | "Phần học từ cốt lõi luôn miễn phí, không quảng cáo." (cần thêm ví dụ thật: nội dung mở, mẹo học chia sẻ) |
| Thành thật | Không hứa quá; nói rõ ước lượng | Né tránh số liệu | "Lexica chỉ đếm từ bạn dùng được." |
| Gọn, bình tĩnh | Ngắn, ít hô hào | Lạnh lùng | "10 phút mỗi ngày." |
**Tone by context:** Support: ấm, ngắn. Launch: cụ thể, kèm ví dụ. Errors: nhẹ nhàng ("Chưa dùng thì giữ hẹn thêm một ngày"). Sales (B2B): số liệu lớp, tiết kiệm công giáo viên. Social: ví dụ câu chêm hài hước, đời thường.
**Terms we own:** "câu chêm", "từ dùng được".
**Never use (and why):** bản cũ "Cyber-Arcade", "dopamine", "Tinder swipe" (định vị cũ đã đổi sang học nghiêm túc, vui đứng sau lớp học). **[GIẢ ĐỊNH]**

## Proof Points
**Metrics:** **[THIẾU DỮ LIỆU]** chưa có. Cần số: retention D1/D7/D30, số từ đạt bước Dùng/tuần, tỉ lệ hoàn thành phiên Hôm nay (PostHog đã có sự kiện).
**Customers:** chưa có trung tâm trả tiền; kế hoạch thí điểm 3–5 lớp (60–100 học viên) trong 4–6 tuần.
**Testimonials:** chưa có.
**Value themes:**
| Theme | Proof |
|---|---|
| Từ dùng được, không chỉ biết | 4 bước + luyện nói trong app (có thật trong sản phẩm; kết quả chưa đo) |
| Học theo đời mình | Chọn nghề/kiểu đời sống để câu ví dụ giống chuyện của mình (có trong onboarding) |
| Miễn phí phần cốt lõi, không quảng cáo | Chính sách trong `BUSINESS_MODEL.md` |

## Hệ sinh thái Cortex (không viết định vị riêng, chỉ để cross-sell)
| App | Vai trò | Ghi chú |
|---|---|---|
| **Lexica** | App học từ, dẫn đầu | Định vị đầy đủ ở trên |
| **Oratio** | Thi thử IELTS Speaking với người học thật (LiveKit, ghép theo band, chấm nhau 4 tiêu chí, không AI) | Cổng nâng cấp tự nhiên từ Lexica; 2 buổi miễn phí/tuần theo kế hoạch |
| **Teach** (`apps/teach`) | App cho giáo viên/trung tâm: lớp, giao bài, báo cáo | Kênh B2B, ra tiền sớm nhất theo `BUSINESS_MODEL.md` |
| **Studio** | Back office tạo nội dung (Trend Drops, cụm giao tiếp, hội thoại) | Nội bộ, không marketing |
| **Synapse** | Game kịch bản giao diện terminal | **[GIẢ ĐỊNH]** chưa rõ vai trò marketing |
| **Solilo, lexica-teach** | Chưa có README/nội dung | Bỏ qua |
| **Landing** | Trang giới thiệu hệ sinh thái; chưa thấy trang giá | Cần trang giá khi có Plus |

## Goals
**Business goal (v2):** Giai đoạn 1: có người dùng thật B2C nhánh Giao tiếp và đo retention. Giai đoạn 2: chuyển sang Chứng chỉ + B2B trung tâm để có doanh thu. Hoà vốn ~2,5 triệu đ/tháng (~26 người trả Plus hoặc ~65 học viên B2B).
**Conversion action:** Bắt đầu phiên Hôm nay đầu tiên và quay lại ngày 2. **[CẦN XÁC NHẬN]**
**Current metrics:** Chưa có. Lexica chưa cho người ngoài dùng. Chạy tại **lexica.cortexlearn.app**.
**Ràng buộc nguồn lực (v2):** ngân sách ~3 triệu đ/tháng; 1 người; 20–30 giờ/tuần cho toàn bộ công việc (nhớ: bao gồm cả code, không chỉ marketing). Hệ quả: chỉ chọn kênh miễn phí/rẻ, tối đa 2–3 việc cùng lúc.
**Lưu ý lệch hướng:** docs trước đây (`ECOSYSTEM_STRATEGY.md`) đề xuất thí điểm 3–5 lớp trước (B2B). Quyết định hiện tại là B2C trước. Cần giữ một đường nhỏ để làm quen vài giáo viên/trung tâm làm đối tác sớm.

## Đã chốt ở v2 / còn mở
- Đã chốt: ICP = Giao tiếp + B2C trước, Chứng chỉ + B2B về lâu dài; đối thủ = ELSA, Duolingo; trung tâm = đối tác; chưa có người dùng; URL lexica.cortexlearn.app (chưa mở công khai); ngân sách 3 triệu/tháng, 1 người, 20–30 giờ/tuần; giọng thêm "đóng góp cộng đồng, cho đi tri thức".
- Còn mở: (1) Persona người học giao tiếp cụ thể là ai (nghề, tuổi, tình huống)? (2) Khi nào mở cho người ngoài dùng (soft launch)? (3) Có cộng đồng/mạng lưới sẵn (Facebook group, bạn bè, giáo viên quen) để mời thử?

## Paid Ads
Không áp dụng (docs nói không chạy quảng cáo, chưa có ngân sách).

## Learnings
*Decisions and tested lessons. Newest first. Keep it to about 20 active entries.*
| Date | Learning | Evidence | Applies to | Status |
|------|----------|----------|------------|--------|
| 2026-12-04 | Giọng Việt AI mã nguồn mở (Piper vivos, vais1000) nghe không tự nhiên; tự thu tiếng Việt, máy chỉ đọc câu Anh và dựng | Bạn nghe 2 bản thử | Việc 2, video | Decided |
| 2026-12-03 | Video: tự quay mặt + AI hỗ trợ dựng (teleprompter, phụ đề .srt, CapCut); không avatar AI, không kênh faceless làm hàng loạt. Faceless chỉ thử nhỏ nếu quay mặt quá mệt | Nghiên cứu thị trường `video-ai-2026-12.md` (nguồn thứ cấp) + suy luận từ định vị "thành thật"; chưa có dữ liệu người học | Việc 2 | Watch |
| 2026-12-03 | Giai đoạn 1 (30–50 người dùng đầu) kết thúc 15/01/2027; chỉ sang giai đoạn 2 (kiểm giá) khi đủ điều kiện ở pricing §7 | Quyết định của bạn | Lộ trình, dashboard | Decided |
| 2026-12-03 | Giọng bài mạng xã hội: nói như nhắn cho bạn, ngắn, một ý; không giọng giáo viên (không "lưu ngay", không emoji đầu dòng, không "mẹo nhỏ"); không link trong bài | Bạn chê bản 1 "cringe, formal" | Việc 2, Brand Voice (Social) | Decided |
| 2026-12-03 | Kênh nội dung đầu tiên: Facebook group (đăng như người chia sẻ, link `?src=fb` tuỳ chọn); 6 bài nháp ở `noi-dung-cau-chem-2026-12.md` | Quyết định của bạn, chưa có dữ liệu | Việc 2 | Decided, chờ số sau 15 bài |
| 2026-12-03 | Người thử được nhờ tạo tài khoản bằng email ngay khi mời | Quyết định của bạn; lý do: theo dõi từng người trên PostHog, không mất tiến độ khi đổi máy | Việc 1, churn | Decided |

## Changelog
*Newest first. One line per revision: what changed and why.*
- v5.1 (2026-11-22) — Bỏ giới hạn "luyện nói 10 lần/ngày" (không có trong code, không tốn chi phí); Plus chuyển sang phần tốn chi phí AI. Chưa đặt giá.
- v5 (2026-11-20) — Chốt 3 việc marketing 6 tuần: (1) phỏng vấn + mời dùng thử để có 30–50 người dùng đầu tiên, (2) nội dung "câu chêm" chia sẻ miễn phí, (3) làm quen 2–3 giáo viên làm đối tác; không chạy quảng cáo trả phí cho tới khi có retention. Ngân sách ~1–1,7 triệu/tháng, 8–10 giờ/tuần.
- v4 (2026-11-20) — Thêm competitors: dữ liệu ELSA/Duolingo (có ngày, có nguồn); đính chính "ELSA không có từ vựng" (trang chính thức ELSA nói có phân tích ngữ pháp, từ vựng); khác biệt của Lexica nằm ở cách học từ, không ở chỗ đối thủ thiếu; chưa xuất bản trang so sánh nào.
- v3 (2026-11-20) — Thêm customer-research sơ bộ: ELSA mạnh phát âm nhưng giá cao (145k/tháng trên App Store VN) và yếu từ vựng; Duolingo giữ thói quen nhưng khó giúp nói; học từ danh sách dễ quên. Tất cả mức tin cậy thấp–trung bình; chưa dựng persona, đã lập kế hoạch 10 buổi phỏng vấn.
- v2 (2026-11-20) — Chốt ICP (Giao tiếp + B2C trước, Chứng chỉ + B2B dài hạn), đối thủ ELSA/Duolingo, trung tâm là đối tác, ràng buộc nguồn lực (3tr/tháng, 1 người, 20–30h/tuần), thêm giọng "đóng góp cộng đồng", URL lexica.cortexlearn.app.
- v1 (2026-11-19) — Bản nháp tự động từ codebase và docs Lexica/Cortex; nhiều mục là giả định chờ xác nhận.
