# Paywall và điểm nâng cấp Lexica (2026-11-22)

**Trạng thái:** thiết kế để kiểm chứng. **Chưa đặt giá, chưa có gì để bán, không sửa code.** Chỗ nào cần giá thì ghi `[giá]`.
**Nguồn:** code Lexica (`SpeakDrill.tsx`, `today/page.tsx`, `UpgradeLab.tsx`, `lib/engagement/economy.ts`, `lib/content/generated.ts`), API (`cortex-core-api/src/modules/lexica/*`), Oratio (`ReviewScreen.tsx`), `pricing-2026-11.md`, `onboarding-2026-11.md`, `docs/BUSINESS_MODEL.md`.

## 1. Kết luận ngắn

1. **Code chưa có gì để chặn hay mở khoá.** Không có cờ `plus`, không có thanh toán, không có hạn mức miễn phí ở phía app. Nên mọi thiết kế dưới đây là kế hoạch, không phải sửa chỗ có sẵn.
2. **"Luyện nói giới hạn 10 lần/ngày" trong `BUSINESS_MODEL.md` không tồn tại trong code**, và cũng không tốn tiền: chấm phát âm chạy **trên máy người học**. Chặn lượt nói vừa không có lý do chi phí, vừa chạm đúng bước **Dùng** (lời hứa cốt lõi của Lexica). Đề xuất bỏ giới hạn này.
3. **Thứ tốn tiền thật là các tính năng gọi AI (Gemini)**: bài đọc viết riêng cho từ của bạn, nhận xét câu của bạn, nhận dạng giọng đám mây, giọng đọc tự nhiên. API đã có hạn mức theo IP mỗi ngày (xem mục 2). Đó là chỗ hợp lý để đặt Plus.
4. **Chỉ đưa lời mời nâng cấp ở 3 thời điểm, tất cả sau khi người dùng đã thấy giá trị**, và nút "Tiếp tục miễn phí" luôn có. Không bao giờ ở onboarding, giữa phiên Hôm nay hay khi quẹt thẻ.
5. **Chưa có người dùng nên chưa dựng gì.** Kiểm chứng bằng bản mô phỏng đưa cho người dùng xem trong phỏng vấn vòng 2, rồi mới tính chuyện thêm sự kiện.

## 2. Hiện trạng trong code (những gì tôi đọc được)

| Điều | Kết quả | Hệ quả |
|---|---|---|
| Cờ `plus`, thanh toán (PayOS, VietQR) | Không thấy trong `apps/`, `packages/`, SQL | Chưa thể khoá hay mở khoá gì |
| Hạn mức miễn phí ở app | Không thấy cho luyện nói (`SpeakDrill.tsx`) | "10 lần/ngày" trong doc chưa có thật |
| Hạn mức ở API (theo IP, mỗi ngày) | `reading` 20, `sentence` 60, `transcribe` 150, `tts` 300; kết quả đã cache không tính. Lỗi trả về: "Daily limit reached, try again tomorrow" | Đây là hàng rào chống lạm dụng, **không gắn với tài khoản**, không phải paywall |
| Chấm phát âm | Chạy trên máy (đã chấm, hiện đường cao độ, ghi "từ khó nói") cho **mọi** người dùng | Nếu sau này khoá "chấm từng âm", sẽ phải **thu lại** thứ người dùng sớm đã có |
| Bài Đọc viết riêng (`generatedReading`) | Gọi API, có chờ tối đa 30 giây, có đoạn có sẵn làm dự phòng | Đã có đường lùi mềm; thay đổi nhỏ để thêm "hết lượt hôm nay" |
| Oratio | Chấm chéo giữa người học (không AI). Trong `ReviewScreen.tsx` có "Chấm 2 câu của người khác, mở cho bạn 1 lượt gửi câu" | Cơ chế **cho để nhận** cần đủ người chấm. Khoá Oratio sau tường trả phí có thể làm cạn nguồn người chấm. Chưa kiểm số lượng |
| `UpgradeLab.tsx` | Là bài tập "nâng cấp từ" (chọn từ học thuật), **không phải** màn nâng cấp gói | Tránh nhầm tên khi làm tính năng thật |
| `economy.ts` (Bụi, Hộp, đúc thẻ) | Tiền tệ trong game, tính trong Supabase | Đừng gắn với tiền thật; sẽ làm lẫn "phần thưởng" với "phải trả" |
| Popup "Kết nối Cortex Hub" (mỗi 25 từ) và "học quá nhiều" (30 từ) | Đã có hai popup ở Home | Paywall **không được** thêm popup thứ ba |

