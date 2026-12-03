-- 0003: Cortex marketing dashboard (apps/dashboard): weekly numbers, tasks, the people
-- we interview and invite, content posts and open decisions, per product.
-- Tables live in `public` with a `dash_` prefix so PostgREST serves them. Every
-- table is admin-only through RLS; the app talks to Supabase with the admin's
-- own JWT, so no service-role key is needed.
-- `dash_people` holds names and contacts of real people: never open it wider.
-- Idempotent: safe to re-run.

create table if not exists dash_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table dash_admins enable row level security;

revoke all on dash_admins from anon;

create or replace function is_dash_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from dash_admins where user_id = auth.uid());
$$;

revoke all on function is_dash_admin() from public, anon;
grant execute on function is_dash_admin() to authenticated;

drop policy if exists dash_admins_self on dash_admins;
create policy dash_admins_self on dash_admins for select using (user_id = auth.uid());

-- One row per product per week (week_start is a Monday). Numbers typed by hand;
-- PostHog numbers are read live and never stored.
create table if not exists dash_weekly (
  product text not null default 'lexica',
  week_start date not null check (extract(isodow from week_start) = 1),
  interviews int not null default 0 check (interviews >= 0),
  active_3plus int check (active_3plus >= 0),
  d1_rate numeric(5,2) check (d1_rate between 0 and 100),
  teachers int not null default 0 check (teachers >= 0),
  hours numeric(4,1) check (hours >= 0),
  spent_vnd int not null default 0 check (spent_vnd >= 0),
  notes text,
  updated_at timestamptz not null default now(),
  primary key (product, week_start)
);

create table if not exists dash_tasks (
  id uuid primary key default gen_random_uuid(),
  product text not null default 'lexica',
  week_start date not null check (extract(isodow from week_start) = 1),
  title text not null check (length(title) between 1 and 300),
  workstream text not null default 'khac'
    check (workstream in ('phong_van','noi_dung','giao_vien','san_pham','khac')),
  done boolean not null default false,
  done_at timestamptz,
  sort int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists dash_tasks_week_idx on dash_tasks (product, week_start, sort);

create table if not exists dash_people (
  id uuid primary key default gen_random_uuid(),
  product text not null default 'lexica',
  code text,                                       -- P01, GV01 (as in the old CSV tracker)
  name text not null check (length(name) between 1 and 120),
  contact text,                                    -- Zalo, Facebook, email: whatever you use
  segment text not null default 'b2c' check (segment in ('b2c','gv')),
  source text not null default 'pv' check (source in ('pv','fb','gv','tt','th','khac')),
  consent_msg boolean not null default false,      -- agreed to at most 2 check-in messages in 14 days
  stage text not null default 'danh_sach'
    check (stage in ('danh_sach','da_moi','da_pv','dang_dung','da_bo','tu_choi')),
  invited_at date,
  interview1_at date,
  interview2_at date,
  sessions int not null default 0 check (sessions >= 0),
  has_account boolean not null default false,
  last_study date,
  msg1_at date,
  msg2_at date,
  stop_messages boolean not null default false,    -- said "đừng nhắn nữa"
  signal text check (signal in ('tich_cuc','trung_tinh','tieu_cuc')),  -- for the stop rule
  willing_trial boolean,                           -- teachers: willing to try with a class
  gift_vnd int not null default 0 check (gift_vnd >= 0),
  price_reaction text,
  quit_reason text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists dash_people_stage_idx on dash_people (product, stage);

create table if not exists dash_posts (
  id uuid primary key default gen_random_uuid(),
  product text not null default 'lexica',
  platform text not null check (platform in ('facebook','tiktok','threads','khac')),
  posted_at date not null default current_date,
  title text not null check (length(title) between 1 and 200),
  url text,
  views int check (views >= 0),
  clicks int check (clicks >= 0),
  comments int check (comments >= 0),
  signups int check (signups >= 0),
  notes text,
  created_at timestamptz not null default now()
);
create index if not exists dash_posts_date_idx on dash_posts (product, posted_at desc);

create table if not exists dash_decisions (
  id uuid primary key default gen_random_uuid(),
  product text not null default 'lexica',
  title text not null check (length(title) between 1 and 200),
  context text,
  due date,
  status text not null default 'mo' check (status in ('mo','da_chot')),
  decision text,
  decided_at date,
  sort int not null default 0,
  created_at timestamptz not null default now()
);

-- Admin-only access on every content table
do $$
declare t text;
begin
  foreach t in array array['dash_weekly','dash_tasks','dash_people','dash_posts','dash_decisions'] loop
    execute format('alter table %I enable row level security', t);
    execute format('revoke all on %I from anon', t);
    execute format('drop policy if exists %I on %I', t || '_admin', t);
    execute format('create policy %I on %I for all using (is_dash_admin()) with check (is_dash_admin())', t || '_admin', t);
  end loop;
end $$;

-- Seed: Lexica's plan as of 2026-12-02 (.agents/tong-quan-2026-12.md). Only when empty.
insert into dash_tasks (product, week_start, title, workstream, sort)
select 'lexica', '2026-11-30', t.title, t.ws, t.sort
from (values
  ('Tự chạy một phiên trên điện thoại, kiểm tra PostHog nhận sự kiện', 'san_pham', 1),
  ('Chọn nền tảng nội dung (Facebook group / TikTok / Threads)', 'noi_dung', 2),
  ('Quyết định có bắt người thử tạo tài khoản không', 'phong_van', 3),
  ('Ghi 30 người ICP + 10 giáo viên vào tab Người', 'phong_van', 4),
  ('Gửi 5 lời mời phỏng vấn', 'phong_van', 5)
) as t(title, ws, sort)
where not exists (select 1 from dash_tasks where product = 'lexica');

insert into dash_decisions (product, title, context, sort)
select 'lexica', d.title, d.context, d.sort
from (values
  ('Nền tảng nội dung', 'Facebook group, TikTok hay Threads. Chọn xong thì viết 6 bài câu chêm mẫu.', 1),
  ('Có bắt người thử tạo tài khoản không', 'Tin mời trong interview-kit đang yêu cầu tạo tài khoản bằng email.', 2),
  ('Xin phép nhắn hỏi thăm (tối đa 2 tin / 14 ngày)', 'Xin ngay trong tin mời hay cuối buổi phỏng vấn.', 3),
  ('Chính sách tạm dừng / hoàn tiền', 'Chỉ cần trước khi thu tiền.', 4),
  ('Hỏi cơ quan thuế', 'Bắt buộc trước khi thu tiền thật.', 5)
) as d(title, context, sort)
where not exists (select 1 from dash_decisions where product = 'lexica');

insert into dash_weekly (product, week_start, interviews, active_3plus, teachers)
values ('lexica', '2026-11-30', 0, 0, 0)
on conflict do nothing;
