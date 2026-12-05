-- 0006: build videos from the dashboard (apps/dashboard, tab Nội dung → "Dựng video").
--  * dash_video_jobs: one build. The dashboard adds a row and uploads the inputs; a GitHub
--    Actions run (.github/workflows/video.yml, tools/video/job.py) builds the video with the
--    service role key and writes the status back.
--  * Bucket dash-video (private): <job id>/input.video.json, <job id>/giong.<ext> in;
--    <job id>/out/<name>.mp4, .srt, .cover.png out.
-- Admin-only like the rest of the dashboard. Idempotent: safe to re-run.

create table if not exists dash_video_jobs (
  id uuid primary key default gen_random_uuid(),
  product text not null default 'lexica',
  content_id uuid references dash_content(id) on delete set null,
  title text not null check (length(title) between 1 and 200),
  mode text not null default 'faceless' check (mode in ('faceless')),
  size text not null default '9:16' check (size in ('9:16','16:9','1:1')),
  recording text,                           -- file name of the voice recording in the job folder, null if none
  status text not null default 'cho' check (status in ('cho','dang_dung','xong','loi')),
  error text,                               -- plain-language reason when status = 'loi'
  warnings jsonb not null default '[]'::jsonb,
  outputs jsonb not null default '{}'::jsonb, -- {"mp4": "<path>", "srt": "<path>", "cover": "<path>"}
  seconds numeric(7,2),                     -- length of the video
  run_url text,                             -- the GitHub Actions run, to read its log
  created_at timestamptz not null default now(),
  started_at timestamptz,
  finished_at timestamptz
);
create index if not exists dash_video_jobs_content_idx on dash_video_jobs (content_id, created_at desc);

alter table dash_video_jobs enable row level security;
revoke all on dash_video_jobs from anon;
drop policy if exists dash_video_jobs_admin on dash_video_jobs;
create policy dash_video_jobs_admin on dash_video_jobs for all using (is_dash_admin()) with check (is_dash_admin());

-- Private bucket, 50 MB per file (the Supabase Free plan limit)
insert into storage.buckets (id, name, public, file_size_limit)
values ('dash-video', 'dash-video', false, 52428800)
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit;

do $$
declare op text;
begin
  foreach op in array array['select', 'insert', 'update', 'delete'] loop
    execute format('drop policy if exists %I on storage.objects', 'dash video admin ' || op);
    if op = 'insert' then
      execute format($p$create policy %I on storage.objects for insert to authenticated with check (bucket_id = 'dash-video' and public.is_dash_admin())$p$, 'dash video admin ' || op);
    else
      execute format($p$create policy %I on storage.objects for %s to authenticated using (bucket_id = 'dash-video' and public.is_dash_admin())$p$, 'dash video admin ' || op, op);
    end if;
  end loop;
end $$;

-- Fix: the Oratio teachers' audio policy called classroom_can_teach(), which signed-in users
-- may not execute, so every signed-in read of storage.objects failed with "permission denied"
-- (Postgres checks a policy's functions even for other buckets). The same check now runs
-- inside a security definer function that signed-in users may call.
create or replace function public.oratio_class_audio_readable(p_name text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.answers a
    where a.audio_path = p_name and a.class_id is not null and public.classroom_can_teach(a.class_id))
$$;
revoke all on function public.oratio_class_audio_readable(text) from public, anon;
grant execute on function public.oratio_class_audio_readable(text) to authenticated;

do $$
begin
  if to_regclass('public.answers') is not null then
    drop policy if exists "oratio teachers read class audio" on storage.objects;
    create policy "oratio teachers read class audio" on storage.objects for select to authenticated using (
      bucket_id = 'oratio-answers' and public.oratio_class_audio_readable(name));
  end if;
end $$;
