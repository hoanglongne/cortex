-- 0004: marketing dashboard, the long-term plan (apps/dashboard, pages Lộ trình and Quyết định).
--  * dash_weekly gets d7_rate.
--  * dash_decisions gets a group and a source document, and is seeded with what was
--    already decided in .agents/*.md, so the decision log is complete in one place.
--  * dash_tasks is seeded with the phase-1 calendar (marketing-ideas-2026-11.md,
--    "Lịch 6 tuần", recomputed from the first real week 30/11/2026; phase 1 ends 15/01/2027).
-- Seeds only add what is missing and never touch a row you changed: safe to re-run.

-- Day-7 return rate, typed in tab Tuần when PostHog is not connected (an exit condition of phase 1)
alter table dash_weekly add column if not exists d7_rate numeric(5,2) check (d7_rate between 0 and 100);

alter table dash_decisions add column if not exists grp text not null default 'khac';
alter table dash_decisions add column if not exists source text;
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'dash_decisions_grp_check') then
    alter table dash_decisions add constraint dash_decisions_grp_check
      check (grp in ('dinh_vi','gia','paywall','san_pham','kenh','van_hanh','khac'));
  end if;
end $$;

-- Groups for the open items seeded by 0003
update dash_decisions d set grp = v.grp, source = coalesce(d.source, v.source)
from (values
  ('Nền tảng nội dung', 'kenh', 'marketing-ideas-2026-11.md'),
  ('Có bắt người thử tạo tài khoản không', 'van_hanh', 'churn-prevention-2026-11.md §8'),
  ('Xin phép nhắn hỏi thăm (tối đa 2 tin / 14 ngày)', 'van_hanh', 'churn-prevention-2026-11.md §8'),
  ('Chính sách tạm dừng / hoàn tiền', 'gia', 'churn-prevention-2026-11.md §8'),
  ('Hỏi cơ quan thuế', 'van_hanh', 'pricing-2026-11.md §11')
) as v(title, grp, source)
where d.product = 'lexica' and d.title = v.title and d.grp = 'khac';

-- The two decided on 2026-12-03 (tong-quan-2026-12.md), if still open
update dash_decisions d set status = 'da_chot', decision = v.decision, decided_at = '2026-12-03'
from (values
  ('Nền tảng nội dung', 'Facebook group. 6 bài nháp ở noi-dung-cau-chem-2026-12.md'),
  ('Có bắt người thử tạo tài khoản không', 'Có, nhờ tạo tài khoản bằng email ngay khi mời')
) as v(title, decision)
where d.product = 'lexica' and d.title = v.title and d.status = 'mo';

-- Everything decided earlier, from the .agents documents
insert into dash_decisions (product, title, context, status, decision, decided_at, grp, source, sort)
select 'lexica', v.title, v.context, v.status, v.decision, v.decided_at::date, v.grp, v.source, v.sort
from (values
  ('Khách hàng chính (ICP)', null, 'da_chot', 'Nhánh Giao tiếp, B2C trước. Chứng chỉ (IELTS) + B2B là hướng lâu dài.', '2026-11-20', 'dinh_vi', 'product-marketing.md (v2)', 10),
  ('Đối thủ chính', null, 'da_chot', 'ELSA và Duolingo. Trung tâm tiếng Anh là đối tác, không phải đối thủ.', '2026-11-20', 'dinh_vi', 'product-marketing.md (v2)', 11),
  ('Trang so sánh với ELSA, Duolingo', null, 'da_chot', 'Chưa làm. Làm sau ≥5 phỏng vấn và vài người dùng ≥2 tuần; trang đầu là "Lexica và ELSA: dùng cùng nhau".', '2026-11-20', 'dinh_vi', 'competitors-2026-11.md', 12),
  ('Việc marketing trong 6 tuần', null, 'da_chot', '3 mảng: phỏng vấn + mời dùng thử, nội dung câu chêm, làm quen giáo viên. Không quảng cáo trả phí khi chưa có số quay lại.', '2026-11-20', 'kenh', 'marketing-ideas-2026-11.md', 13),
  ('Ngân sách marketing', null, 'da_chot', '3 triệu/tháng, không gồm hạ tầng.', '2026-11-22', 'gia', 'pricing-2026-11.md §9', 14),
  ('Mức giá đem đi thử', null, 'da_chot', 'Thử 3 mức 79k / 99k / 129k ở các nhóm khác nhau. Chưa công bố giá ở đâu.', '2026-11-22', 'gia', 'pricing-2026-11.md §9', 15),
  ('Cách tính tiền', null, 'da_chot', 'Thử cả thuê bao theo tháng và gói trả trước (3 tháng hoặc lộ trình 30 ngày).', '2026-11-22', 'gia', 'pricing-2026-11.md §9', 16),
  ('Giá cho giáo viên, trung tâm', null, 'da_chot', 'Thí điểm miễn phí; nói giá sau 4–8 tuần dữ liệu.', '2026-11-22', 'gia', 'pricing-2026-11.md §9', 17),
  ('Có khoá luyện nói không', null, 'da_chot', 'Không. Chỉ khoá phần tốn tiền AI (nhận xét câu, bài đọc viết riêng…).', '2026-11-22', 'paywall', 'paywalls-2026-11.md §10', 18),
  ('Khi nào mời lên Plus', null, 'da_chot', 'Ngày 14 hoặc 15 của lộ trình; ngày 30 chỉ nhắc nhẹ lần hai.', '2026-11-22', 'paywall', 'paywalls-2026-11.md §10', 19),
  ('Oratio có thu tiền không', null, 'da_chot', 'Miễn phí, có thể giới hạn số lượt gửi đi chấm (không giới hạn việc chấm cho người khác). Mức cụ thể chờ dữ liệu.', '2026-11-22', 'paywall', 'paywalls-2026-11.md §10', 20),
  ('Onboarding lần đầu', null, 'da_chot', 'Vào thẳng phiên Hôm nay, mặc định nhánh Giao tiếp; mời làm bài test level ở cuối ngày đầu.', '2026-11-22', 'san_pham', 'onboarding-2026-11.md', 21),
  ('Người nghỉ từ 3 ngày', null, 'da_chot', 'Hiện màn "chào mừng quay lại" trên Home; không nhắc chuỗi ngày, không bắt bù.', '2026-11-22', 'san_pham', 'churn-prevention-2026-11.md §9', 22),
  ('Giọng bài mạng xã hội', null, 'da_chot', 'Nói như nhắn cho bạn, một ý mỗi bài; không link trong bài, ai hỏi mới đưa link ?src=fb.', '2026-12-03', 'kenh', 'noi-dung-cau-chem-2026-12.md', 23),
  ('Mốc kết thúc giai đoạn 1', null, 'da_chot', '15/01/2027.', '2026-12-03', 'van_hanh', 'Trao đổi 03/12', 24),
  ('Chưa dựng màn nâng cấp (Plus) cho tới khi có ≥30 người dùng?', 'Câu 5 trong paywalls §10, chưa trả lời. Nghĩa là: trước khi có 30 người dùng thật, chỉ phỏng vấn và cho xem ảnh vẽ tay, không viết code màn bán.', 'mo', null, null, 'paywall', 'paywalls-2026-11.md §10–11', 6)
) as v(title, context, status, decision, decided_at, grp, source, sort)
where not exists (select 1 from dash_decisions d where d.product = 'lexica' and d.title = v.title);

-- Phase-1 calendar. A week is seeded only while it has no tasks at all.
insert into dash_tasks (product, week_start, title, workstream, sort)
select 'lexica', v.week::date, v.title, v.ws, v.sort
from (values
  ('2026-12-07', 'Chọn 3–5 nhóm Facebook, đọc luật từng nhóm', 'noi_dung', 1),
  ('2026-12-07', 'Đăng 2 bài câu chêm, ghi vào tab Nội dung sau 24–48 giờ', 'noi_dung', 2),
  ('2026-12-07', 'Làm 2 buổi phỏng vấn, cuối buổi mời dùng thử', 'phong_van', 3),
  ('2026-12-07', 'Gửi thêm lời mời cho đủ 10 người', 'phong_van', 4),
  ('2026-12-07', 'Nhắn 1 giáo viên xin 15 phút xem app', 'giao_vien', 5),
  ('2026-12-14', 'Làm 2–3 buổi phỏng vấn', 'phong_van', 1),
  ('2026-12-14', 'Đăng 2–3 bài câu chêm', 'noi_dung', 2),
  ('2026-12-14', 'Nói chuyện với 1 giáo viên', 'giao_vien', 3),
  ('2026-12-14', 'Kiểm tra PostHog: người được mời có hiện sự kiện không', 'san_pham', 4),
  ('2026-12-21', 'Xem lại: số quay lại ngày 1, phản hồi về câu chêm', 'phong_van', 1),
  ('2026-12-21', 'Đọc lại ngưỡng dừng ở Tổng quan, quyết làm tiếp hay đổi', 'khac', 2),
  ('2026-12-21', 'Cập nhật định vị (product-marketing v6) từ lời người học', 'khac', 3),
  ('2026-12-21', 'Đăng 2 bài câu chêm', 'noi_dung', 4),
  ('2026-12-28', 'Phỏng vấn vòng 2 cho người đã dùng ≥3 phiên (có câu hỏi giá)', 'phong_van', 1),
  ('2026-12-28', 'Đăng 2 bài câu chêm (dịp năm mới)', 'noi_dung', 2),
  ('2026-12-28', 'Nhắn hỏi thăm người nghỉ theo tab Người', 'phong_van', 3),
  ('2027-01-04', 'Phỏng vấn vòng 2 tiếp, hỏi thích trả tháng hay trả một lần 3 tháng', 'phong_van', 1),
  ('2027-01-04', 'Đăng 2 bài; đủ 15 bài thì xem ngưỡng dừng nội dung', 'noi_dung', 2),
  ('2027-01-04', 'Nói chuyện với giáo viên thứ 4–5', 'giao_vien', 3),
  ('2027-01-11', 'Tổng kết giai đoạn 1: đối chiếu điều kiện ở trang Lộ trình', 'khac', 1),
  ('2027-01-11', 'Gọi hỏi cơ quan thuế (cần trước giai đoạn 2)', 'khac', 2),
  ('2027-01-11', 'Viết Learnings mới vào product-marketing.md', 'khac', 3)
) as v(week, title, ws, sort)
where not exists (select 1 from dash_tasks t where t.product = 'lexica' and t.week_start = v.week::date);
