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