## 3. Nguyên tắc (từ sản phẩm và skill)

- **Giá trị trước, lời mời sau.** Chỉ đề nghị khi người dùng đã chạy ≥3 phiên Hôm nay. (Giả thuyết aha moment ở `onboarding-2026-11.md`; chưa xác nhận bằng số.)
- **Phần học từ cốt lõi luôn miễn phí, không quảng cáo** (giọng thương hiệu "cho đi tri thức"). Plus bán thứ *thêm*, không phải thứ *cần để học được*.
- **Chỉ khoá thứ tốn tiền thật hoặc giá trị cao** (đúng với `BUSINESS_MODEL.md`).
- **Tôn trọng câu trả lời "không":** có nút từ chối rõ, nghỉ nhiều ngày sau khi từ chối, không làm phiền (`BUSINESS_MODEL.md`: "khen tiến bộ, không ép mua").
- **Không dùng mẹo gây áp lực:** không đếm ngược giả, không "chỉ hôm nay", không giấu nút đóng, không câu gây tội lỗi.
- **Đừng thu lại thứ đã tặng.** Vì chưa có người dùng, quyết định bây giờ rẻ nhất: thứ gì sẽ miễn phí thì miễn phí ngay từ đầu.

## 4. Cái gì là miễn phí, cái gì có thể là Plus (giả thuyết, chờ phỏng vấn)

| Tính năng | Chi phí thật | Đề xuất | Lý do / rủi ro |
|---|---|---|---|
| Phiên Hôm nay đầy đủ, thẻ câu chêm, Ôn, Album, Bắt gặp | Gần 0 | **Miễn phí** | Lời hứa cốt lõi |
| Luyện nói + chấm trên máy + "từ khó nói" | Gần 0 (trên máy) | **Miễn phí, không giới hạn** | Là bước **Dùng**; đã có sẵn cho mọi người |
| Đoạn đọc có sẵn | 0 | **Miễn phí** | |
| Đoạn đọc **viết riêng cho từ của bạn** | Gemini | Miễn phí 1 lượt/ngày (cho phiên Hôm nay); Plus: nhiều hơn | Cần thêm dữ liệu: bao nhiêu người thật sự muốn đọc nhiều hơn 1 đoạn/ngày? |
| **Nhận xét câu của bạn** ("Câu của bạn" bằng AI) | Gemini | Miễn phí vài lượt/ngày; Plus: không giới hạn | Gần nhất với giá trị "dùng được ngoài đời"; **giả thuyết mạnh nhất** |
| Giọng đọc tự nhiên (không phải giọng máy) | Gemini nhưng cache lâu | Có thể để miễn phí; Plus chỉ cho giọng câu tự do | Giá trị nhận thấy thấp, tốn ít |
| Báo cáo/bản đồ âm hay sai **theo thời gian** (tuần, tháng) | Thấp | Plus (nếu người học thấy giá trị) | Phần hiện thị từng lần nói vẫn miễn phí |
| Oratio thi thử Speaking | Hạ tầng LiveKit, không AI | Giữ miễn phí vài buổi/tuần; Plus thêm buổi | **Rủi ro nguồn người chấm**; làm chậm, quyết sau |
| Sao lưu/đồng bộ nhiều máy | Thấp | **Nên miễn phí** (có tài khoản) | Mất tiến độ là lý do bỏ; khoá sao lưu gây mất lòng tin |

Đây là **giả thuyết có sắp xếp**, không phải khảo sát. Câu hỏi 5 vòng 2 trong `pricing-2026-11.md` phải trả lời trước khi chốt.

## 5. Ba điểm nâng cấp, và những chỗ không bao giờ hiện

### Điểm A: hết lượt nhận xét câu (hoặc đoạn đọc riêng) hôm nay
- **Khi nào:** người dùng gửi câu của mình để nhận xét (hoặc mở bài Đọc riêng) và API trả "hết lượt hôm nay".
- **Ở đâu:** ngay tại chỗ, trong khung kết quả, không phải cửa sổ che màn hình.
- **Hành vi:** vẫn cho **lưu câu**; chỉ phần nhận xét AI bị hoãn. Đoạn đọc: dùng đoạn có sẵn (đã có), không chặn phiên.
- **Lời:** xem mục 6, màn 1.

