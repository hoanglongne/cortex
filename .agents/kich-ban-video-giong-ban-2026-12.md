# 6 kịch bản video ngắn: bạn thu tiếng Việt, câu Anh do giọng AI đọc (2026-12-08, bản 1)

**Trạng thái:** nháp, chờ bạn duyệt. **Chưa đăng, chưa nạp dashboard.**
**Cách dùng:** chép khối mã của từng video vào dashboard (Nội dung → video mới → dán kịch bản). Teleprompter chế độ "Thu tiếng Việt" chỉ hiện phần bạn đọc: đọc các đoạn theo thứ tự, nghỉ khoảng 1 giây giữa các đoạn, thu bằng app ghi âm điện thoại (m4a). Câu trong `{ }` do máy đọc, bạn bỏ qua. Sau đó dựng bằng `faceless` (GitHub hoặc trình duyệt).
**Giọng:** nói như kể cho bạn, một ý, không "hôm nay mình sẽ chia sẻ", không kêu gọi tải app, không link. 25–35 giây mỗi video, khung 9:16.
**Tên "Sếp", "Anna", "Khách", "Bạn":** là tên chung cho ví dụ minh hoạ, không phải người thật.
**Tiếng Anh:** lấy từ thẻ trong `talkCards.ts` (ghi mã thẻ) hoặc tiếng Anh phổ thông (đánh dấu ở "Điều chưa chắc").
Tôi đã chạy `lexvid lint` cho cả 6 kịch bản: kết quả ghi ở cuối file.

---

## Video 7: Xin làm ở nhà (g023, g022)
*Tóm tắt: xin phép nhẹ nhàng ("Would it be okay if") và báo vắng cho khách ("out of office"). ~30 giây, 5 cảnh.*

```
[0-5s]
KIỂU: tin nhắn
NÓI: Mưa ngập, muốn xin sếp cho làm ở nhà mai. Nhắn sao cho nhẹ nhàng?
CHỮ: Sếp: Everything okay?
CHỮ: ✗ I want to work from home tomorrow.

[5-12s]
KIỂU: sai đúng
NÓI: Nói "I want to" nghe như yêu cầu. Nhẹ hơn là: {Would it be okay if I work from home tomorrow?}
CHỮ: ✗ I want to work from home tomorrow.
CHỮ: ✓ Would it be okay if I work from home tomorrow?
CHỮ: "Would it be okay if" = xin phép nhẹ

[12-20s]
KIỂU: danh sách
NÓI: Còn khi mình nghỉ cả tuần, báo khách thì: {I'll be out of office next week, so please contact my colleague.}
CHỮ: Báo khách khi vắng:
CHỮ: I'll be out of office next week,
CHỮ: so please contact my colleague.

[20-26s]
NÓI: Nhớ để tên đồng nghiệp ở cuối, khách khỏi phải hỏi lại.
CHỮ: Để tên đồng nghiệp ở cuối

[26-31s]
KIỂU: kết
NÓI: Xin phép thì nhẹ, báo vắng thì rõ.
CHỮ: Xin phép: Would it be okay if…
CHỮ: Báo vắng: out of office
```

## Video 8: "Touch base" khi muốn trao đổi nhanh (g018, g020)
*Tóm tắt: gặp nhanh vài phút bằng "touch base", và "on the same page" trước khi làm việc chung. ~30 giây, 5 cảnh.*

```
[0-5s]
KIỂU: hội thoại
NÓI: Muốn trao đổi nhanh với đồng nghiệp mà không phải họp dài? Nói vầy: {Can we touch base tomorrow morning?}
CHỮ: Anna: Do you have time this week?
CHỮ: Tôi: Can we touch base tomorrow morning?

[5-12s]
NÓI: Touch base là gặp hoặc gọi nhanh vài phút để cập nhật. Không phải họp lớn.
CHỮ: touch base
CHỮ: = gặp nhanh để cập nhật

[12-21s]
KIỂU: danh sách
NÓI: Trước khi làm việc chung, hay nghe thêm câu này: {Let's make sure we're on the same page before we start.}
CHỮ: Trước khi bắt đầu:
CHỮ: Let's make sure we're on the same page.

[21-27s]
NÓI: On the same page nghĩa là ai cũng hiểu cùng một thứ, rồi hãy làm.
CHỮ: on the same page
CHỮ: = cùng hiểu một ý

[27-32s]
KIỂU: kết
NÓI: Trao đổi nhanh thì touch base. Làm chung thì on the same page.
CHỮ: touch base · on the same page
CHỮ: gặp nhanh · cùng hiểu
```

