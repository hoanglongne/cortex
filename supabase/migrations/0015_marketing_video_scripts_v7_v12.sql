-- 0015: seed 6 own-voice short-video scripts (V7-V12) from .agents/kich-ban-video-giong-ban-2026-12.md,
-- waiting for review in the Nội dung tab (status cho_duyet), each linked to the post of the same topic
-- (B7, B8, B9, B10, B11, B13, matched by title prefix). Idempotent: an existing title is skipped.

insert into dash_content (product, title, format, status, pillar, hook, script, body, card_refs, duration_sec, parent_id, checklist, notes)
select 'lexica', v.title, 'video_ngan', 'cho_duyet', v.pillar, v.hook, v.script, v.caption, nullif(v.refs, ''), v.secs,
  (select id from dash_content p where p.product = 'lexica' and p.title like v.parent order by p.created_at limit 1),
  '[{"label":"Kịch bản + câu mở 3 giây","done":true},{"label":"Thu tiếng Việt","done":false},{"label":"Dựng","done":false},{"label":"Phụ đề","done":false},{"label":"Ảnh bìa","done":false},{"label":"Viết caption","done":true},{"label":"Đọc lại tiếng Anh","done":false}]'::jsonb,
  'Bản 08/12. Bạn thu tiếng Việt, câu Anh trong { } do giọng AI đọc. Không link trong video. Xem "Điều chưa chắc" trong .agents/kich-ban-video-giong-ban-2026-12.md.'
from (values
  ($c$Xin làm ở nhà (video)$c$, $c$Công việc$c$, $c$Mưa ngập, muốn xin sếp cho làm ở nhà mai.$c$, $s$[0-5s]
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
CHỮ: Báo vắng: out of office$s$, $c$Xin phép nhẹ nhàng thì "Would it be okay if…". Báo vắng thì "out of office" và để tên đồng nghiệp ở cuối.$c$, 'g023, g022', 31, 'B7 — %'),
  ($c$"Touch base" khi muốn trao đổi nhanh (video)$c$, $c$Công việc$c$, $c$Muốn trao đổi nhanh với đồng nghiệp mà không phải họp dài?$c$, $s$[0-5s]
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
CHỮ: gặp nhanh · cùng hiểu$s$, $c$Muốn trao đổi nhanh: "Can we touch base tomorrow morning?". Làm chung thì "on the same page".$c$, 'g018, g020', 32, 'B9 — %'),
  ($c$"Discuss about" và "do a decision" (lỗi hay mắc) (video)$c$, $c$Lỗi hay gặp$c$, $c$Bạn hay nói "discuss about" đúng không?$c$, $s$[0-6s]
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
CHỮ: make a decision$s$, $c$"Discuss about" thừa about; "do a decision" phải là "make a decision".$c$, '', 34, 'B8 — %'),
  ($c$Người ta xin lỗi mình thì đáp sao (video)$c$, $c$Đời thường$c$, $c$Đồng nghiệp xin lỗi vì gửi file trễ.$c$, $s$[0-6s]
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
CHỮ: không sao · cứ từ từ$s$, $c$Người ta xin lỗi thì đáp "No worries". Thấy ai lúng túng thì "Take your time".$c$, 'g003, g004', 32, 'B10 — %'),
  ($c$Nhắc hạn và nhận xử lý (video)$c$, $c$Công việc$c$, $c$Nhắc khách về hạn chót mà không muốn nghe như ra lệnh?$c$, $s$[0-7s]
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
CHỮ: lưu ý · xử lý$s$, $c$Nhắc hạn thì "keep in mind". Nhận xử lý thì "deal with".$c$, 'g026, g024', 34, 'B11 — %'),
  ($c$Hỏi còn hàng và điền mẫu (video)$c$, $c$Đời thường$c$, $c$Vào tiệm thấy mẫu áo mình thích hết size, hỏi sao cho gọn?$c$, $s$[0-7s]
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
CHỮ: hết hàng · điền mẫu$s$, $c$Hỏi còn hàng: "Is this one sold out, or do you have it in a medium?". Ở quầy lễ tân: "fill out".$c$, 'g006, g027', 32, 'B13 — %')
) as v(title, pillar, hook, script, caption, refs, secs, parent)
where not exists (select 1 from dash_content c where c.product = 'lexica' and c.title = v.title);