### Điểm B: xem thử "bản đồ âm" (hoặc báo cáo) rồi mới thấy phần đầy đủ
- **Khi nào:** người dùng đã nói ≥ vài lượt và mở "từ khó nói".
- **Hành vi:** thấy **một** âm đầy đủ (ví dụ âm khó nhất của bạn), các âm còn lại làm mờ kèm một dòng "Plus xem đủ theo tuần". Chỉ thêm khi đã chốt báo cáo theo thời gian là Plus.
- **Ghi chú:** hiện chưa có báo cáo theo thời gian. Không hiện điểm B cho tới khi có thứ để cho xem.

### Điểm C: ngày 30 của lộ trình (điểm chính)
- **Khi nào:** người dùng hoàn thành bài kiểm tra ngày 30 (30 từ) và thấy thẻ kết quả.
- **Vì sao đây là chỗ tốt nhất:** đỉnh của trải nghiệm (peak-end), có số thật ("bạn đã dùng được X từ"), và lộ trình mới là ranh giới tự nhiên. Khớp với gói **trả trước theo lộ trình** đang thử trong `pricing-2026-11.md`.
- **Hành vi:** một thẻ trong màn kết quả, không phải popup. Có "Tiếp lộ trình mới (miễn phí)" ngang hàng.
- **Lời:** màn 3.

### Nhắc nhẹ trong recap (tuỳ chọn, chỉ sau phiên thứ 3)
Một dòng cuối recap, tối đa 1 lần mỗi 14 ngày, từ chối thì nghỉ 30 ngày. Có thể bỏ nếu A và C đủ.

### Không bao giờ hiện
- Trong onboarding, ngày 1–2, hay giữa phiên Hôm nay (Ôn, Học, Đọc, Nói).
- Khi quẹt thẻ, sau câu trả lời sai, khi người dùng vừa gặp lỗi mic hay mạng.
- Dưới dạng popup, thông báo đẩy, hay email dồn dập (push đang tắt trong code, giữ nguyên).
- Chung với popup "Kết nối Cortex Hub" hoặc "học quá nhiều".

## 6. Lời trên màn hình (bản nháp, giọng gần gũi và thành thật)

Chưa có giá nên dùng `[giá]`. Chưa chốt tên gói.

**Màn 1: hết lượt nhận xét hôm nay (Điểm A)**
> Hôm nay bạn đã dùng hết lượt nhận xét câu.
> Câu của bạn vẫn được lưu, và mai bạn có lượt mới.
> Muốn nhận xét không giới hạn? Plus có `[giá]`.
> [Xem Plus]  [Để mai]
- Cái gì vẫn miễn phí: lưu câu, học và ôn như bình thường.

**Màn 2: xem thử bản đồ âm (Điểm B, chỉ khi đã chốt)**
> Âm bạn hay lệch nhất tuần này: /θ/ (như trong "think").
> Plus cho bạn thấy toàn bộ bản đồ âm theo tuần.
> [Xem Plus]  [Để sau]

**Màn 3: kết thúc ngày 30 (Điểm C)**
> Bạn đã đi hết 30 ngày: dùng được **[X] từ**.
> Lộ trình mới ở level tiếp theo vẫn miễn phí.
> Nếu bạn muốn nhận xét không giới hạn và báo cáo âm theo tuần, có Plus: `[giá]`/tháng hoặc `[giá]` cho 3 tháng.
> [Tiếp lộ trình mới]  [Xem Plus]
- Đừng ghi "ưu đãi có hạn" nếu không có hạn thật.

**Mọi màn phải có:** nút từ chối cùng kích thước tương đương, ghi rõ phần miễn phí là gì, và không dùng đồng hồ đếm ngược hay tên "dùng thử" nếu không có dùng thử thật.

## 7. Kiểm chứng trước khi có thanh toán (không cần code)

