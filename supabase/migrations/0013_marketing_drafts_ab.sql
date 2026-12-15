-- 0013: seed 7 marketing drafts (A1-A3 feature promotion, B7-B10 knowledge sharing) from
-- .agents/nhap-A1-A3-B7-B10-2026-12.md, waiting for review in the Nội dung tab (status cho_duyet).
-- Idempotent: a title that already exists is skipped, so re-running adds nothing.

insert into dash_content (product, title, format, status, pillar, hook, body, card_refs, checklist, notes)
select 'lexica', v.title, v.format, 'cho_duyet', v.pillar, v.hook, v.body, nullif(v.refs, ''),
  '[{"label":"Viết bài","done":true},{"label":"Đọc lại tiếng Anh","done":false},{"label":"Đọc luật nhóm sẽ đăng","done":false}]'::jsonb,
  nullif(btrim(v.notes), '')
from (values
  ($b$A1 — Thẻ câu chêm$b$, 'bai_viet', 'Tính năng', $b$Hồi học tiếng Anh mình toàn học kiểu "late = trễ, muộn". Tới lúc kẹt xe cần nhắn sếp thì đầu trống trơn.$b$, $b$Hồi học tiếng Anh mình toàn học kiểu "late = trễ, muộn". Tới lúc kẹt xe cần nhắn sếp thì đầu trống trơn.

Người Việt mình thực ra hay nói kiểu này sẵn rồi:
"Sáng nay kẹt xe quá, em running late chừng mười lăm phút, mọi người cứ họp trước nha."

Một câu tiếng Việt bình thường, chêm đúng cụm tiếng Anh vào. Nghe quen rồi thì lúc cần, cụm đó tự ra.

Mình đang làm một app học từ theo đúng kiểu này: từ mới đến trong câu tiếng Việt chêm tiếng Anh, rồi dần chuyển sang đoạn tiếng Anh dài hơn. Tên là Lexica, bản thử đang mở, bạn thử rồi góp ý giúp mình nha.
[link]?src=fb$b$, '', $b$Bản nháp 08/12 (A1). Giọng "mình đang làm app". Nhóm cấm link: bỏ 2 dòng cuối. Link có ?src=fb.$b$),
  ($b$A2 — 4 bước, chỉ đếm từ "dùng được"$b$, 'anh', 'Tính năng', $b$Ảnh 1: "Học 300 từ" nghe oai. Nhưng nếu 250 từ trong đó bạn chỉ từng nhìn qua thì sao?$b$, $b$Ảnh 1: "Học 300 từ" nghe oai. Nhưng nếu 250 từ trong đó bạn chỉ từng nhìn qua thì sao?
Ảnh 2: Trong app mình làm, mỗi từ đi 4 bước: Hiểu → Nhớ → Gặp → Dùng.
Ảnh 3: Hiểu: biết nghĩa. Nhớ: ôn lại sau vài ngày vẫn nhớ. Gặp: thấy lại từ đó trong bài đọc. Dùng: tự nói hoặc viết ra được một câu.
Ảnh 4: App chỉ đếm từ ở bước cuối. Con số nhỏ hơn, nhưng là số từ bạn thật sự dùng được.

Caption: Số từ "đã xem" thì dễ đẹp. Mình muốn đếm số từ nói ra được. Bạn thấy cách đếm này có hợp lý không?$b$, '', $b$Bản nháp 08/12 (A2). Carousel 4 ảnh (ảnh 1–4 trong bài), caption ở cuối. Không ghi số retention.$b$),
  ($b$A3 — Luyện nói, máy nghe rồi chỉ chỗ sai$b$, 'bai_viet', 'Tính năng', $b$Học từ xong mà không dám nói thành tiếng vì sợ sai, ai chịu được vậy chưa?$b$, $b$Học từ xong mà không dám nói thành tiếng vì sợ sai, ai chịu được vậy chưa?

Trong app mình làm, mỗi từ có bước nói: nghe giọng mẫu, nói lại, rồi xem máy nghe được gì từ giọng mình. Nghe thành chữ khác từ cần nói thì biết ngay mình đang phát âm lệch chỗ nào.

Clip dưới là mình thử nói "Sorry, I'm running late."
[video]

Ai muốn thử thì link ở comment.$b$, '', $b$Bản nháp 08/12 (A3). Đã sửa 08/12: KHÔNG hứa "chấm trên máy" (giọng gửi đi nhận dạng). Video chữ dựng sẵn: kịch bản .agents/a3-video-luyen-noi.md (file mp4 chưa có link, thêm vào Link file khi tải lên Drive).$b$),
  ($b$B7 — Xin làm ở nhà$b$, 'bai_viet', 'Công việc', $b$Mưa ngập, muốn xin sếp cho làm ở nhà mai thì nhắn gọn vậy là được:$b$, $b$Mưa ngập, muốn xin sếp cho làm ở nhà mai thì nhắn gọn vậy là được:
"Would it be okay if I work from home tomorrow?"

"Would it be okay if" nghe nhẹ hơn hẳn "Can I", sếp khó chịu bằng cũng khó.

Còn khi mình nghỉ cả tuần, báo khách:
"I'll be out of office next week, so please contact my colleague."

Nhớ để tên đồng nghiệp ở cuối, khách đỡ phải hỏi lại.$b$, 'g023, g022', $b$Bản nháp 08/12 (B7). $b$),
  ($b$B8 — "I am agree" và "I'm boring"$b$, 'bai_viet', 'Lỗi hay gặp', $b$Hai lỗi nghe riết thấy bình thường mà người nước ngoài sẽ khựng lại một chút:$b$, $b$Hai lỗi nghe riết thấy bình thường mà người nước ngoài sẽ khựng lại một chút:

"I am agree" → "I agree." (agree đã là động từ, không cần "am")

"I'm boring" → "I'm bored." Nói "I'm boring" nghĩa là chính bạn là người nhàm chán 😅

Mình từng mắc cả hai. [chuyện của bạn]$b$, '', $b$Bản nháp 08/12 (B8).  Tiếng Anh phổ thông, không lấy từ thẻ: đọc lại. Bỏ [chuyện của bạn] nếu không có thật.$b$),
  ($b$B9 — "Touch base" khi muốn họp nhanh$b$, 'bai_viet', 'Công việc', $b$Muốn hẹn đồng nghiệp trao đổi nhanh đầu tuần, không cần "Can we have a meeting to discuss…" dài dòng:$b$, $b$Muốn hẹn đồng nghiệp trao đổi nhanh đầu tuần, không cần "Can we have a meeting to discuss…" dài dòng:
"Can we touch base tomorrow morning?"

Touch base là gặp/gọi nhanh vài phút để cập nhật, không phải họp lớn.

Trước khi bắt đầu việc chung, hay nghe thêm câu này:
"Let's make sure we're on the same page before we start."
Nghĩa là: ai cũng hiểu cùng một thứ rồi hãy làm.$b$, 'g018, g020', $b$Bản nháp 08/12 (B9). $b$),
  ($b$B10 — Người ta xin lỗi mình thì đáp sao$b$, 'bai_viet', 'Đời thường', $b$Đồng nghiệp xin lỗi vì gửi file trễ. Mình hay đáp "It's okay", nghe hơi cứng.$b$, $b$Đồng nghiệp xin lỗi vì gửi file trễ. Mình hay đáp "It's okay", nghe hơi cứng.

Người ta hay nói:
"No worries, just send it when you can."

Còn khi ai đó đang chọn đồ, mình thấy họ lúng túng, thì:
"Take your time, there's no rush."

Hai câu này dùng được ở công ty, ở quán, ở nhà.$b$, 'g003, g004', $b$Bản nháp 08/12 (B10). $b$)
) as v(title, format, pillar, hook, body, refs, notes)
where not exists (select 1 from dash_content c where c.product = 'lexica' and c.title = v.title);