## Video 9: "Discuss about" và "do a decision" (lỗi hay mắc)
*Tóm tắt: hai lỗi dịch từng chữ từ tiếng Việt: thừa "about" sau discuss, và make/do. ~33 giây, 5 cảnh.*

```
[0-6s]
KIỂU: sai đúng
NÓI: Bạn hay nói "discuss about" đúng không? Nghe quen, mà sai. Nói là: {Let's discuss the plan.}
CHỮ: ✗ Let's discuss about the plan.
CHỮ: ✓ Let's discuss the plan.
CHỮ: discuss = bàn về

[6-13s]
NÓI: Discuss đã có nghĩa là bàn về rồi, nên không cần thêm about. Mình nói "bàn về" bằng tiếng Việt nên hay dịch từng chữ.
CHỮ: discuss = bàn về
CHỮ: đã gồm "about"

[13-21s]
KIỂU: sai đúng
NÓI: Lỗi thứ hai: nhiều người nói do a decision. Đúng là: {I need to make a decision.}
CHỮ: ✗ I need to do a decision.
CHỮ: ✓ I need to make a decision.
CHỮ: make a decision

[21-29s]
KIỂU: so sánh
NÓI: Nhớ nhanh: do đi với việc phải làm. Make đi với quyết định hoặc cái mình tạo ra.
CHỮ: Đi với do | Đi với make
CHỮ: do homework | make a decision
CHỮ: do the dishes | make a mistake

[29-34s]
KIỂU: kết
NÓI: Discuss không cần about. Quyết định thì make.
CHỮ: discuss + gì đó
CHỮ: make a decision
```

## Video 10: Người ta xin lỗi mình thì đáp sao (g003, g004)
*Tóm tắt: thay "It's okay" bằng "No worries" và "Take your time". ~30 giây, 5 cảnh.*

```
[0-6s]
KIỂU: tin nhắn
NÓI: Đồng nghiệp xin lỗi vì gửi file trễ. Bạn trả lời "It's okay" thì hơi cứng.
CHỮ: Anna: Sorry, I sent the file late.
CHỮ: ✗ It's okay.
CHỮ: ✓ No worries, just send it when you can.

[6-12s]
NÓI: Người ta hay đáp: {No worries, just send it when you can.}
CHỮ: No worries
CHỮ: = không sao đâu

[12-21s]
KIỂU: hội thoại
NÓI: Còn khi ai đó chọn đồ lâu, thấy họ lúng túng, thì nói: {Take your time, there's no rush.}
CHỮ: Bạn: Hmm, which one…
CHỮ: Tôi: Take your time, there's no rush.

[21-27s]
KIỂU: danh sách
NÓI: Hai câu này dùng được ở công ty, ở quán, ở nhà.
CHỮ: Dùng ở mọi nơi:
CHỮ: No worries.
CHỮ: Take your time.

[27-32s]
KIỂU: kết
NÓI: Xin lỗi thì đáp no worries. Thấy người ta lúng túng thì take your time.
CHỮ: No worries · Take your time
CHỮ: không sao · cứ từ từ
```

## Video 11: Nhắc hạn và nhận xử lý (g026, g024)
*Tóm tắt: "keep in mind" để nhắc hạn nhẹ nhàng, "deal with" để nhận xử lý chắc tay. ~33 giây, 5 cảnh.*

