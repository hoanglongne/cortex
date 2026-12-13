-- 0014: seed 4 more knowledge-sharing drafts (B11-B14, week 4) from .agents/nhap-B11-B14-2026-12.md,
-- waiting for review in the Nội dung tab (status cho_duyet). Idempotent: an existing title is skipped.

insert into dash_content (product, title, format, status, pillar, hook, body, card_refs, checklist, notes)
select 'lexica', v.title, v.format, 'cho_duyet', v.pillar, v.hook, v.body, nullif(v.refs, ''),
  '[{"label":"Viết bài","done":true},{"label":"Đọc lại tiếng Anh","done":false},{"label":"Đọc luật nhóm sẽ đăng","done":false}]'::jsonb,
  nullif(btrim(v.notes), '')
from (values
  ($b$B11 — Công việc: nhắc hạn và nhận xử lý$b$, 'bai_viet', 'Công việc', $b$Nhắc khách về hạn chót mà không muốn nghe như ra lệnh thì:$b$, $b$Nhắc khách về hạn chót mà không muốn nghe như ra lệnh thì:
"Please keep in mind that the offer ends on Sunday."

"Keep in mind" là "lưu ý nha", nhẹ hơn "you must".

Còn khi khách khiếu nại và mình nhận làm:
"Don't worry, I'll deal with this complaint."

Deal with là xử lý, nghe chắc tay hơn "I will try".$b$, 'g026, g024', $b$Bản nháp 08/12 (B11).$b$),
  ($b$B12 — Lỗi hay mắc: "discuss about" và "do a decision"$b$, 'bai_viet', 'Lỗi hay gặp', $b$Hai lỗi dịch từng chữ từ tiếng Việt, nghe riết thấy quen:$b$, $b$Hai lỗi dịch từng chữ từ tiếng Việt, nghe riết thấy quen:

"Let's discuss about the plan" → "Let's discuss the plan."
(discuss đã có nghĩa "bàn về", không cần "about")

"I need to do a decision" → "I need to make a decision."
Cùng kiểu: make a mistake, make an effort. Còn do thì đi với việc: do homework, do the dishes.

Mình từng mắc ít nhất một cái. [chuyện của bạn]$b$, '', $b$Bản nháp 08/12 (B12). Tiếng Anh phổ thông, không lấy từ thẻ: đọc lại. Bỏ [chuyện của bạn] nếu không có thật.$b$),
  ($b$B13 — Đi mua đồ: hỏi còn hàng không$b$, 'bai_viet', 'Đời thường', $b$Vào tiệm thấy mẫu áo mình thích hết size, hỏi nhân viên gọn vầy:$b$, $b$Vào tiệm thấy mẫu áo mình thích hết size, hỏi nhân viên gọn vầy:
"Is this one sold out, or do you have it in a medium?"

Một câu hỏi được cả hai ý: hết hàng chưa, và có size khác không.

Đi khám bệnh mà lễ tân đưa tờ giấy, hỏi:
"Do I need to fill out this form before the appointment?"
Fill out là điền vào mẫu.$b$, 'g006, g027', $b$Bản nháp 08/12 (B13).$b$),
  ($b$B14 — Đời thường: "make sense" và "come up with"$b$, 'bai_viet', 'Đời thường', $b$Nghe ai giải thích xong thì hiểu ra, người ta hay nói:$b$, $b$Nghe ai giải thích xong thì hiểu ra, người ta hay nói:
"Thanks, now the plan starts to make sense."
Make sense là "giờ thì hợp lý rồi", cũng dùng khi nghe một thứ lạ: "That doesn't make sense."

Còn khi nghĩ chưa ra ý tưởng và muốn xin thêm thời gian:
"Give me a day to come up with a better idea."
Come up with là nghĩ ra.$b$, 'g010, g025', $b$Bản nháp 08/12 (B14). Chưa phải bài từ comment thật: thay bằng bài từ comment khi có.$b$)
) as v(title, format, pillar, hook, body, refs, notes)
where not exists (select 1 from dash_content c where c.product = 'lexica' and c.title = v.title);
