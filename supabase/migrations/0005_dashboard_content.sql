-- 0005: marketing dashboard, content management (apps/dashboard, tab Nội dung).
--  * dash_channels: where we publish (a Facebook group, a TikTok account, a YouTube channel…),
--    with the group's rules, so we can see which place brings people.
--  * dash_content: one piece of content, from idea to published, for every format:
--    text post, image, short video, long video. Video fields: hook, script, length, assets,
--    production checklist. A piece can be remade from another one (parent_id).
--  * dash_posts becomes "one publication of a piece on one channel": scheduled or published,
--    with video numbers (shares, saves, average % watched).
--  * dash_quotes: verbatim words of learners (comments, interviews) for Customer Language.
-- Admin-only like the rest. Idempotent: safe to re-run.

create table if not exists dash_channels (
  id uuid primary key default gen_random_uuid(),
  product text not null default 'lexica',
  platform text not null check (platform in ('facebook','tiktok','threads','youtube','instagram','khac')),
  kind text not null default 'nhom' check (kind in ('nhom','trang','tai_khoan','kenh')),
  name text not null check (length(name) between 1 and 120),
  url text,
  allows_link boolean,                      -- null = not checked yet
  rules text,                               -- the group's rules, in your words
  status text not null default 'thu' check (status in ('thu','dang_dung','dung')),
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists dash_content (
  id uuid primary key default gen_random_uuid(),
  product text not null default 'lexica',
  title text not null check (length(title) between 1 and 200),
  format text not null default 'bai_viet' check (format in ('bai_viet','anh','video_ngan','video_dai')),
  status text not null default 'y_tuong'
    check (status in ('y_tuong','dang_lam','cho_duyet','san_sang','da_dang','luu_tru')),
  pillar text,                              -- theme: công việc, du lịch, lỗi hay gặp…
  hook text,                                -- first line / first 3 seconds
  body text,                                -- post text, caption or video description
  script text,                              -- video script, scene by scene
  cta text,
  assets text,                              -- links to Drive / Canva / raw footage, one per line
  card_refs text,                           -- Lexica talk cards used, e.g. "g002, g019"
  duration_sec int check (duration_sec > 0),
  checklist jsonb not null default '[]'::jsonb,
  parent_id uuid references dash_content(id) on delete set null,
  due date,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists dash_content_status_idx on dash_content (product, status);

alter table dash_posts add column if not exists content_id uuid references dash_content(id) on delete set null;
alter table dash_posts add column if not exists channel_id uuid references dash_channels(id) on delete set null;
alter table dash_posts add column if not exists status text not null default 'da_dang';
alter table dash_posts add column if not exists shares int check (shares >= 0);
alter table dash_posts add column if not exists saves int check (saves >= 0);
alter table dash_posts add column if not exists watch_pct numeric(5,2) check (watch_pct between 0 and 100);
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'dash_posts_status_check') then
    alter table dash_posts add constraint dash_posts_status_check check (status in ('len_lich','da_dang'));
  end if;
  alter table dash_posts drop constraint if exists dash_posts_platform_check;
  alter table dash_posts add constraint dash_posts_platform_check
    check (platform in ('facebook','tiktok','threads','youtube','instagram','khac'));
  alter table dash_people drop constraint if exists dash_people_source_check;
  alter table dash_people add constraint dash_people_source_check
    check (source in ('pv','fb','gv','tt','th','yt','ig','khac'));
end $$;
create index if not exists dash_posts_content_idx on dash_posts (content_id);

create table if not exists dash_quotes (
  id uuid primary key default gen_random_uuid(),
  product text not null default 'lexica',
  text text not null check (length(text) between 1 and 2000),
  kind text not null default 'comment' check (kind in ('comment','phong_van','tin_nhan','khac')),
  post_id uuid references dash_posts(id) on delete set null,
  person_id uuid references dash_people(id) on delete set null,
  theme text,
  said_at date not null default current_date,
  notes text,
  created_at timestamptz not null default now()
);

do $$
declare t text;
begin
  foreach t in array array['dash_channels','dash_content','dash_quotes'] loop
    execute format('alter table %I enable row level security', t);
    execute format('revoke all on %I from anon', t);
    execute format('drop policy if exists %I on %I', t || '_admin', t);
    execute format('create policy %I on %I for all using (is_dash_admin()) with check (is_dash_admin())', t || '_admin', t);
  end loop;
end $$;

-- Seed: the 6 drafts of .agents/noi-dung-cau-chem-2026-12.md (bản 2), waiting for your review.
insert into dash_content (product, title, format, status, pillar, hook, body, card_refs, checklist, notes)
select 'lexica', v.title, 'bai_viet', 'cho_duyet', v.pillar, v.hook, v.body, v.refs,
  '[{"label":"Viết bài","done":true},{"label":"Đọc lại tiếng Anh","done":false},{"label":"Đọc luật nhóm sẽ đăng","done":false}]'::jsonb,
  'Bản 2 (03/12). Không link trong bài; ai hỏi mới đưa lexica.cortexlearn.app/?src=fb'
from (values
  ('Nhắn sếp khi kẹt xe', 'Công việc', 'Kẹt xe nhắn sếp nước ngoài mà gõ cả đoạn "I''m so sorry for the inconvenience…" thì hơi thừa thật 😅',
   $b$Kẹt xe nhắn sếp nước ngoài mà gõ cả đoạn "I'm so sorry for the inconvenience…" thì hơi thừa thật 😅

Người ta nhắn gọn vầy thôi:
"Running late, be there in 15."

Còn biết trước mai nghỉ thì:
"Heads up, I'm off tomorrow."

Vậy là đủ lịch sự rồi.$b$, 'g002, g019'),
  ('Khách đọc mail mà không rep', 'Công việc', 'Gửi báo giá xong khách seen luôn một tuần.',
   $b$Gửi báo giá xong khách seen luôn một tuần. Mail nhắc thì mở đầu kiểu này cho nhẹ:

"Just following up on the quote I sent last week."

Chữ "just" làm câu bớt giống đòi nợ hẳn.

Còn khi chính mình bị hỏi mà chưa có số, đừng "I'll reply soon" chung chung, hẹn ngày luôn:
"Let me get back to you by Friday."$b$, 'g017, g021'),
  ('"Push back" có hai nghĩa', 'Công việc', 'Họp với team nước ngoài nghe "can we push back the meeting?" thì là xin dời lịch.',
   $b$Họp với team nước ngoài nghe "can we push back the meeting?" thì là xin dời lịch.

Nhưng "the team pushed back on the plan" lại là cả team phản đối cái plan 🙃

Cùng một cụm, khác nghĩa hoàn toàn, phải nghe cả câu mới biết.$b$, 'g034, g020'),
  ('Check in khách sạn', 'Du lịch', 'Đi du lịch tới quầy lễ tân, câu này dùng gần như chắc chắn:',
   $b$Đi du lịch tới quầy lễ tân, câu này dùng gần như chắc chắn:

"Hi, I'd like to check in. I have a reservation."

Họ đưa tờ giấy mà không chắc có phải điền không thì hỏi:
"Do I need to fill this out?"

Hai câu này thuộc là đỡ đứng ú ớ trước quầy.$b$, 'g005, g027'),
  ('Gọi cà phê mang đi', 'Đời thường', 'Gọi cà phê mang đi ở nước ngoài:',
   $b$Gọi cà phê mang đi ở nước ngoài:
"Can I get an iced latte to go?"

Không cần "I want to buy one coffee take away please" đâu 😂

Còn rủ bạn lâu không gặp đi cà phê thì "let's grab a coffee and catch up" nghe tự nhiên hơn "let's drink coffee" nhiều.$b$, 'g016, g008'),
  ('"Look forward to" + V-ing', 'Lỗi hay gặp', 'Lỗi gặp hoài trong email: "I look forward to meet you."',
   $b$Lỗi gặp hoài trong email: "I look forward to meet you."

Đúng là "I look forward to meeting you." Sau "to" ở đây là V-ing, vì "to" là giới từ chứ không phải "to + động từ".

Còn ai xin lỗi vì gửi file trễ thì rep một câu cho nhẹ: "No worries, send it when you can."$b$, 'g014, g003')
) as v(title, pillar, hook, body, refs)
where not exists (select 1 from dash_content where product = 'lexica');

-- Seed: 6 short-video scripts (.agents/kich-ban-video-2026-12.md), each remade from its post.
insert into dash_content (product, title, format, status, pillar, hook, script, body, card_refs, duration_sec, parent_id, checklist, notes)
select 'lexica', v.title, 'video_ngan', 'cho_duyet', v.pillar, v.hook, v.script, v.caption, v.refs, v.secs,
  (select id from dash_content p where p.product = 'lexica' and p.title = v.parent limit 1),
  '[{"label":"Kịch bản + câu mở 3 giây","done":true},{"label":"Quay (dọc 9:16)","done":false},{"label":"Dựng","done":false},{"label":"Phụ đề","done":false},{"label":"Ảnh bìa","done":false},{"label":"Viết caption","done":true},{"label":"Đọc lại tiếng Anh","done":false}]'::jsonb,
  'Kịch bản bản 1 (03/12). Quay theo Teleprompter, phụ đề tải file .srt. Không link trong video.'
from (values
  ('Nhắn sếp khi kẹt xe (video ngắn)', 'Nhắn sếp khi kẹt xe', 'Công việc', 'Kẹt xe mà nhắn sếp nước ngoài cả đoạn {I''m so sorry for the inconvenience} là hơi thừa nha.', $s$[0-4s]
KIỂU: tin nhắn
NÓI: Kẹt xe mà nhắn sếp nước ngoài cả đoạn {I'm so sorry for the inconvenience} là hơi thừa nha.
CHỮ: Sếp: Where are you?
CHỮ: ✗ I'm so sorry for the inconvenience, I'm stuck in traffic and…
CẢNH: Cầm điện thoại, mặt hơi mệt

[4-12s]
KIỂU: tin nhắn
NÓI: Người ta nhắn gọn vầy thôi: {Running late, be there in 15.}
CHỮ: Sếp: Where are you?
CHỮ: ✓ Running late, be there in 15.
CHỮ: Sếp: Ok 👍
CẢNH: Quay cận màn hình tin nhắn hoặc chèn chữ to

[12-22s]
NÓI: Còn biết trước mai nghỉ thì nhắn: {Heads up, I'm off tomorrow.} {Heads up} là báo trước cho người ta biết.
CHỮ: Heads up, I'm off tomorrow.
CHỮ: heads up = báo trước

[22-28s]
KIỂU: kết
NÓI: {Running late, heads up.} Hai cụm là đủ lịch sự rồi.
CHỮ: running late · heads up$s$, 'Nhắn sếp khi kẹt xe, gọn mà vẫn lịch sự.', 'g002, g019', 28),
  ('Khách seen mà không rep (video ngắn)', 'Khách đọc mail mà không rep', 'Công việc', 'Gửi báo giá xong khách seen luôn một tuần. Mail nhắc mở đầu sao cho đỡ giống đòi nợ?', $s$[0-4s]
NÓI: Gửi báo giá xong khách seen luôn một tuần. Mail nhắc mở đầu sao cho đỡ giống đòi nợ?
CHỮ: Khách seen 1 tuần…
CẢNH: Nhìn màn hình laptop, thở dài

[4-13s]
KIỂU: thư
NÓI: {Just following up on the quote I sent last week.} Chữ "just" làm câu nhẹ đi hẳn.
CHỮ: Tiêu đề: Quote follow-up
CHỮ: ✓ Just following up on the quote I sent last week.

[13-24s]
NÓI: Còn khi mình bị hỏi mà chưa có số, đừng nói {I'll reply soon} chung chung. Hẹn ngày luôn: {Let me get back to you by Friday.}
KIỂU: sai đúng
CHỮ: ✗ I'll reply soon.
CHỮ: ✓ Let me get back to you by Friday.
CHỮ: hẹn ngày cụ thể

[24-30s]
KIỂU: kết
NÓI: {Follow up, get back to.} Hai cụm dùng hoài trong mail.
CHỮ: follow up · get back to$s$, 'Nhắc khách mà không nghe như đòi nợ.', 'g017, g021', 30),
  ('"Push back" có hai nghĩa (video ngắn)', '"Push back" có hai nghĩa', 'Công việc', 'Họp với team nước ngoài, nghe "push back" thì hiểu sao?', $s$[0-4s]
KIỂU: mở đầu
NÓI: Họp với team nước ngoài, nghe {push back} thì hiểu sao?
CHỮ: push back = ?

[4-12s]
NÓI: {Can we push back the meeting?} Là xin dời lịch họp.
KIỂU: hội thoại
CHỮ: Minh: Can we push back the meeting?
CHỮ: Anna: Sure, how about Friday?

[12-21s]
NÓI: Nhưng {The team pushed back on the plan,} là cả team phản đối cái plan đó.
CHỮ: The team pushed back on the plan.
CHỮ: → phản đối

[21-28s]
NÓI: Cùng một cụm, khác nghĩa hoàn toàn. Phải nghe cả câu mới biết.
KIỂU: danh sách
CHỮ: push back:
CHỮ: push back the meeting → dời lịch
CHỮ: push back on the plan → phản đối$s$, 'Một cụm, hai nghĩa ngược nhau.', 'g034, g020', 28),
  ('Check in khách sạn (video ngắn)', 'Check in khách sạn', 'Du lịch', 'Tới quầy lễ tân khách sạn, câu đầu tiên gần như chắc chắn là câu này.', $s$[0-4s]
KIỂU: mở đầu
NÓI: Tới quầy lễ tân khách sạn, câu đầu tiên gần như chắc chắn là câu này.
CHỮ: Ở quầy lễ tân…
CẢNH: Nếu được, quay ở sảnh khách sạn hoặc quán cà phê

[4-12s]
NÓI: {Hi, I'd like to check in. I have a reservation.}
KIỂU: hội thoại
CHỮ: Bạn: Hi, I'd like to check in. I have a reservation.
CHỮ: Lễ tân: Sure, may I have your name?

[12-21s]
NÓI: Họ đưa tờ giấy mà không chắc có phải điền không thì hỏi: {Do I need to fill this out?}
KIỂU: hội thoại
CHỮ: Lễ tân: Here's the form.
CHỮ: Bạn: Do I need to fill this out?

[21-27s]
KIỂU: kết
NÓI: Thuộc hai câu này là đỡ đứng ú ớ trước quầy.
CHỮ: check in · fill out$s$, 'Hai câu ở quầy lễ tân. [chuyện của bạn: lần đi du lịch bị ú ớ, nếu có]', 'g005, g027', 27),
  ('Gọi cà phê mang đi (video ngắn)', 'Gọi cà phê mang đi', 'Đời thường', 'Gọi cà phê mang đi ở nước ngoài, đừng nói cả câu dài thế này nha.', $s$[0-4s]
NÓI: Gọi cà phê mang đi ở nước ngoài, đừng nói cả câu dài thế này nha.
CHỮ: "I want to buy one coffee take away please" (dài quá)
CẢNH: Cầm ly cà phê

[4-11s]
NÓI: {Can I get an iced latte to go?} Vậy là đủ.
KIỂU: sai đúng
CHỮ: ✗ I want to buy one coffee take away please.
CHỮ: ✓ Can I get an iced latte to go?

[11-21s]
NÓI: Còn rủ bạn lâu không gặp đi cà phê, thì {Let's grab a coffee and catch up.} Nghe tự nhiên hơn {Let's drink coffee} nhiều.
KIỂU: sai đúng
CHỮ: ✗ Let's drink coffee.
CHỮ: ✓ Let's grab a coffee and catch up.

[21-26s]
KIỂU: kết
NÓI: {To go, catch up.} Lưu lại đi cà phê là dùng liền.
CHỮ: to go · catch up$s$, 'Gọi cà phê và rủ bạn đi cà phê, nói sao cho tự nhiên.', 'g016, g008', 26),
  ('"Look forward to" + V-ing (video ngắn)', '"Look forward to" + V-ing', 'Lỗi hay gặp', 'Lỗi này gặp hoài trong email: I look forward to meet you.', $s$[0-4s]
NÓI: Lỗi này gặp hoài trong email: {I look forward to meet you.}
KIỂU: thư
CHỮ: Tới: anna@client.com
CHỮ: ✗ I look forward to meet you.

[4-14s]
NÓI: Đúng là {I look forward to meeting you.} Vì "to" ở đây là giới từ, nên sau nó là V-ing.
KIỂU: sai đúng
CHỮ: ✗ I look forward to meet you.
CHỮ: ✓ I look forward to meeting you.
CHỮ: to là giới từ → V-ing

[14-23s]
NÓI: Còn ai xin lỗi vì gửi file trễ, rep một câu cho nhẹ: {No worries, send it when you can.}
KIỂU: tin nhắn
CHỮ: Đồng nghiệp: Sorry, the file will be late!
CHỮ: No worries, send it when you can.

[23-28s]
KIỂU: kết
NÓI: {Look forward to} cộng V-ing. Nhớ là hết sai.
CHỮ: look forward to + V-ing$s$, 'Lỗi email gặp hoài: look forward to.', 'g014, g003', 28)
) as v(title, parent, pillar, hook, script, caption, refs, secs)
where not exists (select 1 from dash_content d where d.product = 'lexica' and d.title = v.title);