**Bước 1: mô phỏng trong phỏng vấn vòng 2.** Với người đã dùng ≥3 phiên, chia sẻ màn hình, đưa **ảnh tĩnh** (vẽ tay hoặc làm trên slide) của màn 1 và màn 3, hỏi:
- "Bạn thấy gì ở đây? Bạn hiểu đây là gì?"
- "Bạn sẽ làm gì tiếp theo?" (không gợi ý trả lời)
- "Phần nào làm bạn khó chịu hay thấy bị ép?"
- Hỏi riêng một vòng nữa về lời đề nghị "thêm gì thì đáng trả" (câu 5 trong `pricing-2026-11.md`).
Ghi lại nguyên văn. Với <5 người cùng phân khúc: không kết luận.

**Bước 2: đo hành vi thật, khi đã có ≥30 người dùng (cần code nhỏ, làm sau).** Thêm vài sự kiện PostHog: `paywall_view` (điểm nào), `paywall_click`, `paywall_dismiss`, `waitlist_join`. Nếu muốn thử khi chưa có thanh toán, dùng nút "Báo tôi khi có Plus" với **dòng chữ trung thực**: "Plus chưa mở bán. Để lại tên để mình báo khi có." Không dùng nút giả giống như đã mua được. Đây là chỉ một việc cho sau.

**Số đo và giới hạn an toàn (gợi ý, chưa phải chuẩn ngành):**
- Tỉ lệ thấy paywall → bấm xem Plus → để lại tên (hoặc mua) khi có.
- **Rào chắn:** nếu D7 hay số phiên hoàn thành giảm sau khi có điểm nâng cấp, **gỡ ngay**, đừng chờ đủ mẫu.
- Số lần bấm "Để sau" cao bất thường, hoặc phản hồi trong `feedback_sent` nói về việc bị ép: dừng.

## 8. Rủi ro và điều chưa biết

1. **Hạn mức theo IP, không theo tài khoản.** Nhiều người dùng chung một IP (mạng di động, quán cà phê, trường) có thể bị chặn "oan" vì người khác dùng hết. Tôi không biết mức độ này ở Việt Nam; nên theo dõi lỗi "Daily limit" trong nhật ký API khi có người dùng. Về lâu dài, hạn mức nên theo tài khoản (và Plus kiểm tra phía máy chủ, không chỉ trong app).
2. **Lời hứa luyện nói.** Nếu chặn lượt nói, mâu thuẫn với lời hứa "nói ra được". Giữ miễn phí.
3. **Oratio:** gate có thể làm cạn người chấm; chưa có dữ liệu để đánh giá.
4. **Thanh toán VietQR không tự trừ định kỳ** (xem `pricing-2026-11.md`): màn Plus nên cho chọn "trả một lần cho 3 tháng" bên cạnh thuê bao. Tôi chưa kiểm PayOS có hỗ trợ định kỳ không.
5. **Nếu sau này làm app native:** phí cửa hàng ứng dụng khi mua trong app có thể ảnh hưởng giá; PWA hiện tránh được phí này. Chưa phải việc cho bây giờ.
6. **Hủy và hoàn tiền:** chưa nghĩ; thuộc skill `churn-prevention` khi có người trả tiền.
7. **Dữ liệu trẻ vị thành niên và giọng nói:** `BUSINESS_MODEL.md` đã nêu cần chính sách riêng tư; khi thu tiền càng cần.

## 9. Việc kỹ thuật kèm theo (CHƯA làm, khi đã chốt)

Chỉ để bạn biết khối lượng, không phải yêu cầu hiện tại: (1) cờ `plus` lưu trong Supabase và kiểm tra **phía máy chủ**; (2) đổi hạn mức API từ theo IP sang theo tài khoản cho người đã đăng nhập; (3) xử lý lỗi "hết lượt" thành màn mềm (mục 5); (4) sự kiện `paywall_*`; (5) webhook thanh toán. Mỗi mục là đơn vị riêng, làm khi có người dùng và có quyết định giá.

## 10. Quyết định (2026-11-22)

1. **Không khoá luyện nói** (chấm trên máy, "từ khó nói"); chỉ khoá phần tốn tiền AI. **Đồng ý.**
2. **Bỏ "luyện nói giới hạn 10 lần/ngày"** khỏi `BUSINESS_MODEL.md` và `product-marketing.md`. **Đã sửa cả hai file** (xem Changelog của `product-marketing.md`, v5.1).
3. **Điểm chào Plus chính: ngày 14 hoặc 15** (không phải ngày 30). Ghi chú ở mục 11.
4. **Oratio miễn phí, có thể giới hạn ở một mức nào đó.** Ghi chú ở mục 11.
5. **Chưa dựng gì trong app cho tới khi có ≥30 người dùng:** chưa trả lời (bạn chưa rõ câu hỏi). Giải thích ở mục 11.

