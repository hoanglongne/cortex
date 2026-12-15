-- 0010: named sets of build options ("mẫu dựng"), kept in Supabase so every computer sees them
-- (apps/dashboard, tab Nội dung → Tuỳ chỉnh dựng). A content item remembers which one it uses.
--  * dash_video_presets.options: {"voice": "bm_george", "speed": 0.9, ...}; the dashboard checks the values.
-- Admin-only like the rest of the dashboard. Idempotent: safe to re-run.

create table if not exists dash_video_presets (
  id uuid primary key default gen_random_uuid(),
  product text not null default 'lexica',
  name text not null check (length(btrim(name)) between 1 and 40),
  options jsonb not null default '{}'::jsonb check (jsonb_typeof(options) = 'object'),
  created_at timestamptz not null default now(),
  unique (product, name)
);

alter table dash_video_presets enable row level security;
revoke all on dash_video_presets from anon;
drop policy if exists dash_video_presets_admin on dash_video_presets;
create policy dash_video_presets_admin on dash_video_presets for all using (is_dash_admin()) with check (is_dash_admin());

-- Deleting a preset leaves the content as it is, just without a preset
alter table dash_content add column if not exists preset_id uuid references dash_video_presets(id) on delete set null;