```
[0-7s]
KIỂU: thư
NÓI: Nhắc khách về hạn chót mà không muốn nghe như ra lệnh? Viết vầy: {Please keep in mind that the offer ends on Sunday.}
CHỮ: Tới: Khách
CHỮ: Tiêu đề: Offer
CHỮ: Hi,
CHỮ: Please keep in mind that the offer ends on Sunday.

[7-13s]
NÓI: Keep in mind là lưu ý nha. Nhẹ hơn "you must".
CHỮ: keep in mind
CHỮ: = lưu ý nha

[13-22s]
KIỂU: tin nhắn
NÓI: Khi khách khiếu nại và mình nhận làm, nói: {Don't worry, I'll deal with this complaint.}
CHỮ: Khách: This order is wrong.
CHỮ: Don't worry, I'll deal with this complaint.

[22-29s]
KIỂU: sai đúng
NÓI: Deal with nghe chắc tay hơn "I will try".
CHỮ: ✗ I will try.
CHỮ: ✓ I'll deal with this complaint.
CHỮ: deal with = xử lý

[29-34s]
KIỂU: kết
NÓI: Nhắc thì keep in mind. Nhận làm thì deal with.
CHỮ: keep in mind · deal with
CHỮ: lưu ý · xử lý
```

## Video 12: Hỏi còn hàng và điền mẫu (g006, g027)
*Tóm tắt: một câu hỏi "sold out" được hai ý, và "fill out" ở quầy lễ tân. ~30 giây, 5 cảnh.*

```
[0-7s]
KIỂU: hội thoại
NÓI: Vào tiệm thấy mẫu áo mình thích hết size, hỏi sao cho gọn? {Is this one sold out, or do you have it in a medium?}
CHỮ: Nhân viên: Hi, can I help you?
CHỮ: Tôi: Is this one sold out, or do you have it in a medium?

[7-14s]
NÓI: Sold out là hết hàng. Một câu hỏi được cả hai ý: hết hàng chưa, và có size khác không.
CHỮ: sold out
CHỮ: = hết hàng

[14-22s]
KIỂU: danh sách
NÓI: Đi khám mà lễ tân đưa tờ giấy, hỏi: {Do I need to fill out this form before the appointment?}
CHỮ: Ở quầy lễ tân:
CHỮ: Do I need to fill out this form
CHỮ: before the appointment?

[22-27s]
NÓI: Fill out là điền vào mẫu.
CHỮ: fill out
CHỮ: = điền vào mẫu

[27-32s]
KIỂU: kết
NÓI: Hỏi hàng thì sold out. Điền giấy thì fill out.
CHỮ: sold out · fill out
CHỮ: hết hàng · điền mẫu
```

---

## Điều chưa chắc
- **Tiếng Anh phổ thông, không lấy từ thẻ (bạn hoặc người bản xứ đọc lại):** "Would it be okay if I work from home tomorrow?", "do a decision" → "make a decision", "discuss about" → "discuss", "It's okay" nghe cứng hơn "No worries" (đây là nhận định về sắc thái, không phải lỗi ngữ pháp).
- **Dấu ✗ trong video 7, 10, 11** ("I want to…", "It's okay.", "I will try."): các câu này không sai ngữ pháp, chỉ **kém tự nhiên hoặc cứng** trong tình huống đó. Nếu bạn không muốn gắn ✗ cho câu không sai, tôi đổi thành cảnh `so sánh` "Cứng | Tự nhiên".
- **Video 9, cảnh so sánh:** "do đi với việc phải làm, make đi với quyết định hoặc cái mình tạo ra" là quy tắc nhớ nhanh, có ngoại lệ (make a call, do a favour). Tôi giữ ở mức "nhớ nhanh", chưa phải luật.
- **Độ dài thật** lấy theo giọng bạn thu; mốc giây trong kịch bản chỉ là ước lượng.
- **Cảnh có chữ "Anna", "Sếp", "Khách":** tên minh hoạ, không phải người thật.
- Chưa có chuyện thật của bạn trong video nào. Muốn thêm thì nói một chuyện thật, tôi chèn vào đoạn mở.

## Kết quả kiểm lỗi (`lexvid lint`, 08/12)
Cả 6 kịch bản: "Không thấy vấn đề". Mỗi video có 5 đoạn tiếng Việt cần thu, 31–34 giây ước tính. Lint chỉ kiểm cấu trúc, không kiểm tiếng Anh có tự nhiên không (xem "Điều chưa chắc").