## 11. Ghi chú sau các quyết định

**Ngày 14/15 thay cho ngày 30.** Lộ trình đã có sẵn "Mốc ngày 14" (7, 14, 21, 30), nên có điểm tự nhiên để gắn. Điểm cần cân nhắc: (a) ít người đi tới ngày 14 hơn ngày 7, nên số người thấy lời mời sẽ ít; (b) gói trả trước theo lộ trình 30 ngày vẫn hợp lý vì còn 15 ngày để dùng; (c) ngày 30 vẫn có thể là lời nhắc thứ hai, nhẹ. Cần đo xem bao nhiêu người đạt ngày 14 trước khi tin vào điểm này.

**Oratio giới hạn.** Cơ chế cho để nhận (chấm 2 câu của người khác thì mở 1 lượt gửi câu) cần đủ người chấm. Nếu giới hạn, nên giới hạn **số buổi gửi đi chấm**, không giới hạn việc **chấm cho người khác**, để nguồn người chấm không cạn. Mức giới hạn cụ thể: chờ dữ liệu.

**Câu 5 là gì (nói đơn giản).** Hiện app chưa có màn nâng cấp nào. Tôi hỏi: bạn có đồng ý **chưa viết code cho các màn này** (màn "hết lượt", cờ plus, sự kiện đo) cho tới khi có ít nhất 30 người đã dùng thật, và trước đó chỉ làm việc không cần code: phỏng vấn, đưa ảnh vẽ tay các màn cho người dùng xem? Lý do: viết sớm tốn công mà chưa biết người học có muốn trả cho thứ gì.

## 12. Đã làm sớm (2026-11-22): màn "hết lượt" mềm và sự kiện đo

Bạn chọn phạm vi nhỏ nhất: **chưa có nút mua, chưa thu thập gì, chưa có cờ plus**.
- **Nhận xét câu** ([SentenceBox.tsx](../apps/lexica/app/components/SentenceBox.tsx), [sentenceCheck.ts](../apps/lexica/app/lib/content/sentenceCheck.ts)): khi API trả 429, hiện "Hôm nay Lexica đã xem hết số câu miễn phí. Câu của bạn vẫn lưu được, và mai bạn có lượt mới." Câu vẫn lưu bình thường. Trước đây lỗi này im lặng (không hiện gì).
- **Sự kiện mới `limit_reached`** (`kind`: `sentence`, `reading`, `transcribe`), gửi khi API báo hết lượt. Tôi dùng tên `limit_reached` thay cho `paywall_view` vì chưa có paywall; đổi tên khi thật sự có màn bán.
- Bài đọc riêng (`generated.ts`) và nhận dạng giọng (`speech.ts`) chỉ thêm sự kiện; giao diện giữ nguyên vì đã có đường lùi (đoạn có sẵn, chấm trên máy).
- **Không nhắc tới Plus** trong màn này, vì chưa có gì để bán.
- Test: thêm `__tests__/unit/sentenceLimit.test.ts` (3 test); toàn bộ unit test qua. Chưa chạy e2e, chưa xem trên điện thoại.
- **Dùng để làm gì:** biết có ai chạm hạn mức không, ở loại nào, và có bị chặn oan do chung IP không (rủi ro mục 8). Có số liệu rồi mới thiết kế màn nâng cấp thật.

## Changelog
- 2026-11-22 (c) — Làm sớm theo yêu cầu: màn hết lượt mềm cho nhận xét câu và sự kiện `limit_reached` (chưa có nút mua).
- 2026-11-22 (b) — Chốt: không khoá luyện nói, bỏ giới hạn 10 lần/ngày (đã sửa doc), điểm chào chính ngày 14–15, Oratio miễn phí có giới hạn; câu 5 chờ trả lời.
- 2026-11-22 — Bản đầu: thiết kế điểm nâng cấp dựa trên code hiện trạng (chưa có cờ plus/thanh toán, hạn mức ở API), chưa đặt giá, chưa dựng gì.
